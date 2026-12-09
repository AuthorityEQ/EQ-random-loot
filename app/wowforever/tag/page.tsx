import { getServerSession } from "next-auth";
import { cookies } from "next/headers";
import { authOptions } from "@/lib/auth";
import { dungeonRunsDb } from "@/lib/dungeon-runs";
import type { VideoCandidate } from "@/lib/video-hub";
import styles from "../../dungeon-runs/runs.module.css";
import TagQueue from "./TagQueue";
import queue from "./tag.module.css";

export const metadata = { title: "Help tag videos (Experiment)" };

export default async function TagPage({ searchParams }: { searchParams: Promise<{ demo?: string }> }) {
  const demo = process.env.NODE_ENV === "development" && (await searchParams).demo === "1";
  const user = demo ? null : (await getServerSession(authOptions))?.user?.discordUserId;
  const guest = demo ? undefined : (await cookies()).get("wow_tag_guest")?.value;
  const samples: VideoCandidate[] = [
    { id: "35wGzviefLY", title: "Hall of Thanes: bosses, loot and quests", creator: "Sample video", dungeon: "", pov: "", spec: "", badges: ["Dungeon Guide"], uploaded: "" },
    { id: "9roIZpVwvMA", title: "Where to pick up Zul'Farrak quests", creator: "Sample video", dungeon: "", pov: "", spec: "", badges: ["Dungeon Guide"], uploaded: "" },
  ];
  const videos = demo ? samples : await dungeonRunsDb().then(async (db) => {
    const { rows } = await db.query<VideoCandidate>(`select id,title,creator,dungeon,wings,raid,pov,spec,badges,uploaded
      from public.wow_video_candidates where status = 'pending' and submitter is null
      and not (community_votes ? $1::text)
      and id ~ '^[A-Za-z0-9_-]{11}$'
      order by ((select count(*) from jsonb_object_keys(community_votes)) >= 5), created_at desc,id limit 100`, [user ?? (guest ? `guest:${guest}` : "")]);
    return rows;
  }).catch(() => null);
  return <main className={styles.page}>
    <div className={queue.heading}><h1>Help tag videos</h1><span>Experiment</span></div>
    {demo && <p>Local preview. Demo tags are not saved.</p>}
    {videos ? <TagQueue videos={videos} demo={demo} /> : <p role="status">The tagging queue is temporarily unavailable.</p>}
  </main>;
}
