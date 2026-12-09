import { getServerSession } from "next-auth";
import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
import { youtubeUploadDates } from "@/lib/youtube-upload-dates";
import { authOptions } from "@/lib/auth";
import { dungeonRunsDb, getYoutubeChannel, isDungeonRunAdmin, youtubeVideoId } from "@/lib/dungeon-runs";
import { dungeons } from "@/app/dungeon-runs/route-data";
import { discoverVideos } from "@/lib/wow-video-discovery";
import { parseWings, validVideoRaid, starterVideoIds, videoBadges, videoClasses } from "@/lib/video-hub";

const reply = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const account = async () => (await getServerSession(authOptions))?.user?.discordUserId;

export async function GET() {
  if (!isDungeonRunAdmin(await account())) return reply({ error: "Admin access required." }, 403);
  try {
    const db = await dungeonRunsDb();
    const { rows } = await db.query(`select id,title,creator,dungeon,wings,raid,pov,spec,badges,uploaded,
      coalesce((select jsonb_agg(value) from jsonb_each(community_votes)), '[]'::jsonb) as community_votes
      from public.wow_video_candidates where status = 'pending' order by (community_votes <> '{}'::jsonb) desc, created_at desc, id limit 100`);
    return reply({ candidates: rows });
  } catch { return reply({ error: "Could not load the review queue." }, 503); }
}

function tags(body: Record<string, unknown>) {
  const { dungeon, pov, spec, badges } = body;
  if (typeof dungeon !== "string" || (dungeon && !Object.hasOwn(dungeons, dungeon)) ||
    typeof pov !== "string" || (pov && !videoClasses.includes(pov)) ||
    typeof spec !== "string" || spec.length > 30 || (spec && !pov) ||
    !Array.isArray(badges) || !badges.every((badge) => videoBadges.some((valid) => valid === badge))) return null;
  const wings = parseWings(dungeon, body.wings);
  const raid = body.raid ?? "";
  if (!validVideoRaid(raid) || (raid && !badges.includes("Raid Guide"))) return null;
  return wings && { raid, dungeon, wings, pov, spec: spec.trim(), badges: [...new Set(badges)] };
}

export async function POST(request: Request) {
  const user = await account();
  const body = await request.json().catch(() => null);
  if (body?.action === "community-tags") {
    const proposed = tags(body);
    if (!proposed?.badges.length || typeof body.id !== "string" || !/^[\w-]{11}$/.test(body.id))
      return reply({ error: "Choose at least one badge and check your tags." }, 400);
    try {
      const jar = await cookies();
      const existing = jar.get("wow_tag_guest")?.value;
      const guest = existing && /^[a-f0-9-]{36}$/.test(existing) ? existing : randomUUID();
      if (!user && guest !== existing) jar.set("wow_tag_guest", guest, {
        httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 90,
      });
      const db = await dungeonRunsDb();
      const result = await db.query(`update public.wow_video_candidates
        set community_votes = community_votes || jsonb_build_object($2::text, $3::jsonb)
        where id = $1 and status = 'pending' and submitter is null and not (community_votes ? $2::text)`,
        [body.id, user ?? `guest:${guest}`, JSON.stringify(proposed)]);
      return result.rowCount ? reply({ message: "Tags sent for review." })
        : reply({ error: "You already tagged this video, or it has been reviewed. Skip to the next one." }, 409);
    } catch { return reply({ error: "Could not save your tags. Try again." }, 503); }
  }
  if (!user) return reply({ error: "Sign in with Discord to suggest a video." }, 401);
  const discover = body?.action === "discover";
  const refreshTitles = body?.action === "refresh-titles";
  if ((discover || refreshTitles) && !isDungeonRunAdmin(user)) return reply({ error: "Admin access required." }, 403);
  const key = process.env.YOUTUBE_DATA_API_KEY;
  if ((discover || refreshTitles) && !key) return reply({ error: "YouTube API access is not configured yet." }, 503);
  const proposed = body && tags(body);
  const id = typeof body?.url === "string" ? youtubeVideoId(body.url) : null;
  if (!discover && !refreshTitles && (!id || !proposed)) return reply({ error: "Enter a valid YouTube link and tags." }, 400);
  try {
    const db = await dungeonRunsDb();
    if (refreshTitles) {
      const { rows } = await db.query<{ id: string }>(`select id from public.wow_video_candidates
        where status = 'pending' order by created_at desc, id limit 100`);
      const titles: { id: string; title: string }[] = [];
      for (let offset = 0; offset < rows.length; offset += 50) {
        const ids = rows.slice(offset, offset + 50).map(({ id }) => id);
        const url = new URL("https://www.googleapis.com/youtube/v3/videos");
        url.search = new URLSearchParams({ key: key!, part: "snippet,localizations", hl: "en",
          id: ids.join(","), fields: "items(id,snippet(defaultLanguage,title),localizations)" }).toString();
        const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(10000) });
        if (!response.ok) return reply({ error: "Could not look up English titles on YouTube." }, 503);
        const data = await response.json();
        for (const video of data.items ?? []) {
          if (!ids.includes(video.id)) continue;
          const title = video.localizations?.en?.title ??
            (/^en(?:-|$)/i.test(video.snippet?.defaultLanguage ?? "") ? video.snippet?.title : null);
          if (typeof title === "string" && title.trim()) titles.push({ id: video.id, title: title.trim().slice(0, 300) });
        }
      }
      const result = await db.query(`update public.wow_video_candidates as candidate set title = source.title
        from jsonb_to_recordset($1::jsonb) as source(id text, title text)
        where candidate.id = source.id and candidate.status = 'pending' and candidate.title is distinct from source.title
        returning candidate.id, candidate.title`, [JSON.stringify(titles)]);
      return reply({ message: `Checked ${rows.length} videos. Updated ${result.rows.length} titles.`, titles: result.rows });
    }
    if (discover) {
      const days = [1, 7, 14, 30, 90].includes(body.days) ? body.days : 1;
      try {
        const { checked, eligibleCount, added, cursor } = await discoverVideos(db, key!, new Date(Date.now() - days * 86400000).toISOString(), body.cursor, 10, 5);
        const message = `Checked ${checked} YouTube results. ${eligibleCount} passed the duration and English title checks; ${added} were new to the queue.`;
        return reply({ message: cursor ? message : `${message} No more results in this date range.`, cursor });
      } catch (error) {
        return reply({ error: error instanceof Error && error.message.startsWith("YouTube ") ? error.message : "Video discovery failed. Try again." }, 503);
      }
    }
    if (!id || !proposed || starterVideoIds.includes(id)) return reply({ error: "This video is already listed." }, 409);
    const info = await getYoutubeChannel(id);
    const uploaded = await youtubeUploadDates([id]).then((dates) => dates.get(id) ?? "").catch(() => "");
    if (!info?.title || !info.name) return reply({ error: "YouTube video details unavailable." }, 400);
    const client = await db.connect();
    try {
      await client.query("begin");
      await client.query("select pg_advisory_xact_lock(hashtext('wow_video_suggestions'),hashtext($1))", [user]);
      const result = await client.query(`insert into public.wow_video_candidates (id,title,creator,dungeon,pov,spec,badges,submitter,wings,raid,uploaded)
        select $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11 where not exists (select 1 from public.wow_dungeon_guides where id=$1)
        and not exists (select 1 from public.wow_hidden_videos where id=$1)
        and (select count(*) from public.wow_video_candidates where submitter=$8 and created_at > now()-interval '30 minutes') < 5
        on conflict do nothing`, [id,info.title,info.name,proposed.dungeon,proposed.pov,proposed.spec,proposed.badges,user,proposed.wings,proposed.raid,uploaded]);
      await client.query("commit");
      return result.rowCount ? reply({ message: "Suggested privately for review." }, 201)
        : reply({ error: "Already listed or reviewed, or your suggestion limit was reached." }, 409);
    } catch (error) { await client.query("rollback"); throw error; }
    finally { client.release(); }
  } catch { return reply({ error: "Could not save video candidates." }, 503); }
}

export async function PATCH(request: Request) {
  if (!isDungeonRunAdmin(await account())) return reply({ error: "Admin access required." }, 403);
  const body = await request.json().catch(() => null);
  const action = body?.action;
  const ids: string[] = Array.isArray(body?.ids) ? [...new Set<string>(body.ids)] : [];
  const approved = body && tags(body);
  if (!ids.length || ids.length > 100 || ids.some((id) => typeof id !== "string" || !/^[\w-]{11}$/.test(id)) ||
    !["publish","dismiss","tag"].includes(action) || (action !== "dismiss" && !approved) ||
    (action === "publish" && (!approved.badges.length || (approved.badges.includes("Dungeon Guide") && !approved.dungeon)))) {
    return reply({ error: "Choose a badge, and select a dungeon for dungeon guides." }, 400);
  }
  try {
    const db = await dungeonRunsDb();
    if (action === "dismiss") await db.query("update public.wow_video_candidates set status='dismissed' where id=any($1) and status='pending'", [ids]);
    else if (action === "tag") await db.query(`update public.wow_video_candidates set badges=array(
      select distinct badge from unnest(badges || $2::text[]) as t(badge))
      where id=any($1) and status='pending'`, [ids,approved.badges]);
    else await db.query(`with selected as (
      update public.wow_video_candidates set status='published' where id=any($1) and status='pending' returning id,title,creator
      ) insert into public.wow_dungeon_guides (id,title,creator,dungeon,pov,spec,badges,wings,raid)
      select id,title,creator,$2,$3,$4,$5,$6,$7 from selected on conflict do nothing`,
      [ids,approved.dungeon,approved.pov,approved.spec,approved.badges,approved.wings,approved.raid]);
    return reply({ message: action === "publish" ? "Published." : action === "dismiss" ? "Dismissed." : "Badges added." });
  } catch { return reply({ error: "Could not update the review queue." }, 503); }
}
