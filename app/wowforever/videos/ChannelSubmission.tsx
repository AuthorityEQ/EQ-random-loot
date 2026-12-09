"use client";

import { useRef, useState, type ComponentType, type FormEvent } from "react";
import { decodeYoutubeText, type VideoCandidate } from "@/lib/video-hub";
import styles from "../../dungeon-runs/runs.module.css";

type Upload = { id: string; title: string; known: boolean };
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
  const [selected, setSelected] = useState<string[]>([]);
  const [overrides, setOverrides] = useState<Record<string, ReturnType<typeof readTags>>>({});
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const defaults = useRef<HTMLFormElement>(null);

  async function load(more = false) {
    setBusy(true);
    setNote("");
    try {
      const next: Channel = await send({ action: "load", channel: more ? channel?.channelId : input,
        cursor: more ? channel?.cursor : undefined });
      setChannel(next);
      setSelected([]);
      setOverrides({});
    } catch (error) { setNote(error instanceof Error ? error.message : "Could not load uploads."); }
    finally { setBusy(false); }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!channel || !selected.length || busy) return;
    const shared = readTags(event.currentTarget);
    setBusy(true);
    setNote("");
    try {
      const result = await send({ action: "submit", channelId: channel.channelId,
        videos: selected.map((id) => ({ id, ...(overrides[id] ?? shared) })) });
      const added = new Set<string>(result.ids);
      setChannel({ ...channel, videos: channel.videos.map((video) => added.has(video.id) ? { ...video, known: true } : video) });
      setSelected([]);
      setOverrides({});
      setNote(`Sent ${result.added} videos for review.${result.skipped ? ` Skipped ${result.skipped} already known or unavailable.` : ""}`);
    } catch (error) { setNote(error instanceof Error ? error.message : "Could not send the batch."); }
    finally { setBusy(false); }
  }

  return <details className={styles.submit}>
    <summary className={styles.videoSuggestAction}>Submit from a channel</summary>
      <form className={styles.reportForm} onSubmit={(event) => { event.preventDefault(); if (!busy) void load(); }}>
        <label>YouTube channel link or @handle<input required maxLength={300} value={input} onChange={(event) => setInput(event.target.value)} /></label>
        <button disabled={busy}>Find uploads</button>
      </form>
      {channel && <>
        <h2>{decodeYoutubeText(channel.name ?? "")}</h2>
        {!channel.videos.length && <p>No uploads found.</p>}
        <form ref={defaults} className={styles.reportForm} onSubmit={submit}>
          <fieldset className={styles.builderSection} disabled={busy}>
            <legend>Shared tags (optional)</legend>
            <TagFields />
          </fieldset>
          <button className={styles.videoSuggestAction} disabled={busy || !selected.length}>Send {selected.length} for review</button>
        </form>
        <button type="button" disabled={busy || !channel.videos.some(({ known }) => !known)}
          onClick={() => setSelected(channel.videos.filter(({ known }) => !known).map(({ id }) => id))}>Select available uploads</button>
        <ul className={styles.videoGrid}>{channel.videos.map(({ id, title, known }) => <li key={id}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://i.ytimg.com/vi/${id}/mqdefault.jpg`} alt="" loading="lazy" />
          <a href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noreferrer">{decodeYoutubeText(title)}</a>
          {known ? <p>Already queued, listed, or reviewed</p> : <label><input type="checkbox" disabled={busy} checked={selected.includes(id)}
            onChange={(event) => setSelected(event.target.checked ? [...selected, id] : selected.filter((item) => item !== id))} /> Select video</label>}
          {!known && selected.includes(id) && <details>
            <summary>{overrides[id] ? "Edit individual tags" : "Customize tags"}</summary>
            <form className={styles.reportForm} onSubmit={(event) => {
              event.preventDefault();
              setOverrides({ ...overrides, [id]: readTags(event.currentTarget) });
            }}>
              <TagFields video={{ id, title, creator: channel.name, uploaded: "", ...(overrides[id] ?? (defaults.current ? readTags(defaults.current) : {
                dungeon: "", pov: "", spec: "", badges: [],
              })) }} />
              <button disabled={busy}>Apply individual tags</button>
              {overrides[id] && <button disabled={busy} type="button" onClick={() => {
                const next = { ...overrides }; delete next[id]; setOverrides(next);
              }}>Use shared tags</button>}
            </form>
          </details>}
        </li>)}</ul>
        {channel.cursor && <button disabled={busy || selected.length > 0} type="button" onClick={() => void load(true)}>Next uploads</button>}
      </>}
      {note && <p role="status">{note}</p>}
  </details>;
}
