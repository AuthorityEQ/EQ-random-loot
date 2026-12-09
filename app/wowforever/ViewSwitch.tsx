"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./home.module.css";

export default function ViewSwitch({ admin, total }: { admin: boolean; total?: number }) {
  const path = usePathname();
  const runs = path === "/wowforever/runs";
  return <nav className={styles.switcher} data-admin={admin} aria-label="WoW Forever views">
    <Link href="/wowforever/videos" aria-current={path === "/wowforever/videos" ? "page" : undefined}>Browse Videos</Link>
    <Link href="/wowforever/runs" aria-current={runs ? "page" : undefined}>Timed Solo Dungeons</Link>
    <Link href="/wowforever/tag" aria-current={path === "/wowforever/tag" ? "page" : undefined}>Help tag videos</Link>
    {admin && <Link href="/wowforever/review" aria-current={path === "/wowforever/review" ? "page" : undefined}>Review inbox{total ? ` (${total})` : ""}</Link>}
  </nav>;
}
