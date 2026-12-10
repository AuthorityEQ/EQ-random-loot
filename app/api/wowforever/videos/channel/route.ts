import { getServerSession } from "next-auth";
import { randomUUID } from "node:crypto";
import { authOptions } from "@/lib/auth";
import { dungeonRunsDb } from "@/lib/dungeon-runs";
import { starterVideoIds } from "@/lib/video-hub";
import { parseVideoTags } from "@/lib/wow-video-tags";
import { suggestVideoTags } from "@/lib/wow-video-discovery";

const videoId = /^[\w-]{11}$/;
const channelId = /^UC[\w-]{22}$/;
const pageSize = 20;

function channelFilter(input: unknown): Record<string, string> | null {
  if (typeof input !== "string" || input.length > 300) return null;
  const value = input.trim();
  if (/^@[^\s/?#]+$/u.test(value)) return { forHandle: value };
  if (channelId.test(value)) return { id: value };
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || !["www.youtube.com", "youtube.com", "m.youtube.com"].includes(url.hostname)) return null;
    const [first, second] = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
    if (first?.startsWith("@")) return { forHandle: first };
    if (first === "channel" && second && channelId.test(second)) return { id: second };
    if (first === "user" && second) return { forUsername: second };
  } catch { /* Invalid channel link. */ }
  return null;
}

async function youtube(resource: string, params: Record<string, string>, key: string) {
  const query = new URLSearchParams({ ...params, key });
  const response = await fetch(`https://www.googleapis.com/youtube/v3/${resource}?${query}`, {
    next: { revalidate: 300 }, signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("YouTube request failed");
  return response.json();
}

export async function POST(request: Request) {
  const user = (await getServerSession(authOptions))?.user?.discordUserId;
  const key = process.env.YOUTUBE_DATA_API_KEY;
  if (!key) return Response.json({ error: "YouTube discovery is not configured." }, { status: 503 });
  const body = await request.json().catch(() => null);
  try {
    const db = await dungeonRunsDb();
    if (body?.action === "load") {
      const filter = channelFilter(body.channel);
      if (!filter) return Response.json({ error: "Enter a YouTube channel link or @handle." }, { status: 400 });
      const cursor = typeof body.cursor === "string" && body.cursor.length <= 300 ? body.cursor : "";
      const result = await youtube("channels", { ...filter, part: "contentDetails,snippet" }, key);
      const channel = result.items?.[0];
      const playlistId = channel?.contentDetails?.relatedPlaylists?.uploads;
      if (!playlistId) return Response.json({ error: "Could not find that channel." }, { status: 404 });
      const uploads = await youtube("playlistItems", { playlistId, part: "snippet", maxResults: String(pageSize),
        ...(cursor ? { pageToken: cursor } : {}) }, key);
      const videos: { id: string; title: string }[] = [];
      for (const item of uploads.items ?? []) {
        const id = item.snippet?.resourceId?.videoId;
        const title = item.snippet?.title;
        if (typeof id === "string" && videoId.test(id) && typeof title === "string") videos.push({ id, title });
      }
      const { rows } = await db.query<{ id: string }>(`
        select id from public.wow_video_candidates where id = any($1)
        union select id from public.wow_dungeon_guides where id = any($1)
        union select id from public.wow_hidden_videos where id = any($1)`, [videos.map(({ id }) => id)]);
      const known = new Set([...starterVideoIds, ...rows.map(({ id }) => id)]);
      return Response.json({ channelId: channel.id, name: channel.snippet?.title, cursor: uploads.nextPageToken ?? "",
        videos: videos.filter(({ id }) => !known.has(id)).map((video) => ({ ...video, ...suggestVideoTags(video.title) })) });
    }
    const inputs: unknown[] = Array.isArray(body?.videos) ? body.videos : [];
    if (body?.action !== "submit" || typeof body.channelId !== "string" || !channelId.test(body.channelId) || !inputs.length || inputs.length > pageSize)
      return Response.json({ error: "Select 1 to 20 videos from the channel." }, { status: 400 });
    const selected = new Map<string, NonNullable<ReturnType<typeof parseVideoTags>>>();
    for (const input of inputs) {
      const entry = input as Record<string, unknown> | null;
      const tags = entry && typeof entry === "object" ? parseVideoTags(entry) : null;
      if (!entry || typeof entry.id !== "string" || !videoId.test(entry.id) || !tags)
        return Response.json({ error: "Check the tags on the selected videos." }, { status: 400 });
      selected.set(entry.id, tags);
    }
    const metadata = await youtube("videos", { part: "snippet,status", id: [...selected.keys()].join(",") }, key);
    const candidates = [];
    for (const item of metadata.items ?? []) {
      const tags = selected.get(item.id);
      const s = item.snippet;
      if (!tags || starterVideoIds.includes(item.id) || s?.channelId !== body.channelId || item.status?.privacyStatus !== "public"
        || typeof s.title !== "string" || typeof s.channelTitle !== "string") continue;
      candidates.push({ id: item.id, title: s.title.slice(0, 300), creator: s.channelTitle.slice(0, 150),
        uploaded: String(s.publishedAt ?? "").slice(0, 30), ...tags });
    }
    const { rows } = await db.query<{ id: string }>(`insert into public.wow_video_candidates
      (id,title,creator,uploaded,dungeon,wings,raid,pov,spec,badges,submitter,channel_batch_id)
      select v.id,v.title,v.creator,v.uploaded,v.dungeon,v.wings,v.raid,v.pov,v.spec,v.badges,$1,$3
      from jsonb_to_recordset($2::jsonb) as v(id text,title text,creator text,uploaded text,dungeon text,wings text[],raid text,pov text,spec text,badges text[])
      where not exists (select 1 from public.wow_dungeon_guides g where g.id = v.id)
      and not exists (select 1 from public.wow_hidden_videos h where h.id = v.id)
      on conflict do nothing returning id`, [user ?? "guest:channel", JSON.stringify(candidates), randomUUID()]);
    return Response.json({ added: rows.length, skipped: selected.size - rows.length, ids: rows.map(({ id }) => id) });
  } catch {
    return Response.json({ error: "Could not complete the channel request. Try again." }, { status: 503 });
  }
}
