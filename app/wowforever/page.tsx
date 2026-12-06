import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { isDungeonRunAdmin } from "@/lib/dungeon-runs";
import DungeonRuns from "../dungeon-runs/DungeonRuns";

export default async function WowForeverPage({ searchParams }: { searchParams: Promise<{ creator?: string | string[] }> }) {
  const { creator } = await searchParams;
  const channel = typeof creator === "string" ? creator.trim().slice(0, 150) : "";
  const id = (await getServerSession(authOptions))?.user?.discordUserId;
  return <DungeonRuns key={channel} creator={channel} signedIn={Boolean(id)} admin={isDungeonRunAdmin(id)} />;
}
