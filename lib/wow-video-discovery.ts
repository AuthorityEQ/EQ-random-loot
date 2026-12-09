import type { Pool, PoolClient } from "pg";
import { dungeonOptions } from "@/app/dungeon-runs/route-data";
import { starterVideoIds, videoClasses } from "@/lib/video-hub";

export function suggestVideoTags(title: string) {
  const lower = title.toLowerCase();
  const dungeon = dungeonOptions.find(({ name }) => lower.includes(name.toLowerCase()))?.key ?? "";
  const pov = videoClasses.find((name) => new RegExp(`\\b${name}\\b`, "i").test(title)) ?? "";
  const badges = [dungeon && /guide|walkthrough|quest/i.test(title) && "Dungeon Guide", /gold farm|gold farming/i.test(title) && "Gold Farm"].filter(Boolean);
  return { dungeon, pov, badges };
}

function exceedsShortsDuration(value: unknown) {
  if (typeof value !== "string") return false;
  const match = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(value);
  if (!match) return false;
  const [, hours = "0", minutes = "0", seconds = "0"] = match;
  return Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds) > 180;
}

export async function discoverVideos(db: Pool | PoolClient, key: string, publishedAfter: string, inputCursor: unknown, target: number, pageLimit: number) {
      const continuation = typeof inputCursor === "string" && inputCursor.length < 500
        ? /^(medium|long):(.*)$/.exec(inputCursor) : null;
      let duration = continuation?.[1] ?? "medium";
      let cursor = continuation?.[2] ?? null;
      let hasMore = true;
      let checked = 0;
      let eligibleCount = 0;
      let added = 0;
      for (let page = 0; page < pageLimit; page++) {
      const url = new URL("https://www.googleapis.com/youtube/v3/search");
      url.search = new URLSearchParams({ key: key!, part: "snippet", type: "video", maxResults: "50",
        q: '"WoW Forever"|"WoW: Forever"|"World of Warcraft Forever"|"World of Warcraft: Forever"|#WoWForever',
        publishedAfter, order: "relevance", videoDuration: duration,
        ...(cursor ? { pageToken: cursor } : {}) }).toString();
      const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(10000) });
      if (!response.ok) throw new Error("YouTube search failed. Check the API key and quota.");
      const data = await response.json();
      const ids = [...new Set<string>((data.items ?? [])
        .map((item: { id?: { videoId?: string } }) => item.id?.videoId)
        .filter((id: unknown) => typeof id === "string" && /^[\w-]{11}$/.test(id) && !starterVideoIds.includes(id)))];
      const eligible = new Map<string, string>();
      if (ids.length) {
        const details = new URL("https://www.googleapis.com/youtube/v3/videos");
        details.search = new URLSearchParams({ key: key!, part: "contentDetails,snippet,localizations", id: ids.join(","),
          fields: "items(id,contentDetails/duration,snippet(defaultLanguage,title),localizations)" }).toString();
        const durations = await fetch(details, { cache: "no-store", signal: AbortSignal.timeout(10000) });
        if (!durations.ok) throw new Error("YouTube video duration lookup failed. Try again.");
        const metadata = await durations.json();
        for (const video of metadata.items ?? []) {
          if (exceedsShortsDuration(video.contentDetails?.duration)) {
            const localized = video.localizations?.en?.title;
            const title = localized ?? (/^en(?:-|$)/i.test(video.snippet?.defaultLanguage ?? "") ? video.snippet?.title : null);
            if (typeof title === "string" && title.trim()) eligible.set(video.id, title.trim());
          }
        }
      }
      checked += (data.items ?? []).length;
      for (const item of data.items ?? []) {
        const id = item.id?.videoId;
        const s = item.snippet;
        const englishTitle = eligible.get(id);
        if (!englishTitle || !s?.channelTitle) continue;
        eligibleCount++;
        const title = englishTitle.slice(0, 300);
        const { dungeon, pov, badges } = suggestVideoTags(title);
        const result = await db.query(`insert into public.wow_video_candidates (id,title,creator,dungeon,pov,badges,uploaded)
          select $1,$2,$3,$4,$5,$6,$7 where not exists (select 1 from public.wow_dungeon_guides where id=$1)
          and not exists (select 1 from public.wow_hidden_videos where id=$1) on conflict do nothing`,
          [id,title,String(s.channelTitle).slice(0,150),dungeon,pov,badges,String(s.publishedAt ?? "").slice(0,30)]);
        added += result.rowCount ?? 0;
      }
      cursor = data.nextPageToken ?? null;
      if (!cursor && duration === "medium") duration = "long";
      else if (!cursor) hasMore = false;
      if (added >= target || !hasMore) break;
      }

      return { checked, eligibleCount, added, cursor: hasMore ? `${duration}:${cursor ?? ""}` : null };
}
