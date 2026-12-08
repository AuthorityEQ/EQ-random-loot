"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { DungeonTags } from "./DungeonTags";
import { specializations } from "@/lib/wow-specializations";
import { decodeYoutubeText, videoBadges, videoClasses, type VideoCandidate } from "@/lib/video-hub";
import styles from "../../dungeon-runs/runs.module.css";

function Fields({ video }: { video?: VideoCandidate }) {
  const [pov, setPov] = useState(video?.pov ?? "");
  const [spec, setSpec] = useState(video?.spec ?? "");
  const choices = specializations[pov] ?? [];
  return <>
    <DungeonTags dungeon={video?.dungeon} wings={video?.wings} />
    <label>Class POV (optional)<select name="pov" value={pov} onChange={(event) => {
      setPov(event.target.value);
      setSpec("");
    }}>
      <option value="">Not specified</option>
      {videoClasses.map((name) => <option key={name}>{name}</option>)}
    </select></label>
    <label>Spec POV (optional)<select name="spec" value={spec} disabled={!pov} onChange={(event) => setSpec(event.target.value)}>
      <option value="">{pov ? "Not specified" : "Choose a class first"}</option>
      {choices.map((choice) => <option key={choice}>{choice}</option>)}
      {spec && !choices.includes(spec) && <option>{spec}</option>}
    </select></label>
    <fieldset className={`${styles.builderSection} ${styles.videoBadges}`}><legend>Badges</legend>
      {videoBadges.map((badge) => <label key={badge}><input name="badges" type="checkbox" value={badge} defaultChecked={video?.badges.includes(badge)} /> {badge}</label>)}
    </fieldset>
  </>;
}

export default function VideoReview({ admin, signedIn, suggestionOnly = false, inbox = false }: { admin: boolean; signedIn: boolean; suggestionOnly?: boolean; inbox?: boolean }) {
  const router = useRouter();
  const [items, setItems] = useState<VideoCandidate[]>([]);
  const [edited, setEdited] = useState<string[]>([]);
  const reviewList = useRef<HTMLUListElement>(null);
  const [days, setDays] = useState(30);
  const [cursor, setCursor] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [suggestionVersion, setSuggestionVersion] = useState(0);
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
      if (form) setSuggestionVersion((version) => version + 1);
      if (Array.isArray(data.titles)) {
        const titles = new Map<string, string>(data.titles.map(({ id, title }: { id: string; title: string }) => [id, title]));
        setItems((current) => current.map((video) => ({ ...video, title: titles.get(video.id) ?? video.title })));
      } else if (admin) await load();
      if (method === "PATCH") {
        if ("ids" in body && Array.isArray(body.ids)) {
          setEdited((current) => current.filter((id) => !(body.ids as string[]).includes(id)));
        }
        router.refresh();
      }
    } catch (error) { setNotice(error instanceof Error ? error.message : "Could not complete the request."); }
    finally { setBusy(false); }
  }
  async function publishEdited() {
    if (busy || !reviewList.current) return;
    const forms = Array.from(reviewList.current.querySelectorAll<HTMLFormElement>("form[data-video-id]"))
      .filter((form) => edited.includes(form.dataset.videoId!));
    const videos = forms.map((form) => {
      const data = new FormData(form);
      return { id: form.dataset.videoId!, dungeon: data.get("dungeon"), pov: data.get("pov"),
        spec: data.get("spec") ?? "", badges: data.getAll("badges"), wings: data.getAll("wings") };
    });
    const invalid = videos.findIndex(({ dungeon, pov, spec, badges }) =>
      !badges.length || (badges.includes("Dungeon Guide") && !dungeon) || (spec && !pov));
    if (invalid !== -1) {
      forms[invalid].scrollIntoView({ block: "center" });
      setNotice("Each edited video needs a badge. Dungeon guides need a dungeon, and specs need a class.");
      return;
    }
    setBusy(true);
    const published: string[] = [];
    try {
      for (const { id, ...tags } of videos) {
        const response = await fetch(endpoint, { method: "PATCH", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "publish", ids: [id], ...tags }) });
        if (!response.ok) throw new Error((await response.json()).error ?? "Could not publish video.");
        published.push(id);
      }
      setNotice(`Published ${published.length} videos.`);
    } catch (error) {
      setNotice(`Published ${published.length} of ${videos.length}. ${error instanceof Error ? error.message : "Try again."}`);
    } finally {
      setItems((current) => current.filter(({ id }) => !published.includes(id)));
      setEdited((current) => current.filter((id) => !published.includes(id)));
      if (published.length) router.refresh();
      setBusy(false);
    }
  }
  function submit(event: FormEvent<HTMLFormElement>, id?: string) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    void act(id ? "PATCH" : "POST", {
      action: id ? "publish" : "suggest", ids: id ? [id] : undefined,
      url: data.get("url"), dungeon: data.get("dungeon"), pov: data.get("pov"),
      spec: data.get("spec") ?? "", badges: data.getAll("badges"), wings: data.getAll("wings"),
    }, id ? undefined : form);
  }
  return <>
    {suggestionOnly && <details className={styles.submit}>
      <summary className={styles.videoSuggestAction}>Suggest a video</summary>
      {signedIn ? <form className={styles.reportForm} onSubmit={submit}>
        <label>YouTube link (required)<input name="url" type="url" required maxLength={2048} /></label>
        <Fields key={suggestionVersion} />
        <button className={styles.videoSuggestAction} disabled={busy}>Send for review</button>
      </form> : <p>Sign in with Discord to suggest a video.</p>}
    </details>}
    {admin && !suggestionOnly && <details open={inbox || undefined} className={styles.submit} onToggle={(event) => {
      if (event.currentTarget.open) void load().catch(() => setNotice("Could not load the review queue."));
    }}>
      <summary>Video Review</summary>
      <div className={styles.adminToolbar}>
        <label>Uploaded in the last <select value={days} onChange={(event) => { setDays(Number(event.target.value)); setCursor(""); }}>
          {[7,14,30,90].map((n) => <option key={n} value={n}>{n} days</option>)}
        </select></label>
        <button disabled={busy} onClick={() => void act("POST", { action: "discover", days })}>Find new videos</button>
        {cursor && <button disabled={busy} onClick={() => void act("POST", { action: "discover", days, cursor })}>Find more</button>}
        <button type="button" disabled={busy || !items.length}
          onClick={() => void act("POST", { action: "refresh-titles" })}>Refresh English titles</button>
      </div>
      <ul ref={reviewList} className={`${styles.videoGrid} ${styles.videoReviewGrid}`}>{items.map((video) => <li key={video.id}>
        <a href={`https://www.youtube.com/watch?v=${video.id}`} target="_blank" rel="noreferrer">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://i.ytimg.com/vi/${video.id}/mqdefault.jpg`} alt="" width={320} height={180} loading="lazy" />
          <strong>{decodeYoutubeText(video.title)}</strong><small>{decodeYoutubeText(video.creator)}{video.uploaded && ` · ${video.uploaded.slice(0, 10)}`}</small>
        </a>
        <form className={`${styles.reportForm} ${styles.videoReviewForm}`} data-video-id={video.id}
          onChange={() => setEdited((current) => current.includes(video.id) ? current : [...current, video.id])}
          onSubmit={(event) => submit(event, video.id)}>
          <Fields key={JSON.stringify([video.dungeon, video.wings, video.pov, video.spec, video.badges])} video={video} />
          <button disabled={busy}>Publish</button>
          <button type="button" disabled={busy} onClick={() => void act("PATCH",{ action:"dismiss", ids:[video.id] })}>Dismiss</button>
        </form>
      </li>)}</ul>
      {!!items.length && <div className={styles.adminToolbar}>
        <button type="button" disabled={busy || !items.some(({ id }) => edited.includes(id))}
          onClick={() => void publishEdited()}>Publish edited videos ({items.filter(({ id }) => edited.includes(id)).length})</button>
        <button type="button" disabled={busy || !items.some(({ id }) => !edited.includes(id))}
          onClick={() => {
            const ids = items.filter(({ id }) => !edited.includes(id)).map(({ id }) => id);
            if (window.confirm(`Skip ${ids.length} untouched videos shown here?`)) void act("PATCH", { action: "dismiss", ids });
          }}>Skip untouched videos</button>
      </div>}
      {!items.length && <p>No pending videos.</p>}
    </details>}
    <p role="status">{busy ? "Working..." : notice}</p>
  </>;
}
