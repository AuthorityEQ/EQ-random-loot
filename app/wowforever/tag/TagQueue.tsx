"use client";

import { useState, type FormEvent } from "react";
import { decodeYoutubeText, videoBadges, type VideoCandidate } from "@/lib/video-hub";
import { VideoTagFields } from "../videos/VideoReview";
import styles from "../../dungeon-runs/runs.module.css";
import queue from "./tag.module.css";

export default function TagQueue({ videos, demo }: { videos: VideoCandidate[]; demo: boolean }) {
  const [badge, setBadge] = useState("");
  const [skipped, setSkipped] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState<string[]>([]);
  const [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const video = videos.find(({ id, badges }) => !submitted.includes(id) && !skipped.includes(id) && (!badge || badges.includes(badge)));

  async function submit(event: FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const value = (key: string) => String(form.get(key) ?? "");
    if (!form.getAll("badges").length) {
      setNotice("Choose at least one badge.");
      return;
    }
    if (demo) {
      setSubmitted((ids) => [...ids, id]);
      setPlaying(false);
      setNotice("Demo submission complete. No tags were saved.");
      return;
    }
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch("/api/wowforever/videos/review", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "community-tags", id, dungeon: value("dungeon"), wings: form.getAll("wings"),
          pov: value("pov"), spec: value("spec"), raid: value("raid"), badges: form.getAll("badges") }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setSubmitted((ids) => [...ids, id]);
      setPlaying(false);
      setNotice(data.message);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not submit tags.");
    } finally {
      setBusy(false);
    }
  }

  return <>
    <div className={queue.filter}>
    <label>Suggested badge (optional) <select aria-describedby="suggested-badge-note" value={badge} disabled={busy} onChange={(event) => {
      setBadge(event.target.value); setPlaying(false); setNotice("");
    }}>
      <option value="">Any badge</option>
      {videoBadges.map((item) => <option key={item}>{item}</option>)}
    </select></label>
    <small id="suggested-badge-note">Leave it on Any badge to browse without filtering, or pick a badge to see videos the site thinks match. You can confirm or correct those guesses before the video goes public.</small>
    </div>
    {notice && <p role="status">{notice}</p>}
    {video ? <div className={queue.layout} key={video.id}>
      <section>
        <h2>{decodeYoutubeText(video.title)}</h2>
        <p>{decodeYoutubeText(video.creator)}</p>
        <div className={queue.player}>
          {playing ? <iframe title={decodeYoutubeText(video.title)}
            src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1`}
            allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
            : <button type="button" className={queue.play} onClick={() => setPlaying(true)} aria-label="Play video">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`} alt="" />
              <span aria-hidden="true">&#9654;</span>
            </button>}
        </div>
        <p><a href={`https://www.youtube.com/watch?v=${video.id}`} target="_blank" rel="noopener noreferrer">Watch on YouTube</a></p>
      </section>
      <form className={styles.form} onSubmit={(event) => submit(event, video.id)}>
        <VideoTagFields video={video} />
        <div className={queue.actions}>
          <button type="submit" disabled={busy}>Submit tags</button>
          <button type="button" disabled={busy} onClick={() => {
            setSkipped((ids) => [...ids, video.id]); setPlaying(false); setNotice("");
          }}>Skip</button>
        </div>
      </form>
    </div> : <p>No more videos to tag{badge ? " with this suggested badge" : ""}.</p>}
    {!video && skipped.length > 0 && <button type="button" onClick={() => setSkipped([])}>Show skipped videos</button>}
  </>;
}
