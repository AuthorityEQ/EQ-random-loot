import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import styles from "../dungeon-runs/runs.module.css";

const description = "Browse WoW Forever timed solo dungeons, group guides, and gold farming videos.";
export const metadata: Metadata = {
  description,
  openGraph: { title: "WoW Forever | Loot Goblin", description, siteName: "Loot Goblin" },
};

const sections = [
  ["Browse Videos", "Dungeon guides, class POVs, and community videos", "/wowforever/videos?category=all"],
  ["Timed Solo Dungeons", "Timed solo clears and vendor or disenchant gold-per-hour rankings", "/wowforever/runs"],
];

export default async function WowForeverPage({ searchParams }: { searchParams: Promise<{ creator?: string | string[] }> }) {
  const { creator } = await searchParams;
  if (typeof creator === "string" && creator.trim()) {
    redirect("/wowforever/runs?" + new URLSearchParams({ creator }));
  }

  return <main className={styles.page}>
    <h1>WoW Forever</h1>
    <ul className={styles.videoGrid}>{sections.map(([title, detail, href]) => <li key={title}>
      {href ? <Link className={styles.hubSection} href={href}><strong>{title}</strong><small>{detail}</small></Link>
        : <div className={styles.hubSection}><strong>{title}</strong><small>{detail}</small><small>Coming soon</small></div>}
    </li>)}</ul>
  </main>;
}
