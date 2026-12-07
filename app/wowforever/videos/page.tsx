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
  const id = (await getServerSession(authOptions))?.user?.discordUserId;
  const admin = isDungeonRunAdmin(id);
  let guides: DungeonGuide[] = [];
  let unavailable = false;
  let hiddenIds: string[] = [];
  try {
    const db = await dungeonRunsDb();
    const { rows } = await db.query<DungeonGuide>("select id, title, creator, dungeon, wings, pov, badges, spec from public.wow_dungeon_guides order by title, id");
    const hidden = await db.query<{ id: string }>("select id from public.wow_hidden_videos");
    hiddenIds = hidden.rows.map(({ id }) => id);
    guides = admin ? rows : rows.filter(({ id }) => !hiddenIds.includes(id));
  } catch {
    unavailable = true;
  }
  return <VideoHub key={category} guides={guides} hiddenIds={hiddenIds} admin={admin} signedIn={Boolean(id)} unavailable={unavailable} initialCategory={category === "farms" ? "Gold farms" : category === "classes" ? "Class strategies" : "Dungeon guides"} />;
}
