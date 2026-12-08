import type { ReactNode } from "react";
import ViewSwitch from "./ViewSwitch";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { isDungeonRunAdmin } from "@/lib/dungeon-runs";
import { reviewCounts } from "@/lib/wow-review-inbox";

export default async function WowForeverLayout({ children }: { children: ReactNode }) {
  const admin = isDungeonRunAdmin((await getServerSession(authOptions))?.user?.discordUserId);
  const counts = admin ? await reviewCounts() : null;
  const total = counts ? counts.videos + counts.runs + counts.reports : undefined;
  return <>
    <ViewSwitch admin={admin} total={total} />
    {children}
  </>;
}
