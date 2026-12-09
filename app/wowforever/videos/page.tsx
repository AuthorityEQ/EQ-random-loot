import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { dungeonRunsDb, isDungeonRunAdmin } from "@/lib/dungeon-runs";
import type { DungeonGuide } from "@/lib/video-hub";
import VideoHub from "./VideoHub";
import { guestEnabled } from "@/lib/dungeon-run-guests";

export const metadata: Metadata = {
  title: "WoW Forever Videos | Loot Goblin",
  description: "Find WoW Forever dungeon guides and gold farming videos.",
};

export default async function VideosPage({ searchParams }: { searchParams: Promise<{ category?: string; dungeon?: string }> }) {
  const { category, dungeon } = await searchParams;
  const id = (await getServerSession(authOptions))?.user?.discordUserId;
  const admin = isDungeonRunAdmin(id);
  let guides: DungeonGuide[] = [];
  let unavailable = false;
  let hiddenIds: string[] = [];
  try {
    const db = await dungeonRunsDb();
    const { rows } = await db.query<DungeonGuide>(`
      select g.id, g.title, g.creator, g.dungeon, g.wings, g.raid, g.pov, g.badges, g.spec
      from public.wow_dungeon_guides g
      left join public.wow_video_candidates c on c.id = g.id
      order by coalesce(to_char(g.uploaded_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS'),
        case when c.uploaded ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T' then left(c.uploaded, 19) end) desc nulls last,
        g.title, g.id
    `);
    const hidden = await db.query<{ id: string }>("select id from public.wow_hidden_videos");
    hiddenIds = hidden.rows.map(({ id }) => id);
    guides = admin ? rows : rows.filter(({ id }) => !hiddenIds.includes(id));
  } catch {
    unavailable = true;
  }
  return <VideoHub key={JSON.stringify([category, dungeon])} guides={guides} hiddenIds={hiddenIds} admin={admin} signedIn={Boolean(id)} guestReports={await guestEnabled("reports")} unavailable={unavailable} initialDungeon={dungeon} initialCategory={category === "dungeons" ? "Dungeon guides" : category === "raids" ? "Raid guides" : category === "farms" ? "Gold farms" : category === "classes" ? "Class strategies" : category === "professions" ? "Professions" : category === "leveling" ? "Leveling" : category === "other" ? "Other" : "All videos"} />;
}
