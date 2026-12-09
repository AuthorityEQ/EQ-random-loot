import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { dungeonRunsDb, isDungeonRunAdmin } from "@/lib/dungeon-runs";
import { youtubeUploadDates } from "@/lib/youtube-upload-dates";

export async function POST(request: Request) {
  if (!isDungeonRunAdmin((await getServerSession(authOptions))?.user?.discordUserId)) {
    return Response.json({ error: "Admin access required." }, { status: 403 });
  }
  const body = await request.json().catch(() => null);
  const after = body?.after ?? "";
  if (typeof after !== "string" || (after && !/^[\w-]{11}$/.test(after))) {
    return Response.json({ error: "Invalid batch cursor." }, { status: 400 });
  }
  try {
    const db = await dungeonRunsDb();
    const { rows } = await db.query<{ id: string }>(`
      select g.id from public.wow_dungeon_guides g
      left join public.wow_video_candidates c on c.id = g.id
      where g.uploaded_at is null and g.id > $1
        and coalesce(c.uploaded, '') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T'
      order by g.id limit 51
    `, [after]);
    const ids = rows.slice(0, 50).map(({ id }) => id);
    const dates = await youtubeUploadDates(ids);
    const result = await db.query(`
      update public.wow_dungeon_guides g set uploaded_at = batch.uploaded_at
      from jsonb_to_recordset($1::jsonb) as batch(id text, uploaded_at timestamptz)
      where g.id = batch.id and g.uploaded_at is null
    `, [JSON.stringify([...dates].map(([id, uploaded_at]) => ({ id, uploaded_at })))]);
    return Response.json({ checked: ids.length, updated: result.rowCount ?? 0,
      unavailable: ids.length - dates.size, next: rows.length > 50 ? ids[49] : null });
  } catch (error) {
    return Response.json({ error: error instanceof Error && error.message.startsWith("YouTube")
      ? error.message : "Could not backfill upload dates." }, { status: 503 });
  }
}
