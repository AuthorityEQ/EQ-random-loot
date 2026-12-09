import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { dungeonRunsDb, getYoutubeChannel, isDungeonRunAdmin, youtubeVideoId } from "@/lib/dungeon-runs";
import { videoClasses } from "@/lib/video-hub";
import { dungeons } from "@/app/dungeon-runs/route-data";
import { parseWings } from "@/lib/video-hub";
import { youtubeUploadDates } from "@/lib/youtube-upload-dates";

async function canEdit() {
  return isDungeonRunAdmin((await getServerSession(authOptions))?.user?.discordUserId);
}

function validTags(body: { dungeon?: unknown; pov?: unknown } | null) {
  return typeof body?.dungeon === "string" && Object.hasOwn(dungeons, body.dungeon) &&
    typeof body.pov === "string" && (!body.pov || videoClasses.includes(body.pov));
}

export async function POST(request: Request) {
  if (!await canEdit()) return Response.json({ error: "Admin access required." }, { status: 403 });
  const body = await request.json().catch(() => null);
  if (!validTags(body) || typeof body.links !== "string" || body.links.length > 20000) {
    return Response.json({ error: "Choose a dungeon and enter YouTube links." }, { status: 400 });
  }
  const links = (body.links as string).split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (!links.length || links.length > 20) {
    return Response.json({ error: "Enter 1 to 20 links, one per line." }, { status: 400 });
  }
  try {
    const db = await dungeonRunsDb();
    const ids = [...new Set(links.map(youtubeVideoId).filter((id): id is string => !!id))];
    const dates = await youtubeUploadDates(ids).catch(() => new Map<string, string>());
    const results: string[] = [];
    for (let i = 0; i < links.length; i += 5) {
      results.push(...await Promise.all(links.slice(i, i + 5).map(async (link, offset) => {
        const line = i + offset + 1;
        const id = youtubeVideoId(link);
        if (!id) return `Line ${line}: invalid YouTube link.`;
        const existing = await db.query("select 1 from public.wow_dungeon_guides where id = $1", [id]);
        if (existing.rowCount) return `Line ${line}: already listed.`;
        const info = await getYoutubeChannel(id);
        if (!info?.title || !info.name) return `Line ${line}: YouTube details unavailable. Try again later.`;
        const result = await db.query(
          "insert into public.wow_dungeon_guides (id, title, creator, dungeon, pov, uploaded_at) values ($1,$2,$3,$4,$5,$6) on conflict do nothing",
          [id, info.title, info.name, body.dungeon, body.pov, dates.get(id) ?? null],
        );
        return `Line ${line}: ${result.rowCount ? "published" : "already listed"}.`;
      })));
    }
    return Response.json({ results });
  } catch {
    return Response.json({ error: "Import interrupted. Refresh to see published guides before retrying." }, { status: 503 });
  }
}

export async function PATCH(request: Request) {
  if (!await canEdit()) return Response.json({ error: "Admin access required." }, { status: 403 });
  const body = await request.json().catch(() => null);
  if (typeof body?.hidden === "boolean" && typeof body.id === "string" && /^[\w-]{11}$/.test(body.id)) {
    try {
      const db = await dungeonRunsDb();
      await db.query(body.hidden
        ? "insert into public.wow_hidden_videos (id) values ($1) on conflict do nothing"
        : "delete from public.wow_hidden_videos where id = $1", [body.id]);
      return Response.json({ results: [body.hidden ? "Video removed from the hub." : "Video restored."] });
    } catch {
      return Response.json({ error: "Could not update video visibility." }, { status: 503 });
    }
  }
  if (!validTags(body) || typeof body.id !== "string" || !/^[\w-]{11}$/.test(body.id)) {
    return Response.json({ error: "Invalid guide or tags." }, { status: 400 });
  }
  try {
    const db = await dungeonRunsDb();
    const wings = parseWings(body.dungeon, body.wings);
    if (!wings) return Response.json({ error: "Choose wings from the same dungeon group." }, { status: 400 });
    const result = await db.query("update public.wow_dungeon_guides set dungeon = $2, pov = $3, wings = $4 where id = $1",
      [body.id, body.dungeon, body.pov, wings]);
    return result.rowCount ? Response.json({ results: ["Tags saved."] })
      : Response.json({ error: "Guide not found." }, { status: 404 });
  } catch {
    return Response.json({ error: "Could not save tags." }, { status: 503 });
  }
}
