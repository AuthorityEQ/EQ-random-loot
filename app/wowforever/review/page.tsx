import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { isDungeonRunAdmin } from "@/lib/dungeon-runs";
import { reviewCounts } from "@/lib/wow-review-inbox";
import DungeonRuns from "../../dungeon-runs/DungeonRuns";
import VideoReview from "../videos/VideoReview";
import ReportsInbox from "./ReportsInbox";
import styles from "../../dungeon-runs/runs.module.css";

const tabs = [["videos", "Community submissions"], ["discovery", "Discovery"], ["runs", "Timed runs"], ["reports", "Open issue reports"]] as const;

export default async function ReviewPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  if (!isDungeonRunAdmin((await getServerSession(authOptions))?.user?.discordUserId)) notFound();
  const { tab } = await searchParams;
  const active = tabs.find(([key]) => key === tab)?.[0] ?? "videos";
  const counts = await reviewCounts();
  return <main className={styles.page}>
    <h1>Review inbox</h1>
    <nav className={styles.adminToolbar} aria-label="Review queues">
      {tabs.map(([key, label]) => <Link key={key} href={`/wowforever/review?tab=${key}`} aria-current={active === key ? "page" : undefined}>
        {label}{counts ? ` (${counts[key]})` : ""}
      </Link>)}
    </nav>
    {!counts && <p role="status">Queue counts are temporarily unavailable.</p>}
    {active === "videos" && <VideoReview key="submissions" admin signedIn inbox submissions />}
    {active === "discovery" && <VideoReview key="discovery" admin signedIn inbox />}
    {active === "runs" && <DungeonRuns admin signedIn inbox />}
    {active === "reports" && <ReportsInbox />}
  </main>;
}
