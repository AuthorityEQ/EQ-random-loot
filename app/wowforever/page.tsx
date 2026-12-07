import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import styles from "../dungeon-runs/runs.module.css";

const description = "Browse WoW Forever dungeon runs, group guides, and gold farming videos.";
export const metadata: Metadata = {
  description,
  openGraph: { title: "WoW Forever | Loot Goblin", description, siteName: "Loot Goblin" },
};

const sections = [
  ["Dungeon Runs", "Timed clears and gold-per-hour rankings", "/wowforever/runs"],
  ["Dungeon Guides", "Group walkthroughs, boss mechanics, and quests", "/wowforever/videos"],
  ["Gold Farming", "Open-world farms and gathering routes", "/wowforever/videos?category=farms"],
  ["Class Strategies", "Class POV videos and class-specific tactics", "/wowforever/videos?category=classes"],
  ["Raid Guides", "Raid walkthroughs and encounter guides", ""],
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
