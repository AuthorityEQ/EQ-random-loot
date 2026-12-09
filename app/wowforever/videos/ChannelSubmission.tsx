"use client";

import { useRef, useState, type ComponentType } from "react";
import { decodeYoutubeText, type VideoCandidate } from "@/lib/video-hub";
import styles from "../../dungeon-runs/runs.module.css";

type Upload = Pick<VideoCandidate, "id" | "title" | "dungeon" | "pov" | "badges">;
type Channel = { channelId: string; name: string; cursor: string; videos: Upload[] };

function readTags(form: HTMLFormElement) {
  const data = new FormData(form);
  const value = (key: string) => String(data.get(key) ?? "");
  return { dungeon: value("dungeon"), wings: data.getAll("wings").map(String), raid: value("raid"),
    pov: value("pov"), spec: value("spec"), badges: data.getAll("badges").map(String) };
}

async function send(body: object) {
  const response = await fetch("/api/wowforever/videos/channel", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
}

export default function ChannelSubmission({ TagFields }: {
  TagFields: ComponentType<{ video?: VideoCandidate }>;
}) {
  const [input, setInput] = useState("");
  const [channel, setChannel] = useState<Channel | null>(null);
  const [edited, setEdited] = useState<string[]>([]);
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const forms = useRef(new Map<string, HTMLFormElement>());
  const visible = channel?.videos.filter(({ id }) => !dismissed.includes(id)) ?? [];
  const editedIds = visible.filter(({ id }) => edited.includes(id)).map(({ id }) => id);

  async function load(more = false) {
    if (busy) return;
    setBusy(true);
    setNote("");
    try {
      const next: Channel = await send({ action: "load", channel: more ? channel?.channelId : input,
        cursor: more ? channel?.cursor : undefined });
      setChannel(next);
      setEdited([]);
      setDismissed([]);
    } catch (error) { setNote(error instanceof Error ? error.message : "Could not load uploads."); }
    finally { setBusy(false); }
  }

  async function submit(ids: string[]) {
    if (!channel || !ids.length || busy) return;
    const videos = ids.flatMap((id) => {
      const form = forms.current.get(id);
      return form ? [{ id, ...readTags(form) }] : [];
    });
    if (!videos.length) return;
    setBusy(true);
    setNote("");
    try {
      const result = await send({ action: "submit", channelId: channel.channelId, videos });
      const sent = new Set(ids);
      setChannel({ ...channel, videos: channel.videos.filter(({ id }) => !sent.has(id)) });
      setEdited((current) => current.filter((id) => !sent.has(id)));
      setNote(`Sent ${result.added} videos for review.${result.skipped ? ` Skipped ${result.skipped} already known or unavailable.` : ""}`);
    } catch (error) { setNote(error instanceof Error ? error.message : "Could not send the videos."); }
    finally { setBusy(false); }
  }

  return <details className={styles.submit}>
    <summary className={styles.videoSuggestAction}>Submit from a channel</summary>
    <form className={styles.reportForm} onSubmit={(event) => { event.preventDefault(); void load(); }}>
      <label>YouTube channel link or @handle<input required maxLength={300} value={input} onChange={(event) => setInput(event.target.value)} /></label>
      <button disabled={busy}>Find uploads</button>
    </form>
    {note && <p role="status">{note}</p>}
    {channel && <>
      <h2>{decodeYoutubeText(channel.name ?? "")}</h2>
      {!visible.length && <p>No new uploads on this page.</p>}
      <ul className={`${styles.videoGrid} ${styles.videoReviewGrid}`}>{visible.map((video) => {
        const { id, title } = video;
        return <li key={id}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`https://i.ytimg.com/vi/${id}/mqdefault.jpg`} alt="" loading="lazy" />
        <a href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noreferrer">{decodeYoutubeText(title)}</a>
        <form ref={(form) => { if (form) forms.current.set(id, form); else forms.current.delete(id); }}
          className={styles.reportForm}
          onChange={() => setEdited((current) => current.includes(id) ? current : [...current, id])}
          onSubmit={(event) => { event.preventDefault(); void submit([id]); }}>
          <TagFields video={{ ...video, creator: channel.name, uploaded: "", spec: "" }} />
          <button className={styles.videoSuggestAction} disabled={busy}>Send for review</button>
          <button disabled={busy} type="button" onClick={() => {
            setDismissed((current) => [...current, id]);
            setEdited((current) => current.filter((item) => item !== id));
          }}>Dismiss</button>
        </form>
      </li>; })}</ul>
      <div className={styles.adminToolbar}>
        {!!visible.length && <button className={styles.videoSuggestAction} disabled={busy || !editedIds.length}
          type="button" onClick={() => void submit(editedIds)}>Send tagged videos ({editedIds.length})</button>}
        {!!dismissed.length && <button disabled={busy} type="button" onClick={() => setDismissed([])}>Restore dismissed ({dismissed.length})</button>}
        {channel.cursor && <button disabled={busy || editedIds.length > 0} type="button" onClick={() => void load(true)}>Next uploads</button>}
      </div>
    </>}
  </details>;
}
