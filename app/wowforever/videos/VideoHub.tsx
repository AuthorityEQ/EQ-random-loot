"use client";

import Link from "next/link";
import { Fragment, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { dungeonOptions } from "../../dungeon-runs/route-data";
import { decodeYoutubeText, videoClasses, wingGroups, type DungeonGuide } from "@/lib/video-hub";
import { DungeonTags } from "./DungeonTags";
import styles from "../../dungeon-runs/runs.module.css";
import VideoReview from "./VideoReview";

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
    <label>Class POV<select name="pov" defaultValue={pov}>
      <option value="">Not specified</option>
      {videoClasses.map((name) => <option key={name}>{name}</option>)}
    </select></label>
  </>;
}

export default function VideoHub({ guides, hiddenIds, admin, signedIn, unavailable, initialCategory }: { guides: DungeonGuide[]; hiddenIds: string[]; admin: boolean; signedIn: boolean; unavailable: boolean; initialCategory: string }) {
  const router = useRouter();
  const [category, setCategory] = useState(initialCategory);
  const [dungeon, setDungeon] = useState("");
  const [pov, setPov] = useState("");
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<string[]>([]);
  const [editing, setEditing] = useState("");
  const [showRemoved, setShowRemoved] = useState(false);
  const catalog = [
    ...guides.map((guide) => ({ ...guide, title: decodeYoutubeText(guide.title), creator: decodeYoutubeText(guide.creator), category: "Dungeon guides", topic: "", dungeonKeys: [guide.dungeon, ...(guide.wings ?? [])], dungeon: [guide.dungeon, ...(guide.wings ?? [])].map((wing) => dungeonOptions.find(({ key }) => key === wing)?.name ?? wing).join(" / ") })),
    ...videos.filter((video) => !guides.some(({ id }) => id === video.id)).map((video) => ({ ...video, dungeonKeys: dungeonOptions.filter(({ name }) => name === video.dungeon).map(({ key }) => key), creator: "", pov: "", spec: "", badges: [video.category === "Gold farms" ? "Gold Farm" : "Dungeon Guide"] })),
  ];
  const matches = catalog.filter((video) =>
    hiddenIds.includes(video.id) === (admin && showRemoved) &&
    (category === "All videos" || (category === "Gold farms" && video.badges.includes("Gold Farm")) ||
      (category === "Dungeon guides" && video.badges.includes("Dungeon Guide")) ||
      (category === "Other" && video.badges.includes("Other")) ||
      (category === "Class strategies" && (video.badges.includes("Class Strategy") || !!video.pov))) &&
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
    void submitChange(id ? "PATCH" : "POST", { ...Object.fromEntries(data), id, ...(id ? { wings: data.getAll("wings") } : {}) });
  }

  return <main className={styles.page}>
    <nav className={styles.adminToolbar} aria-label="WoW Forever">
      <Link href="/wowforever">WoW Forever</Link>
      <Link href="/wowforever/runs">Dungeon Runs</Link>
    </nav>
    <h1>WoW Forever Videos</h1>
    <div className={styles.toolbar}>
      <label>Search videos<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
      <label>Category<select value={category} onChange={(event) => { setCategory(event.target.value); setDungeon(""); setPov(""); }}>
        {["All videos", "Dungeon guides", "Gold farms", "Class strategies", "Other"].map((name) => <option key={name}>{name}</option>)}
      </select></label>
      {category !== "Gold farms" && <>
        <label>Dungeon<select value={dungeon} onChange={(event) => setDungeon(event.target.value)}>
          <option value="">All dungeons</option>
          {dungeonOptions.map(({ key, name }) => {
            const group = wingGroups.find(({ wings }) => dungeonOptions.find((option) => wings.includes(option.key))?.key === key);
            return <Fragment key={key}>
              {group && <option value={group.key}>{group.name} (all wings)</option>}
              <option value={key}>{name}</option>
            </Fragment>;
          })}
        </select></label>
        <label>Class POV<select value={pov} onChange={(event) => setPov(event.target.value)}>
          <option value="">Any class</option>
          {videoClasses.map((name) => <option key={name}>{name}</option>)}
        </select></label>
      </>}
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
    {unavailable && <p role="status">Saved guides are temporarily unavailable.</p>}
    <p role="status">{matches.length ? `${matches.length} ${matches.length === 1 ? "video" : "videos"}` : "No matching videos."}</p>
    <ul className={styles.videoGrid}>{matches.map((video) =>
      <li key={video.id}>
        <a href={`https://www.youtube.com/watch?v=${video.id}`} target="_blank" rel="noreferrer">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://i.ytimg.com/vi/${video.id}/mqdefault.jpg`} alt="" width={320} height={180} loading="lazy" />
          <strong>{video.title}</strong>
          <small>{[video.creator, video.dungeon, video.topic, video.pov && `${[video.spec, video.pov].filter(Boolean).join(" ")} POV`].filter(Boolean).join(" · ")}</small>
          <small>{video.badges.join(" · ")}</small>
          <span>Watch on YouTube</span>
        </a>
        {admin && guides.some(({ id }) => id === video.id) && (editing === video.id
          ? <form className={styles.reportForm} onSubmit={(event) => void save(event, video.id)}>
            <Tags dungeon={guides.find(({ id }) => id === video.id)?.dungeon} wings={guides.find(({ id }) => id === video.id)?.wings ?? []} pov={video.pov} />
            <button disabled={busy}>Save tags</button>
            <button type="button" onClick={() => setEditing("")}>Cancel</button>
          </form>
          : <button type="button" onClick={() => setEditing(video.id)}>Edit tags</button>)}
        {admin && <button type="button" disabled={busy || unavailable} onClick={() => void submitChange("PATCH", { id: video.id, hidden: !showRemoved })}>
          {showRemoved ? "Restore video" : "Remove from hub"}
        </button>}
      </li>)}</ul>
    <VideoReview admin={admin} signedIn={signedIn} />
  </main>;
}
