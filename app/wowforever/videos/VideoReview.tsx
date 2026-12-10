"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { DungeonTags } from "./DungeonTags";
import ChannelSubmission from "./ChannelSubmission";
import { specializations } from "@/lib/wow-specializations";
import { decodeYoutubeText, videoBadges, videoClasses, videoRaids, type VideoCandidate } from "@/lib/video-hub";
import styles from "../../dungeon-runs/runs.module.css";
import { dungeons } from "@/app/dungeon-runs/route-data";

function CommunityTally({ video }: { video: VideoCandidate }) {
  const votes = video.community_votes ?? [];
  if (!votes.length) return null;
  const counts = new Map<string, number>();
  for (const vote of votes) {
    const labels = new Set([
      ...vote.badges,
      ...[vote.dungeon, ...(vote.wings ?? [])].filter(Boolean).map((key) => `Dungeon: ${dungeons[key]?.name ?? key}`),
      ...(vote.raid ? [`Raid: ${videoRaids.find(({ key }) => key === vote.raid)?.name ?? vote.raid}`] : []),
      ...(vote.pov ? [`${vote.pov} POV`] : []),
      ...(vote.pov && vote.spec ? [`${vote.spec} ${vote.pov} POV`] : []),
    ]);
    for (const label of labels) counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  return <details open>
    <summary>{votes.length} {votes.length === 1 ? "contributor" : "contributors"}</summary>
    <ul>{[...counts].sort(([a, x], [b, y]) => y - x || a.localeCompare(b)).map(([label, count]) =>
      <li key={label}>{label} · {count}/{votes.length}</li>)}</ul>
    <small>Automatic badges: {video.badges.join(", ") || "None"}</small>
  </details>;
}

export function VideoTagFields({ video }: { video?: VideoCandidate }) {
  const [pov, setPov] = useState(video?.pov ?? "");
  const [spec, setSpec] = useState(video?.spec ?? "");
  const [raidGuide, setRaidGuide] = useState(video?.badges.includes("Raid Guide") ?? false);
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
      {videoBadges.map((badge) => <label key={badge}><input name="badges" type="checkbox" value={badge} defaultChecked={video?.badges.includes(badge)} onChange={badge === "Raid Guide" ? (event) => setRaidGuide(event.target.checked) : undefined} /> {badge}</label>)}
    </fieldset>
    {raidGuide && <label>Raid (optional)<select name="raid" defaultValue={video?.raid ?? ""}>
      <option value="">Not specified</option>
      {videoRaids.map(({ key, name }) => <option key={key} value={key}>{name}</option>)}
    </select></label>}
  </>;
}

export default function VideoReview({ admin, signedIn, suggestionOnly = false, inbox = false, submissions = false }: { admin: boolean; signedIn: boolean; suggestionOnly?: boolean; inbox?: boolean; submissions?: boolean }) {
  const router = useRouter();
  const [items, setItems] = useState<VideoCandidate[]>([]);
  const [edited, setEdited] = useState<string[]>([]);
  const [publishError, setPublishError] = useState<{ id: string; message: string } | null>(null);
  const [cleared, setCleared] = useState<Record<string, boolean>>({});
  const selected = items.filter((video) => {
    const tags = video;
    return !cleared[video.id] && (edited.includes(video.id) ||
      (tags.badges.length > 0 && (!tags.badges.includes("Dungeon Guide") || !!tags.dungeon) && (!tags.spec || !!tags.pov)));
  });
  const selectedIds = new Set(selected.map(({ id }) => id));
  const reviewList = useRef<HTMLDivElement>(null);
  const groups = new Map<string, VideoCandidate[]>();
  for (const video of items) {
    const key = video.channel_batch ?? "";
    const group = groups.get(key);
    if (group) group.push(video);
    else groups.set(key, [video]);
  }
  const [days, setDays] = useState(1);
  const [cursor, setCursor] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [suggestionVersion, setSuggestionVersion] = useState(0);
  const endpoint = "/api/wowforever/videos/review";

  async function load() {
    const response = await fetch(submissions ? `${endpoint}?queue=submissions` : endpoint);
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
  async function backfillDates() {
    if (busy) return;
    setBusy(true);
    let after = "";
    let checked = 0, updated = 0, unavailable = 0;
    try {
      do {
        setNotice(`Checking upload dates: ${checked} checked, ${updated} saved.`);
        const response = await fetch("/api/wowforever/videos/upload-dates", {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ after }),
        });
        const batch = await response.json();
        if (!response.ok) throw new Error(batch.error ?? "Date lookup failed.");
        checked += batch.checked;
        updated += batch.updated;
        unavailable += batch.unavailable;
        after = batch.next ?? "";
      } while (after);
      setNotice(`Checked ${checked} videos. Saved ${updated} dates; ${unavailable} unavailable.`);
    } catch (error) {
      setNotice(`Saved ${updated} dates before stopping. ${error instanceof Error ? error.message : "Try again."}`);
    } finally {
      if (updated) router.refresh();
      setBusy(false);
    }
  }
  async function publishEdited() {
    if (busy || !reviewList.current) return;
    const forms = Array.from(reviewList.current.querySelectorAll<HTMLFormElement>("form[data-video-id]"))
      .filter((form) => selectedIds.has(form.dataset.videoId!));
    const videos = forms.map((form) => {
      const data = new FormData(form);
      return { id: form.dataset.videoId!, dungeon: data.get("dungeon"), pov: data.get("pov"),
        spec: data.get("spec") ?? "", badges: data.getAll("badges"), wings: data.getAll("wings"), raid: data.get("raid") ?? "" };
    });
    setPublishError(null);
    const titleFor = (id: string) => decodeYoutubeText(items.find((video) => video.id === id)?.title ?? id);
    for (const [index, { id, dungeon, pov, spec, badges }] of videos.entries()) {
      const message = !badges.length ? "Choose at least one badge."
        : badges.includes("Dungeon Guide") && !dungeon ? "Choose a dungeon for the Dungeon Guide badge."
        : spec && !pov ? "Choose a class for the selected spec." : "";
      if (message) {
        setPublishError({ id, message });
        setNotice(`Nothing published. "${titleFor(id)}": ${message}`);
        forms[index].scrollIntoView({ block: "center" });
        return;
      }
    }
    setBusy(true);
    const published: string[] = [];
    let currentId = "";
    try {
      for (const { id, ...tags } of videos) {
        currentId = id;
        const response = await fetch(endpoint, { method: "PATCH", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "publish", ids: [id], ...tags }) });
        if (!response.ok) throw new Error((await response.json()).error ?? "Could not publish video.");
        published.push(id);
      }
      setNotice(`Published ${published.length} videos.`);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not publish this video. Try again.";
      setPublishError({ id: currentId, message });
      setNotice(`Published ${published.length} of ${videos.length}. Stopped at "${titleFor(currentId)}": ${message}`);
      forms[published.length]?.scrollIntoView({ block: "center" });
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
      spec: data.get("spec") ?? "", badges: data.getAll("badges"), wings: data.getAll("wings"), raid: data.get("raid") ?? "",
    }, id ? undefined : form);
  }
  return <>
    {suggestionOnly && <details className={styles.submit}>
      <summary className={styles.videoSuggestAction}>Suggest a video</summary>
      {signedIn ? <form className={styles.reportForm} onSubmit={submit}>
        <label>YouTube link (required)<input name="url" type="url" required maxLength={2048} /></label>
        <VideoTagFields key={suggestionVersion} />
        <button className={styles.videoSuggestAction} disabled={busy}>Send for review</button>
      </form> : <p>Sign in with Discord to suggest a video.</p>}
    </details>}
    {suggestionOnly && <ChannelSubmission TagFields={VideoTagFields} />}
    {admin && !suggestionOnly && <details open={inbox || undefined} className={styles.submit} onToggle={(event) => {
      if (event.currentTarget.open) void load().catch(() => setNotice("Could not load the review queue."));
    }}>
      <summary>{submissions ? "Review community submissions" : "Review discovery"}</summary>
      {!submissions && <div className={styles.adminToolbar}>
        <label>Uploaded in the last <select value={days} onChange={(event) => { setDays(Number(event.target.value)); setCursor(""); }}>
          {[1, 7, 14, 30, 90].map((n) => <option key={n} value={n}>{n === 1 ? "1 day" : `${n} days`}</option>)}
        </select></label>
        <button disabled={busy} onClick={() => void act("POST", { action: "discover", days })}>Find new videos</button>
        {cursor && <button disabled={busy} onClick={() => void act("POST", { action: "discover", days, cursor })}>Find more</button>}
        <button type="button" disabled={busy || !items.length}
          onClick={() => void act("POST", { action: "refresh-titles" })}>Refresh English titles</button>
        <button type="button" disabled={busy} onClick={() => void backfillDates()}>Backfill upload dates</button>
      </div>}
      <div ref={reviewList}>{[...groups].map(([key, videos]) => <section key={key}>
        {submissions && <h2>{key ? `${decodeYoutubeText(videos[0].creator)} · ${videos.length} pending` : "Individual suggestions"}</h2>}
        <ul className={`${styles.videoGrid} ${styles.videoReviewGrid}`}>{videos.map((video) => <li key={video.id}>
        <a href={`https://www.youtube.com/watch?v=${video.id}`} target="_blank" rel="noreferrer">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://i.ytimg.com/vi/${video.id}/mqdefault.jpg`} alt="" width={320} height={180} loading="lazy" />
          <strong>{decodeYoutubeText(video.title)}</strong><small>{decodeYoutubeText(video.creator)}{video.uploaded && ` · ${video.uploaded.slice(0, 10)}`}</small>
        </a>
        <CommunityTally video={video} />
        <form className={`${styles.reportForm} ${styles.videoReviewForm}`} data-video-id={video.id}
          onChange={(event) => {
            setPublishError((current) => current?.id === video.id ? null : current);
            const hasBadge = new FormData(event.currentTarget).has("badges");
            setCleared((current) => ({ ...current, [video.id]: !hasBadge }));
            setEdited((current) => current.includes(video.id) ? current : [...current, video.id]);
          }}
          onSubmit={(event) => submit(event, video.id)}>
          <VideoTagFields key={JSON.stringify(video)} video={video} />
          {publishError?.id === video.id && <p role="alert">{publishError.message}</p>}
          <button disabled={busy}>Publish</button>
          <button type="button" disabled={busy} onClick={() => void act("PATCH",{ action:"dismiss", ids:[video.id] })}>Dismiss</button>
        </form>
      </li>)}</ul></section>)}</div>
      {!!items.length && <div className={styles.adminToolbar}>
        <button type="button" disabled={busy || !selected.length}
          onClick={() => void publishEdited()}>Publish selected videos ({selected.length})</button>
        {!submissions && <button type="button" disabled={busy || !items.some(({ id }) => !selectedIds.has(id))}
          onClick={() => {
            const ids = items.filter(({ id }) => !selectedIds.has(id)).map(({ id }) => id);
            if (window.confirm(`Skip ${ids.length} unselected videos shown here?`)) void act("PATCH", { action: "dismiss", ids });
          }}>Skip unselected videos</button>}
      </div>}
      {!items.length && <p>No pending videos.</p>}
    </details>}
    <p role="status">{notice || (busy ? "Working..." : "")}</p>
  </>;
}
