import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { dungeonRunsDb, isDungeonRunAdmin } from "@/lib/dungeon-runs";
import type { DungeonGuide } from "@/lib/video-hub";
import VideoHub from "./VideoHub";

export const metadata: Metadata = {
  title: "WoW Forever Videos | Loot Goblin",
  description: "Find WoW Forever dungeon guides and gold farming videos.",
};

export default async function VideosPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const admin = isDungeonRunAdmin((await getServerSession(authOptions))?.user?.discordUserId);
  let guides: DungeonGuide[] = [];
  let unavailable = false;
  try {
    const db = await dungeonRunsDb();
    const { rows } = await db.query<DungeonGuide>("select id, title, creator, dungeon, pov from public.wow_dungeon_guides order by title, id");
    guides = rows;
  } catch {
    unavailable = true;
  }
  return <VideoHub key={category} guides={guides} admin={admin} unavailable={unavailable} initialCategory={category === "farms" ? "Gold farms" : "Dungeon guides"} />;
}
