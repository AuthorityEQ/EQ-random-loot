import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { dungeonRunsDb, getYoutubeChannel, isDungeonRunAdmin, youtubeChannelUrl, youtubeVideoId } from "@/lib/dungeon-runs";
import { dungeons } from "@/app/dungeon-runs/route-data";
import { guestIdentity } from "@/lib/dungeon-run-guests";

function reply(data: object, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

export async function GET(request: Request) {
  const review = new URL(request.url).searchParams.get("review") === "1";
  if (review && !isDungeonRunAdmin((await getServerSession(authOptions))?.user?.discordUserId)) {
    return reply({ error: "Review access required." }, 403);
  }
  const cursor = new URL(request.url).searchParams.get("before");
  const creator = review ? null : new URL(request.url).searchParams.get("creator")?.trim() || null;
  if (creator && creator.length > 150) return reply({ error: "Invalid channel name." }, 400);
  if (cursor !== null && !/^\d{1,18}$/.test(cursor)) return reply({ error: "Invalid page." }, 400);
  try {
    const db = await dungeonRunsDb();
    const { rows } = await db.query(`
      select id, dungeon, video_id, start_seconds, end_seconds, bosses, class_name, spec, youtube_channel, youtube_channel_url, notes, submitted_at
        ${review ? ", review_note" : ""}
      from public.dungeon_runs where status = $1 and ($2::bigint is null or id < $2)
        and ($3::text is null or lower(youtube_channel) = lower($3))
      order by id desc limit 51
    `, [review ? "pending" : "approved", cursor, creator]);
    const runs = rows.slice(0, 50);
    if (creator && !cursor && runs.length && !runs.some((run) => run.youtube_channel_url)) {
      runs[0].youtube_channel_url = (await getYoutubeChannel(runs[0].video_id))?.url ?? null;
    }
    return reply({ runs, next: rows.length > 50 ? rows[49].id : null });
  } catch (error) {
    console.error("[dungeon-runs] Listing failed", error);
    return reply({ error: "Timed solo dungeons are temporarily unavailable." }, 503);
  }
}

export async function POST(request: Request) {
  const account = (await getServerSession(authOptions))?.user?.discordUserId;
  const id = account ?? await guestIdentity(request, "runs");
  if (!id) return reply({ error: "Sign in with Discord to submit a run." }, 401);
  const body = await request.json().catch(() => null);
  if (!account && body?.website) return reply({ message: "Run submitted for private review." }, 201);
  const dungeon = typeof body?.dungeon === "string" ? body.dungeon.trim() : "";
  const videoId = typeof body?.video === "string" ? youtubeVideoId(body.video) : null;
  const channelUrl = typeof body?.channelUrl === "string" ? youtubeChannelUrl(body.channelUrl) : null;
  if (!channelUrl) return reply({ error: "Enter a YouTube channel link, such as https://www.youtube.com/@YourHandle." }, 400);
  const { start, end } = body ?? {};
  const route = Object.hasOwn(dungeons, dungeon) ? dungeons[dungeon as keyof typeof dungeons] : null;
  const picks: unknown[] = Array.isArray(body?.bosses) ? body.bosses : [];
  const bosses = route?.bosses.filter((boss) => picks.includes(boss.name)).map((boss) => boss.name) ?? [];
  const className = typeof body?.className === "string" ? body.className.trim() : "";
  const spec = typeof body?.spec === "string" ? body.spec.trim() : "";
  const notes = typeof body?.notes === "string" ? body.notes.trim() : "";
  if (notes.length > 1000) return reply({ error: "Keep strategy notes under 1,000 characters." }, 400);
  if (!bosses.length || bosses.length !== picks.length || !className || className.length > 30 || spec.length > 30) {
    return reply({ error: "Select a dungeon and its bosses, and enter your character class." }, 400);
  }
  if (!dungeon || dungeon.length > 100 || !videoId || !Number.isInteger(start) ||
      !Number.isInteger(end) || start < 0 || end <= start || end > 2147483647) {
    return reply({ error: "Enter a dungeon, a YouTube URL, and valid start and end times." }, 400);
  }
  try {
    const db = await dungeonRunsDb();
    const client = await db.connect();
    try {
      await client.query("begin");
      await client.query("select pg_advisory_xact_lock(hashtext('dungeon_runs'), hashtext($1))", [id]);
      if (!account) {
        await client.query("select pg_advisory_xact_lock(hashtext('dungeon_runs_guest_cap'))");
        const { rows } = await client.query("select count(*)::int as total from public.dungeon_runs where discord_id like 'guest:%' and submitted_at > statement_timestamp() - interval '30 minutes'");
        if (rows[0].total >= 20) {
          await client.query("rollback");
          return reply({ error: "Guest submissions are busy. Try again later or sign in with Discord." }, 429);
        }
      }
      const channelName = new URL(channelUrl).pathname.split("/").pop()?.slice(0, 150);
      const { rowCount } = await client.query(`
        insert into public.dungeon_runs (discord_id, dungeon, video_id, start_seconds, end_seconds, bosses, class_name, spec, youtube_channel, notes, youtube_channel_url)
        select $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11
        where (select count(*) from public.dungeon_runs where discord_id = $1
          and submitted_at > statement_timestamp() - interval '30 minutes') < $12
        on conflict (video_id, start_seconds, end_seconds) do nothing
      `, [id, dungeon, videoId, start, end, bosses, className, spec, channelName, notes, channelUrl, account ? 5 : 2]);
      const duplicate = !rowCount && (await client.query(
        "select 1 from public.dungeon_runs where video_id = $1 and start_seconds = $2 and end_seconds = $3",
        [videoId, start, end],
      )).rowCount;
      await client.query("commit");
      if (rowCount) {
        const channel = await getYoutubeChannel(videoId);
        if (channel?.name || channel?.url) {
          await client.query(
            "update public.dungeon_runs set youtube_channel = coalesce($1, youtube_channel), youtube_channel_url = coalesce($2, youtube_channel_url) where video_id = $3 and start_seconds = $4 and end_seconds = $5",
            [channel.name, channel.url, videoId, start, end],
          ).catch((error) => console.error("[dungeon-runs] Channel enrichment failed", error));
        }
        return reply({ message: "Run submitted for private review." }, 201);
      }
      if (duplicate) return reply({ error: "This video segment has already been submitted." }, 409);
      return reply({ error: account ? "You can submit five runs per rolling 30 minutes." : "You can submit two guest runs per rolling 30 minutes." }, 429);
    } catch (error) {
      await client.query("rollback").catch(() => undefined);
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error("[dungeon-runs] Submission failed", error);
    return reply({ error: "Could not save the run. Please try again." }, 503);
  }
}

export async function PATCH(request: Request) {
  if (!isDungeonRunAdmin((await getServerSession(authOptions))?.user?.discordUserId)) {
    return reply({ error: "Review access required." }, 403);
  }
  const body = await request.json().catch(() => null);
  if (typeof body?.id !== "string" || !/^\d{1,18}$/.test(body.id) ||
      !(body.action === "edit-submission" || ["approved", "rejected"].includes(body.status))) {
    return reply({ error: "Invalid review decision." }, 400);
  }
  try {
    const db = await dungeonRunsDb();
    if (body.action === "edit-submission") {
      const { start, end } = body;
      const note = typeof body.reviewNote === "string" ? body.reviewNote.trim() : "";
      if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 ||
          end <= start || end > 2147483647 || note.length > 1000) {
        return reply({ error: "Enter valid timestamps and keep the review note within 1,000 characters." }, 400);
      }
      const { rows } = await db.query(
        "select dungeon from public.dungeon_runs where id = $1 and status = 'pending'", [body.id],
      );
      if (!rows.length) return reply({ error: "Run is no longer pending." }, 409);
      const dungeon = rows[0].dungeon;
      const route = Object.hasOwn(dungeons, dungeon) ? dungeons[dungeon] : null;
      const picks: unknown[] = Array.isArray(body.bosses) ? body.bosses : [];
      const bosses = route?.bosses.filter((boss) => picks.includes(boss.name)).map((boss) => boss.name) ?? [];
      if (!bosses.length || bosses.length !== picks.length) {
        return reply({ error: "Select valid bosses from this dungeon." }, 400);
      }
      const result = await db.query(
        "update public.dungeon_runs set bosses = $2, start_seconds = $3, end_seconds = $4, review_note = $5 where id = $1 and status = 'pending'",
        [body.id, bosses, start, end, note],
      );
      return result.rowCount ? reply({ message: "Submission updated. It is still pending." }) : reply({ error: "Run is no longer pending." }, 409);
    }
    const result = await db.query(
      "update public.dungeon_runs set status = $2 where id = $1 and status = 'pending'",
      [body.id, body.status],
    );
    return result.rowCount ? reply({ message: "Review saved." }) : reply({ error: "Run is no longer pending." }, 409);
  } catch (error) {
    if (typeof error === "object" && error && "code" in error && error.code === "23505") {
      return reply({ error: "A run with this video and these timestamps already exists." }, 409);
    }
    console.error("[dungeon-runs] Review failed", error);
    return reply({ error: "Could not save the review." }, 503);
  }
}
