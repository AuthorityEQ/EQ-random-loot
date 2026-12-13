import { getServerSession } from "next-auth";
import type { Metadata } from "next";
import { authOptions } from "@/lib/auth";
import { isDungeonRunAdmin } from "@/lib/dungeon-runs";
import DungeonRuns from "../../dungeon-runs/DungeonRuns";
import { guestEnabled } from "@/lib/dungeon-run-guests";

const description = "Browse community WoW Forever timed solo dungeons and estimate gold from vendoring or disenchanting boss loot.";

export const metadata: Metadata = {
  description,
  openGraph: { title: "WoW Forever Timed Solo Dungeons", description, siteName: "Loot Goblin" },
  twitter: { card: "summary", title: "WoW Forever Timed Solo Dungeons", description },
};

export default async function WowForeverPage({ searchParams }: { searchParams: Promise<{ creator?: string | string[] }> }) {
  const { creator } = await searchParams;
  const channel = typeof creator === "string" ? creator.trim().slice(0, 150) : "";
  const id = (await getServerSession(authOptions))?.user?.discordUserId;
  const [guestRuns, guestReports] = await Promise.all([guestEnabled("runs"), guestEnabled("reports")]);
  return <DungeonRuns key={channel} creator={channel} signedIn={Boolean(id)} admin={isDungeonRunAdmin(id)}
    guestRuns={guestRuns} guestReports={guestReports} />;
}
