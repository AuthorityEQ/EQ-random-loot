"use client";

import { Fragment, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { dungeonOptions } from "../../dungeon-runs/route-data";
import { decodeYoutubeText, newestVideoFirst, videoClasses, videoRaids, wingGroups, type DungeonGuide } from "@/lib/video-hub";
import { DungeonTags } from "./DungeonTags";
import styles from "../../dungeon-runs/runs.module.css";
import VideoReview, { VideoTagFields } from "./VideoReview";
import RunReports from "../../dungeon-runs/RunReports";

const categoryFilters = [
  ["All videos", "", ""], ["Dungeon guides", "dungeons", "Dungeon Guide"], ["Gold farms", "farms", "Gold Farm"],
  ["Class strategies", "classes", "Class Strategy"], ["Raid guides", "raids", "Raid Guide"], ["Professions", "professions", "Profession"],
  ["Leveling", "leveling", "Leveling"], ["Other", "other", "Other"],
] as const;
const pageSize = 24;

const videos = [
  { id: "35wGzviefLY", title: "Hall of Thanes: bosses, loot and quests", category: "Dungeon guides", dungeon: "Hall of Thanes", topic: "Walkthrough" },
  { id: "9roIZpVwvMA", title: "Where to pick up Zul'Farrak quests", category: "Dungeon guides", dungeon: "Zul'Farrak", topic: "Quests" },
  { id: "7Gh6kTEVh_s", title: "Blackrock Depths: quests and loot", category: "Dungeon guides", dungeon: "Blackrock Depths", topic: "Quests" },
  { id: "i5mudUrqOks", title: "Fishing for gold while leveling", category: "Gold farms", dungeon: "", topic: "Fishing" },
] as const;

function Tags({ dungeon = "", pov = "", wings }: { dungeon?: string; pov?: string; wings?: string[] }) {
  return <>
    {wings ? <DungeonTags dungeon={dungeon} wings={wings} /> : <label>Dungeon<select name="dungeon" required defaultValue={dungeon}>
      <option value="">Choose a dungeon</option>
      {dungeonOptions.map(({ key, name }) => <option key={key} value={key}>{name}</option>)}
    </select></label>}
    <label>Class POV (optional)<select name="pov" defaultValue={pov}>
      <option value="">Not specified</option>
      {videoClasses.map((name) => <option key={name}>{name}</option>)}
    </select></label>
  </>;
}

export default function VideoHub({ guides, starterDates, hiddenIds, admin, signedIn, guestReports, unavailable, initialCategory, initialDungeon }: { guides: DungeonGuide[]; starterDates: Record<string, string>; hiddenIds: string[]; admin: boolean; signedIn: boolean; guestReports: boolean; unavailable: boolean; initialCategory: string; initialDungeon?: string }) {
  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();
  const [category, setCategory] = useState(initialCategory);
  const [raid, setRaid] = useState("");
  const [dungeon, setDungeon] = useState(() => [...dungeonOptions, ...wingGroups].some(({ key }) => key === initialDungeon) ? initialDungeon! : "");
  const [visibleCount, setVisibleCount] = useState(pageSize);
  function updateFilters(nextCategory: string, nextDungeon: string) {
    setCategory(nextCategory);
    setRaid("");
    setDungeon(nextDungeon);
    setVisibleCount(pageSize);
    const url = new URL(window.location.href);
    const slug = categoryFilters.find(([label]) => label === nextCategory)?.[1];
    if (slug) url.searchParams.set("category", slug);
    else url.searchParams.delete("category");
    if (nextDungeon) url.searchParams.set("dungeon", nextDungeon);
    else url.searchParams.delete("dungeon");
    window.history.replaceState(null, "", url);
  }
  const [pov, setPov] = useState("");
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<string[]>([]);
  const [editing, setEditing] = useState("");
  const [showRemoved, setShowRemoved] = useState(false);
  const [reportTarget, setReportTarget] = useState<{ videoId?: string; dungeon?: string } | null>(null);
  const catalog = [
    ...guides.map((guide) => ({ ...guide, title: decodeYoutubeText(guide.title), creator: decodeYoutubeText(guide.creator), category: "Dungeon guides", topic: "", dungeonKeys: [guide.dungeon, ...(guide.wings ?? [])], dungeon: [guide.dungeon, ...(guide.wings ?? [])].map((wing) => dungeonOptions.find(({ key }) => key === wing)?.name ?? wing).join(" / ") })),
    ...videos.filter((video) => !guides.some(({ id }) => id === video.id)).map((video) => ({ ...video, uploadDate: starterDates[video.id], raid: "", dungeonKeys: dungeonOptions.filter(({ name }) => name === video.dungeon).map(({ key }) => key), creator: "", pov: "", spec: "", badges: [video.category === "Gold farms" ? "Gold Farm" : "Dungeon Guide"] })),
  ].sort(newestVideoFirst);
  const matches = catalog.filter((video) =>
    hiddenIds.includes(video.id) === (admin && showRemoved) &&
    (category === "All videos" || (category === "Gold farms" && video.badges.includes("Gold Farm")) ||
      (category === "Dungeon guides" && video.badges.includes("Dungeon Guide")) ||
      (category === "Other" && video.badges.includes("Other")) ||
      (category === "Raid guides" && video.badges.includes("Raid Guide")) ||
      (category === "Professions" && video.badges.includes("Profession")) ||
      (category === "Leveling" && video.badges.includes("Leveling")) ||
      (category === "Class strategies" && (video.badges.includes("Class Strategy") || !!video.pov))) &&
    (category !== "Raid guides" || !raid || video.raid === raid) &&
    (!dungeon || video.dungeonKeys.some((key) => (wingGroups.find((group) => group.key === dungeon)?.wings ?? [dungeon]).includes(key))) && (!pov || pov === video.pov) &&
    [video.title, video.creator, ...video.badges, video.dungeon, video.topic, video.spec, video.pov].join(" ").toLowerCase().includes(query.trim().toLowerCase()));

  async function submitChange(method: "POST" | "PATCH", body: object) {
    if (busy) return;
    setBusy(true);
    setResults([]);
    try {
      const response = await fetch("/api/wowforever/videos", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      setResults(response.ok ? data.results : [data.error]);
      if (response.ok && method === "PATCH") setEditing("");
      router.refresh();
    } catch {
      setResults(["Could not save guides. Try again."]);
    } finally {
      setBusy(false);
    }
  }

  function save(event: FormEvent<HTMLFormElement>, id?: string) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    void submitChange(id ? "PATCH" : "POST", { ...Object.fromEntries(data), id, ...(id ? {
      wings: data.getAll("wings"), badges: data.getAll("badges"), spec: data.get("spec") ?? "", raid: data.get("raid") ?? "",
    } : {}) });
  }

  return <main className={styles.page}>
    <h1>WoW Forever Videos</h1>
    <div className={styles.videoCategories} role="group" aria-label="Video categories">
      {categoryFilters.map(([label, , badge]) => <button key={label} type="button" data-badge={badge} aria-pressed={category === label}
        onClick={() => { if (label !== category) updateFilters(label, label === "Raid guides" ? "" : dungeon); }}>{label}</button>)}
    </div>
    <div className={styles.videoCommunityActions}>
      <VideoReview admin={false} signedIn={signedIn} suggestionOnly />
      <button className={styles.videoReportAction} type="button" onClick={() => setReportTarget({})}>Report an issue</button>
    </div>
    <div className={styles.toolbar}>
      <label>Search videos<input type="search" placeholder="Search titles, YouTube channels, or tags" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
        {category === "Raid guides" ? <label>Raid<select value={raid} onChange={(event) => { setRaid(event.target.value); setVisibleCount(pageSize); }}>
          <option value="">All raids</option>
          {videoRaids.map(({ key, name }) => <option key={key} value={key}>{name}</option>)}
        </select></label> : <label>Dungeon<select value={dungeon} onChange={(event) => updateFilters(category, event.target.value)}>
          <option value="">All dungeons</option>
          {dungeonOptions.map(({ key, name }) => {
            const group = wingGroups.find(({ wings }) => dungeonOptions.find((option) => wings.includes(option.key))?.key === key);
            return <Fragment key={key}>
              {group && <option value={group.key}>{group.name} (all wings)</option>}
              <option value={key}>{name}</option>
            </Fragment>;
          })}
        </select></label>}
        <label>Class POV<select value={pov} onChange={(event) => setPov(event.target.value)}>
          <option value="">Any class</option>
          {videoClasses.map((name) => <option key={name}>{name}</option>)}
        </select></label>
    </div>
    {admin && <details className={styles.submit}>
      <summary>Batch add dungeon guides</summary>
      <form className={styles.reportForm} onSubmit={save}>
        <Tags />
        <label>YouTube links (one per line, up to 20)<textarea name="links" rows={5} maxLength={20000} required /></label>
        <button disabled={busy}>Publish guides</button>
      </form>
    </details>}
    {admin && <button type="button" aria-pressed={showRemoved} onClick={() => setShowRemoved(!showRemoved)}>
      {showRemoved ? "Show listed videos" : "Show removed videos"}
    </button>}
    {results.length > 0 && <ul role="status">{results.map((result, index) => <li key={index}>{result}</li>)}</ul>}
    {unavailable ? <section>
      <p role="status">{refreshing ? "Refreshing videos..." : "The video library is temporarily unavailable."}</p>
      <button type="button" disabled={refreshing} onClick={() => startRefresh(() => router.refresh())}>Refresh videos</button>
    </section> : <>
    <p role="status">{matches.length ? `${matches.length} ${matches.length === 1 ? "video" : "videos"}` : "No matching videos."}</p>
    <ul className={styles.videoGrid}>{matches.slice(0, visibleCount).map((video) =>
      <li key={video.id}>
        <a className={styles.videoCardLink} href={`https://www.youtube.com/watch?v=${video.id}`} target="_blank" rel="noreferrer">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://i.ytimg.com/vi/${video.id}/mqdefault.jpg`} alt="" width={320} height={180} loading="lazy" />
          <strong>{video.title}</strong>
          <small className={styles.videoMeta}>{[video.creator, video.dungeon, videoRaids.find(({ key }) => key === video.raid)?.name, video.topic].filter(Boolean).join(" · ")}</small>
          <small className={styles.videoBadgeRow}>
            {video.badges.map((badge) => <b key={badge} data-badge={badge}>{badge}</b>)}
            {video.pov && <b data-badge="Class Strategy">{[video.spec, video.pov, "POV"].filter(Boolean).join(" ")}</b>}
          </small>
          <span>Watch on YouTube</span>
        </a>
        {!showRemoved && <button className={styles.videoReportAction} type="button" onClick={() => setReportTarget({ videoId: video.id, dungeon: video.dungeonKeys[0] })}>Report video</button>}
        {admin && guides.some(({ id }) => id === video.id) && (editing === video.id
          ? <form className={styles.reportForm} onSubmit={(event) => void save(event, video.id)}>
            <VideoTagFields video={{ ...video, dungeon: video.dungeonKeys[0] ?? "", wings: video.dungeonKeys.slice(1), uploaded: "" }} />
            <button disabled={busy}>Save tags</button>
            <button type="button" onClick={() => setEditing("")}>Cancel</button>
          </form>
          : <button type="button" onClick={() => setEditing(video.id)}>Edit tags</button>)}
        {admin && <button type="button" disabled={busy || unavailable} onClick={() => void submitChange("PATCH", { id: video.id, hidden: !showRemoved })}>
          {showRemoved ? "Restore video" : "Remove from hub"}
        </button>}
    </li>)}
      {matches.length > visibleCount && <li className={styles.videoMore}>
        <button type="button" onClick={() => setVisibleCount((count) => count + pageSize)}>Show more videos</button>
      </li>}
    </ul>
    </>}
    <VideoReview admin={admin} signedIn={signedIn} />
    <RunReports signedIn={signedIn} guest={guestReports} admin={false} target={reportTarget} close={() => setReportTarget(null)} />
  </main>;
}
