"use client";

import { signIn } from "next-auth/react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { dungeonOptions, dungeons } from "./route-data";
import styles from "./runs.module.css";

type Report = { id: string; run_id: string | null; dungeon: string | null; message: string; submitted_at: string; video_id: string | null; start_seconds: number | null };
const endpoint = "/api/dungeon-runs/reports";

export default function RunReports({ signedIn, admin, target, close }: {
  signedIn: boolean; admin: boolean; target: { runId?: string; dungeon?: string } | null; close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [reports, setReports] = useState<Report[] | null>(null);
  const [loadNotice, setLoadNotice] = useState("");
  useEffect(() => {
    if (target) {
      setNotice("");
      dialog.current?.showModal();
    }
  }, [target]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch(endpoint, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...target, dungeon: (target?.runId ? target.dungeon : data.get("dungeon")) || null, message: data.get("message") }),
      });
      const result = await response.json();
      setNotice(result.message ?? result.error);
      if (response.ok) form.reset();
    } catch {
      setNotice("Could not send the report. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function load() {
    setLoadNotice("Loading reports...");
    try {
      const response = await fetch(endpoint);
      const result = await response.json();
      if (!response.ok) throw new Error();
      setReports(result.reports);
      setLoadNotice("");
    } catch {
      setLoadNotice("Could not load reports. Please try again.");
    }
  }

  return <>
    <dialog ref={dialog} className={styles.dialog} onClose={close} aria-labelledby="report-title">
      <div className={styles.heading}>
        <h2 id="report-title">{target?.runId ? "Report this run" : "Report an issue"}</h2>
        <form method="dialog"><button disabled={busy}>Close</button></form>
      </div>
      {signedIn ? <form key={target ? JSON.stringify(target) : ""} onSubmit={send} className={styles.reportForm}>
        {!target?.runId && <label>Dungeon (optional)<select name="dungeon" defaultValue={target?.dungeon ?? ""}>
          <option value="">Not dungeon-specific</option>
          {dungeonOptions.map(({ key, name }) => <option key={key} value={key}>{name}</option>)}
        </select></label>}
        <label>What went wrong?<textarea name="message" rows={4} required maxLength={1000} /></label>
        <button disabled={busy}>Send private report</button>
      </form> : <button onClick={() => void signIn("discord", { callbackUrl: window.location.pathname + window.location.search })}>Sign in with Discord</button>}
      <p role="status">{notice}</p>
    </dialog>
    {admin && <details className={styles.submit} onToggle={(event) => {
      if (event.currentTarget.open && reports === null) void load();
    }}>
      <summary>Private issue reports</summary>
      <button type="button" onClick={() => void load()}>Refresh reports</button>
      <p role="status">{loadNotice}</p>
      {reports?.length === 0 && <p>No reports yet.</p>}
      {!!reports?.length && <ul className={styles.reportList}>{reports.map((report) => <li key={report.id}>
        <strong>{report.dungeon ? dungeons[report.dungeon]?.name ?? report.dungeon : "General issue"}</strong>
        {report.run_id && <> · Run #{report.run_id}</>}
        {" · "}<time dateTime={report.submitted_at}>{new Date(report.submitted_at).toLocaleString()}</time>
        <p>{report.message}</p>
        {report.video_id && <a className={styles.youtubeLink} href={`https://www.youtube.com/watch?v=${report.video_id}&t=${report.start_seconds ?? 0}s`} target="_blank" rel="noreferrer">Watch reported run</a>}
      </li>)}</ul>}
    </details>}
  </>;
}
