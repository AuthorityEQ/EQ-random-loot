"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { dungeonOptions } from "../../dungeon-runs/route-data";
import { videoBadges, videoClasses, type VideoCandidate } from "@/lib/video-hub";
import styles from "../../dungeon-runs/runs.module.css";

function Fields({ video }: { video?: VideoCandidate }) {
  return <>
    <label>Dungeon<select name="dungeon" defaultValue={video?.dungeon ?? ""}>
      <option value="">Not specified</option>
      {dungeonOptions.map(({ key, name }) => <option key={key} value={key}>{name}</option>)}
    </select></label>
    <label>Class POV<select name="pov" defaultValue={video?.pov ?? ""}>
      <option value="">Not specified</option>
      {videoClasses.map((name) => <option key={name}>{name}</option>)}
    </select></label>
    <label>Spec POV<input name="spec" defaultValue={video?.spec ?? ""} maxLength={30} /></label>
    <fieldset className={styles.builderSection}><legend>Badges</legend>
      {videoBadges.map((badge) => <label key={badge}><input name="badges" type="checkbox" value={badge} defaultChecked={video?.badges.includes(badge)} /> {badge}</label>)}
    </fieldset>
  </>;
}

export default function VideoReview({ admin, signedIn }: { admin: boolean; signedIn: boolean }) {
  const router = useRouter();
  const [items, setItems] = useState<VideoCandidate[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [badge, setBadge] = useState<string>(videoBadges[0]);
  const [days, setDays] = useState(30);
  const [cursor, setCursor] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const endpoint = "/api/wowforever/videos/review";

  async function load() {
    const response = await fetch(endpoint);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    setItems(data.candidates);
  }
  async function act(method: "POST" | "PATCH", body: object, form?: HTMLFormElement) {
    if (busy) return;
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch(endpoint, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setNotice(data.message);
      if ("cursor" in data) setCursor(data.cursor ?? "");
      form?.reset();
      if (admin) await load();
      if (method === "PATCH") { setSelected([]); router.refresh(); }
    } catch (error) { setNotice(error instanceof Error ? error.message : "Could not complete the request."); }
    finally { setBusy(false); }
  }
  function submit(event: FormEvent<HTMLFormElement>, id?: string) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    void act(id ? "PATCH" : "POST", {
      action: id ? "publish" : "suggest", ids: id ? [id] : undefined,
      url: data.get("url"), dungeon: data.get("dungeon"), pov: data.get("pov"),
      spec: data.get("spec"), badges: data.getAll("badges"),
    }, id ? undefined : form);
  }
  return <>
    <details className={styles.submit}>
      <summary>Suggest a video</summary>
      {signedIn ? <form className={styles.reportForm} onSubmit={submit}>
        <label>YouTube link<input name="url" type="url" required maxLength={2048} /></label>
        <Fields />
        <button disabled={busy}>Send for review</button>
      </form> : <p>Sign in with Discord to suggest a video.</p>}
    </details>
    {admin && <details className={styles.submit} onToggle={(event) => {
      if (event.currentTarget.open) void load().catch(() => setNotice("Could not load the review queue."));
    }}>
      <summary>Video Review</summary>
      <div className={styles.adminToolbar}>
        <label>Uploaded in the last <select value={days} onChange={(event) => { setDays(Number(event.target.value)); setCursor(""); }}>
          {[7,14,30,90].map((n) => <option key={n} value={n}>{n} days</option>)}
        </select></label>
        <button disabled={busy} onClick={() => void act("POST", { action: "discover", days })}>Find new videos</button>
        {cursor && <button disabled={busy} onClick={() => void act("POST", { action: "discover", days, cursor })}>Find more</button>}
      </div>
      {!!items.length && <div className={styles.adminToolbar}>
        <select aria-label="Badge to add" value={badge} onChange={(event) => setBadge(event.target.value)}>
          {videoBadges.map((value) => <option key={value}>{value}</option>)}
        </select>
        <button disabled={busy || !selected.length} onClick={() => void act("PATCH", { action: "tag", ids: selected, dungeon: "", pov: "", spec: "", badges: [badge] })}>Add badge to selected</button>
      </div>}
      <ul className={styles.videoGrid}>{items.map((video) => <li key={video.id}>
        <a href={`https://www.youtube.com/watch?v=${video.id}`} target="_blank" rel="noreferrer">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://i.ytimg.com/vi/${video.id}/mqdefault.jpg`} alt="" width={320} height={180} loading="lazy" />
          <strong>{video.title}</strong><small>{video.creator}{video.uploaded && ` · ${video.uploaded.slice(0, 10)}`}</small>
        </a>
        <label><input type="checkbox" checked={selected.includes(video.id)} onChange={(event) => setSelected(event.target.checked ? [...selected,video.id] : selected.filter((id) => id !== video.id))} /> Select video</label>
        <form className={styles.reportForm} onSubmit={(event) => submit(event, video.id)}>
          <Fields key={JSON.stringify(video)} video={video} />
          <button disabled={busy}>Publish</button>
          <button type="button" disabled={busy} onClick={() => void act("PATCH",{ action:"dismiss", ids:[video.id] })}>Dismiss</button>
        </form>
      </li>)}</ul>
      {!items.length && <p>No pending videos.</p>}
    </details>}
    <p role="status">{busy ? "Working..." : notice}</p>
  </>;
}
