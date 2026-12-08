"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { dungeonOptions, dungeons } from "./route-data";
import styles from "./runs.module.css";

type Report = { id: string; run_id: string | null; dungeon: string | null; message: string; submitted_at: string; video_id: string | null; hub_video_id: string | null; start_seconds: number | null };
const endpoint = "/api/dungeon-runs/reports";

export default function RunReports({ signedIn, guest = false, admin, target, close }: {
  signedIn: boolean; guest?: boolean; admin: boolean; target: { runId?: string; videoId?: string; dungeon?: string } | null; close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [reports, setReports] = useState<Report[] | null>(null);
  const [loadNotice, setLoadNotice] = useState("");
  const [resolving, setResolving] = useState(false);
  const [resolved, setResolved] = useState(false);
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
        body: JSON.stringify({ ...target, dungeon: (target?.runId || target?.videoId ? target.dungeon : data.get("dungeon")) || null, message: data.get("message"), website: data.get("website") }),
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

  const load = useCallback(async (showResolved: boolean) => {
    setResolved(showResolved);
    setReports(null);
    setLoadNotice("Loading reports...");
    try {
      const response = await fetch(showResolved ? `${endpoint}?view=resolved` : endpoint);
      const result = await response.json();
      if (!response.ok) throw new Error();
      setReports(result.reports);
      setLoadNotice("");
    } catch {
      setLoadNotice("Could not load reports. Please try again.");
    }
  }, []);

  useEffect(() => {
    if (admin) void load(false);
  }, [admin, load]);

  async function resolve(id: string) {
    setResolving(true);
    setLoadNotice("");
    try {
      const response = await fetch(endpoint, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }),
      });
      if (!response.ok) throw new Error();
      setReports((current) => current?.filter((report) => report.id !== id) ?? null);
      setLoadNotice("Report marked resolved.");
      router.refresh();
    } catch {
      setLoadNotice("Could not resolve the report. Please try again.");
    } finally {
      setResolving(false);
    }
  }

  return <>
    <dialog ref={dialog} className={styles.dialog} onClose={close} aria-labelledby="report-title">
      <div className={styles.heading}>
        <h2 id="report-title">{target?.videoId ? "Report this video" : target?.runId ? "Report this run" : "Report an issue"}</h2>
        <form method="dialog"><button disabled={busy}>Close</button></form>
      </div>
      {signedIn || guest ? <form key={target ? JSON.stringify(target) : ""} onSubmit={send} className={styles.reportForm}>
        {!signedIn && <div hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>}
        {!target?.runId && !target?.videoId && <label>Dungeon (optional)<select name="dungeon" defaultValue={target?.dungeon ?? ""}>
          <option value="">Not dungeon-specific</option>
          {dungeonOptions.map(({ key, name }) => <option key={key} value={key}>{name}</option>)}
        </select></label>}
        <label>What went wrong?<textarea name="message" rows={4} required maxLength={1000} /></label>
        <button className={styles.videoReportAction} disabled={busy}>Send private report</button>
      </form> : <button onClick={() => void signIn("discord", { callbackUrl: window.location.pathname + window.location.search })}>Sign in with Discord</button>}
      <p role="status">{notice}</p>
    </dialog>
    {admin && <section className={styles.browser}>
      <div className={styles.heading}>
        <h2>Private issue reports</h2>
        <div className={styles.adminToolbar}>
          <button type="button" aria-pressed={!resolved} disabled={resolving || loadNotice === "Loading reports..."} onClick={() => void load(false)}>Open</button>
          <button type="button" aria-pressed={resolved} disabled={resolving || loadNotice === "Loading reports..."} onClick={() => void load(true)}>Resolved</button>
        </div>
      </div>
      <button type="button" disabled={resolving || loadNotice === "Loading reports..."} onClick={() => void load(resolved)}>Refresh reports</button>
      <p role="status">{loadNotice}</p>
      {reports?.length === 0 && <p>{resolved ? "No resolved reports." : "No open reports."}</p>}
      {!!reports?.length && <ul className={styles.reportList}>{reports.map((report) => <li key={report.id}>
        <strong>{report.dungeon ? dungeons[report.dungeon]?.name ?? report.dungeon : report.hub_video_id ? "Video hub issue" : "General issue"}</strong>
        {report.run_id && <> · Run #{report.run_id}</>}
        {" · "}<time dateTime={report.submitted_at}>{new Date(report.submitted_at).toLocaleString()}</time>
        <p>{report.message}</p>
        {!resolved && <button type="button" disabled={resolving} onClick={() => void resolve(report.id)}>Mark resolved</button>}
        {report.video_id && <a className={styles.youtubeLink} href={`https://www.youtube.com/watch?v=${report.video_id}&t=${report.start_seconds ?? 0}s`} target="_blank" rel="noreferrer">{report.hub_video_id ? "Watch reported video" : "Watch reported run"}</a>}
      </li>)}</ul>}
    </section>}
  </>;
}
