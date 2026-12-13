import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { dungeonRunsDb, isDungeonRunAdmin } from "@/lib/dungeon-runs";
import type { DungeonGuide } from "@/lib/video-hub";
import VideoHub from "./VideoHub";
import { guestEnabled } from "@/lib/dungeon-run-guests";

const description = "Find WoW Forever dungeon guides and gold farming videos.";
const images = [{
  url: "https://authoritygames.online/loot-goblin-share.jpg",
  type: "image/jpeg",
  width: 1200,
  height: 630,
  alt: "A grinning green goblin holding a blue diamond and a sack of gold coins.",
}];

export const metadata: Metadata = {
  title: "WoW Forever Videos | Loot Goblin",
  description,
  openGraph: { title: "WoW Forever Videos", description, siteName: "Loot Goblin", images },
  twitter: { card: "summary_large_image", title: "WoW Forever Videos", description, images },
};

export default async function VideosPage({ searchParams }: { searchParams: Promise<{ category?: string; dungeon?: string }> }) {
  const { category, dungeon } = await searchParams;
  const id = (await getServerSession(authOptions))?.user?.discordUserId;
  const admin = isDungeonRunAdmin(id);
  let guides: DungeonGuide[] = [];
  let unavailable = false;
  let hiddenIds: string[] = [];
  let starterDates: Record<string, string> = {};
  try {
    const db = await dungeonRunsDb();
    const { rows } = await db.query<DungeonGuide>(`
      select g.id, g.title, g.creator, g.dungeon, g.wings, g.raid, g.pov, g.badges, g.spec,
        coalesce(to_char(g.uploaded_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'), nullif(c.uploaded, '')) as "uploadDate"
      from public.wow_dungeon_guides g
      left join public.wow_video_candidates c on c.id = g.id
    `);
    const hidden = await db.query<{ id: string }>("select id from public.wow_hidden_videos");
    hiddenIds = hidden.rows.map(({ id }) => id);
    guides = admin ? rows : rows.filter(({ id }) => !hiddenIds.includes(id));
    try {
      const dates = await db.query<{ id: string; uploaded_at: Date }>("select id, uploaded_at from public.wow_starter_video_dates");
      starterDates = Object.fromEntries(dates.rows.map(({ id, uploaded_at }) => [id, uploaded_at.toISOString()]));
    } catch (error) {
      console.error("[wow-video-hub] Could not load built-in video dates", error);
    }
  } catch (error) {
    console.error("[wow-video-hub] Could not load video catalog", error);
    unavailable = true;
  }
  return <VideoHub key={JSON.stringify([category, dungeon])} guides={guides} starterDates={starterDates} hiddenIds={hiddenIds} admin={admin} signedIn={Boolean(id)} guestReports={await guestEnabled("reports")} unavailable={unavailable} initialDungeon={dungeon} initialCategory={category === "dungeons" ? "Dungeon guides" : category === "raids" ? "Raid guides" : category === "farms" ? "Gold farms" : category === "classes" ? "Class strategies" : category === "professions" ? "Professions" : category === "leveling" ? "Leveling" : category === "other" ? "Other" : "All videos"} />;
}
