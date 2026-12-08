"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./home.module.css";

export default function ViewSwitch() {
  const runs = usePathname() === "/wowforever/runs";
  return <nav className={styles.switcher} aria-label="WoW Forever views">
    <Link href="/wowforever/videos" aria-current={!runs ? "page" : undefined}>Browse Videos</Link>
    <Link href="/wowforever/runs" aria-current={runs ? "page" : undefined}>Timed Solo Dungeons</Link>
  </nav>;
}
