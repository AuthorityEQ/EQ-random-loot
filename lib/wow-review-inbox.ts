import { dungeonRunsDb } from "@/lib/dungeon-runs";

export async function reviewCounts() {
  try {
    const db = await dungeonRunsDb();
    const { rows: [counts] } = await db.query<{ videos: number; discovery: number; runs: number; reports: number }>(`
      select
        (select count(*)::int from public.wow_video_candidates where status = 'pending' and submitter is not null) as videos,
        (select count(*)::int from public.wow_video_candidates where status = 'pending' and submitter is null) as discovery,
        (select count(*)::int from public.dungeon_runs where status = 'pending') as runs,
        (select count(*)::int from public.dungeon_run_reports where resolved_at is null) as reports
    `);
    return counts;
  } catch {
    return null;
  }
}
