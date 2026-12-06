import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { dungeonRunsDb, isDungeonRunAdmin } from "@/lib/dungeon-runs";

export async function PATCH(request: Request) {
  if (!isDungeonRunAdmin((await getServerSession(authOptions))?.user?.discordUserId)) {
    return Response.json({ error: "Admin access required." }, { status: 403 });
  }
  const body = await request.json().catch(() => null);
  if ((body?.kind !== "runs" && body?.kind !== "reports") || typeof body.enabled !== "boolean") {
    return Response.json({ error: "Invalid guest setting." }, { status: 400 });
  }
  if (body.enabled && !process.env.NEXTAUTH_SECRET) {
    return Response.json({ error: "Guest access is not configured." }, { status: 503 });
  }
  try {
    const db = await dungeonRunsDb();
    await db.query(
      "insert into public.dungeon_guest_settings (kind, enabled) values ($1, $2) on conflict (kind) do update set enabled = excluded.enabled",
      [body.kind, body.enabled],
    );
    return Response.json({ enabled: body.enabled });
  } catch {
    return Response.json({ error: "Could not save guest settings." }, { status: 503 });
  }
}
