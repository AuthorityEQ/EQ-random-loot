import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { dungeonRunsDb } from "./dungeon-runs";

export async function guestEnabled(kind: "runs" | "reports") {
  if (!process.env.NEXTAUTH_SECRET) return false;
  try {
    const db = await dungeonRunsDb();
    const { rows } = await db.query("select enabled from public.dungeon_guest_settings where kind = $1", [kind]);
    return rows[0]?.enabled === true;
  } catch {
    return false;
  }
}

export async function guestIdentity(request: Request, kind: "runs" | "reports") {
  if (!(await guestEnabled(kind))) return null;
  const ip = (process.env.VERCEL === "1" ? request.headers.get("x-vercel-forwarded-for") : "127.0.0.1")?.trim();
  if (!ip || !isIP(ip)) return null;
  return "guest:" + createHmac("sha256", process.env.NEXTAUTH_SECRET!).update(kind + ":" + ip.toLowerCase()).digest("hex");
}
