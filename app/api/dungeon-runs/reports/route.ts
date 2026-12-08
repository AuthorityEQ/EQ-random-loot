import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { dungeonRunsDb, isDungeonRunAdmin } from "@/lib/dungeon-runs";
import { dungeons } from "@/app/dungeon-runs/route-data";
import { guestIdentity } from "@/lib/dungeon-run-guests";
import { starterVideoIds } from "@/lib/video-hub";

function reply(data: object, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

export async function GET(request: Request) {
  if (!isDungeonRunAdmin((await getServerSession(authOptions))?.user?.discordUserId)) {
    return reply({ error: "Admin access required." }, 403);
  }
  try {
    const resolved = new URL(request.url).searchParams.get("view") === "resolved";
    const db = await dungeonRunsDb();
    const { rows } = await db.query(`
      select r.id, r.run_id, r.dungeon, r.message, r.submitted_at, r.hub_video_id,
        coalesce(d.video_id, r.hub_video_id) as video_id, d.start_seconds
      from public.dungeon_run_reports r left join public.dungeon_runs d on d.id = r.run_id
      where (r.resolved_at is not null) = $1
      order by r.resolved_at desc, r.id desc limit 100
    `, [resolved]);
    return reply({ reports: rows });
  } catch {
    return reply({ error: "Could not load reports." }, 503);
  }
}

export async function PATCH(request: Request) {
  if (!isDungeonRunAdmin((await getServerSession(authOptions))?.user?.discordUserId)) {
    return reply({ error: "Admin access required." }, 403);
  }
  const body = await request.json().catch(() => null);
  if (typeof body?.id !== "string" || !/^\d{1,18}$/.test(body.id)) {
    return reply({ error: "Invalid report." }, 400);
  }
  try {
    const db = await dungeonRunsDb();
    const { rowCount } = await db.query(
      "update public.dungeon_run_reports set resolved_at = coalesce(resolved_at, now()) where id = $1",
      [body.id],
    );
    return rowCount ? reply({ message: "Report marked resolved." }) : reply({ error: "Report not found." }, 404);
  } catch {
    return reply({ error: "Could not resolve the report. Please try again." }, 503);
  }
}

export async function POST(request: Request) {
  const id = (await getServerSession(authOptions))?.user?.discordUserId ?? await guestIdentity(request, "reports");
  if (!id) return reply({ error: "Sign in with Discord to send a report." }, 401);
  const body = await request.json().catch(() => null);
  if (body?.website) return reply({ message: "Report sent privately." }, 201);
  const message = typeof body?.message === "string" ? body.message.trim() : "";
  const runId = body?.runId ?? null;
  const videoId = body?.videoId ?? null;
  const dungeon = body?.dungeon ?? null;
  if (!message || message.length > 1000 ||
      (videoId !== null && (runId !== null || typeof videoId !== "string" || !/^[\w-]{11}$/.test(videoId))) ||
      (runId !== null && (typeof runId !== "string" || !/^\d{1,18}$/.test(runId))) ||
      (dungeon !== null && (typeof dungeon !== "string" || !Object.hasOwn(dungeons, dungeon)))) {
    return reply({ error: "Enter a report of up to 1,000 characters." }, 400);
  }
  try {
    const db = await dungeonRunsDb();
    const client = await db.connect();
    try {
      await client.query("begin");
      await client.query("select pg_advisory_xact_lock(hashtext('dungeon_run_reports'), hashtext($1))", [id]);
      await client.query("select pg_advisory_xact_lock(hashtext('dungeon_run_reports_cap'))");
      const cap = await client.query("select count(*)::int as total from public.dungeon_run_reports where submitted_at > statement_timestamp() - interval '30 minutes'");
      if (cap.rows[0].total >= 20) {
        await client.query("rollback");
        return reply({ error: "Reports are busy. Please try again later." }, 429);
      }
      const { rows } = await client.query(
        "select dungeon from public.dungeon_runs where id = $1 and status = 'approved'", [runId],
      );
      if (runId !== null && !rows.length) {
        await client.query("rollback");
        return reply({ error: "This published run is no longer available." }, 404);
      }
      const { rowCount } = await client.query(`
        insert into public.dungeon_run_reports (discord_id, run_id, dungeon, message, hub_video_id)
        select $1, $2, $3, $4, $5 where ($5::text is null or (
          ($6::boolean or exists (select 1 from public.wow_dungeon_guides where id = $5))
          and not exists (select 1 from public.wow_hidden_videos where id = $5)
        )) and (select count(*) from public.dungeon_run_reports
          where discord_id = $1 and submitted_at > statement_timestamp() - interval '30 minutes') < 5
      `, [id, runId, rows[0]?.dungeon ?? dungeon, message, videoId, starterVideoIds.includes(videoId)]);
      await client.query("commit");
      return rowCount ? reply({ message: "Report sent privately." }, 201)
        : reply({ error: videoId ? "Video unavailable or report limit reached." : "You can send five reports per 30 minutes." }, 429);
    } catch (error) {
      await client.query("rollback").catch(() => undefined);
      throw error;
    } finally {
      client.release();
    }
  } catch {
    return reply({ error: "Could not send the report. Please try again." }, 503);
  }
}
