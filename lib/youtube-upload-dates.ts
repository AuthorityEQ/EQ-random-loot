export async function youtubeUploadDates(ids: string[]) {
  const key = process.env.YOUTUBE_DATA_API_KEY;
  if (!key) throw new Error("YouTube API access is not configured.");
  const dates = new Map<string, string>();
  if (!ids.length) return dates;
  const url = new URL("https://www.googleapis.com/youtube/v3/videos");
  url.search = new URLSearchParams({ key, id: ids.join(","), part: "snippet",
    fields: "items(id,snippet/publishedAt)" }).toString();
  const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`YouTube date lookup failed (HTTP ${response.status}).`);
  const data = await response.json();
  for (const video of data.items ?? []) {
    const date = video.snippet?.publishedAt;
    if (ids.includes(video.id) && typeof date === "string" && Number.isFinite(Date.parse(date))) {
      dates.set(video.id, new Date(date).toISOString());
    }
  }
  return dates;
}
