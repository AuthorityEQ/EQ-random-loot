import { dungeonRunsDb } from "@/lib/dungeon-runs";
import { discoverVideos } from "@/lib/wow-video-discovery";

export const maxDuration = 60;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const key = process.env.YOUTUBE_DATA_API_KEY;
  if (!key) return Response.json({ error: "YouTube discovery is not configured." }, { status: 503 });

  try {
    const client = await (await dungeonRunsDb()).connect();
    try {
      await client.query("begin");
      const lock = await client.query("select pg_try_advisory_xact_lock(820413, 50) as acquired");
      if (!lock.rows[0].acquired) {
        await client.query("rollback");
        return Response.json({ skipped: "Refill already running" });
      }
      const { rows: [{ ready }] } = await client.query<{ ready: number }>(`
        select count(*)::int as ready from public.wow_video_candidates
        where status = 'pending' and submitter is null
        and (select count(*) from jsonb_object_keys(community_votes)) < 5`);
      const { rows: [state] } = await client.query<{ cursor: string; published_after: Date }>(
        "select cursor, published_after from public.wow_video_refill where id");
      if (ready >= 50 || (!state && ready >= 10)) {
        await client.query("delete from public.wow_video_refill where id");
        await client.query("commit");
        return Response.json({ ready, added: 0 });
      }
      const publishedAfter = state?.published_after.toISOString() ?? new Date(Date.now() - 30 * 86400000).toISOString();
      const result = await discoverVideos(client, key, publishedAfter, state?.cursor, 50 - ready, 2);
      if (result.cursor && ready + result.added < 50) {
        await client.query(`insert into public.wow_video_refill (id, cursor, published_after) values (true, $1, $2)
          on conflict (id) do update set cursor = excluded.cursor, published_after = excluded.published_after`,
          [result.cursor, publishedAfter]);
      } else {
        await client.query("delete from public.wow_video_refill where id");
      }
      await client.query("commit");
      return Response.json({ ready: ready + result.added, added: result.added, checked: result.checked });
    } catch (error) {
      await client.query("rollback");
      throw error;
    } finally {
      client.release();
    }
  } catch {
    return Response.json({ error: "Could not refill the tagging queue." }, { status: 503 });
  }
}
