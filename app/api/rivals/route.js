import { createHash } from "node:crypto";
import { siteDbPool } from "@/lib/dungeon-runs";
import { newRoom, newCode, validCode, view, change, RoomError } from "@/lib/rivals/rooms";

export const runtime = "nodejs";
const ttl = "24 hours";
const local = process.env.NODE_ENV === "development" && process.env.RIVALS_LOCAL_MEMORY === "1";
const memory = new Map();
let schema;

async function database() {
  const pool = siteDbPool();
  schema ??= pool.query(`
    CREATE TABLE IF NOT EXISTS public.wildpack_rooms (
      code text PRIMARY KEY, state jsonb NOT NULL, version integer NOT NULL DEFAULT 1,
      creator text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
    ALTER TABLE public.wildpack_rooms ENABLE ROW LEVEL SECURITY;
    CREATE INDEX IF NOT EXISTS wildpack_expiry ON public.wildpack_rooms(updated_at);
    CREATE INDEX IF NOT EXISTS wildpack_creator ON public.wildpack_rooms(creator, created_at)
  `).catch(e => {schema = undefined; throw e});
  await schema;
  return pool;
}
const hash = value => createHash("sha256").update(value).digest("hex");
function reply(data, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
}
function result(code, state, key, version, body) {
  if (body.op === "sync" && version === body.version && state.seats.includes(key))
    return { code, version, unchanged: true };
  return { code, version, ...view(state, key) };
}
async function handle(body, key, creator) {
  const create = body.op === "create", code = create ? newCode() : body.code;
  if (!validCode(code)) throw new RoomError("Enter the eight characters of the room code.", 400);
  const missing = () => new RoomError("Room not found or expired. Check the code and try again.", 404);
  if (local) {
    if (create) memory.set(code, { state: newRoom(key), version: 1 });
    const row = memory.get(code);
    if (!row) throw missing();
    if (!create && change(row.state, key, body)) row.version++;
    return result(code, row.state, key, row.version, body);
  }
  const db = await database();
  if (create) {
    const state = newRoom(key);
    await db.query("DELETE FROM public.wildpack_rooms WHERE updated_at < now() - $1::interval", [ttl]);
    const inserted = await db.query(`INSERT INTO public.wildpack_rooms(code,state,creator)
      SELECT $1,$2::jsonb,$3 WHERE
      (SELECT count(*) FROM public.wildpack_rooms WHERE creator=$3 AND created_at > now()-interval '1 hour') < 30
      ON CONFLICT DO NOTHING`, [code, state, creator]);
    if (!inserted.rowCount) throw new RoomError("Room creation limit reached. Try again later.", 429);
    return result(code, state, key, 1, body);
  }
  const where = "FROM public.wildpack_rooms WHERE code=$1 AND updated_at > now()-$2::interval";
  if (body.op === "sync") {
    // Avoid reading the growing battle log on most polls.
    const res = await db.query(`SELECT version, CASE WHEN version=$3 THEN NULL ELSE state END AS state
      ${where} AND state->'seats' ? $4`, [code, ttl, Number.isSafeInteger(body.version) ? body.version : -1, key]);
    const row = res.rows[0];
    if (!row) throw missing();
    if (!row.state) return { code, version: row.version, unchanged: true };
    return result(code, row.state, key, row.version, body);
  }
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const res = await client.query(`SELECT version,state ${where} FOR UPDATE`, [code, ttl]);
    if (!res.rowCount) throw missing();
    const row = res.rows[0];
    if (change(row.state, key, body)) {
      await client.query("UPDATE public.wildpack_rooms SET state=$2, version=version+1, updated_at=now() WHERE code=$1", [code, row.state]);
      row.version++;
    }
    const response = result(code, row.state, key, row.version, body);
    await client.query("COMMIT");
    return response;
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally { client.release(); }
}

export async function POST(request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (origin && new URL(request.url).origin !== origin && origin !== "https://" + host &&
      !(process.env.NODE_ENV === "development" && origin === "http://" + host))
    return reply({ error: "Open the game on this site." }, 403);
  if (!request.headers.get("content-type")?.startsWith("application/json") ||
      Number(request.headers.get("content-length")) > 1024) return reply({error:"Invalid request."}, 400);
  const token = request.headers.get("authorization") || "";
  if (!/^Bearer [a-f0-9]{64}$/.test(token)) return reply({error:"Missing seat key."}, 401);
  const body = await request.json().catch(() => null);
  if (!["create","join","sync","species","pick","roll","next"].includes(body?.op))
    return reply({ error: "Unknown action." }, 400);
  if (body.draft !== 15)
    return reply({ error: "Rivals has been updated. Refresh the page to keep playing." }, 409);
  try {
    const ip = request.headers.get("x-vercel-forwarded-for") || request.headers.get("x-forwarded-for") || "local";
    return reply(await handle(body, hash(token), hash("rivals:" + ip.split(",")[0])));
  } catch (e) {
    if (e instanceof RoomError) return reply({error:e.message}, e.status);
    console.error("Rivals room error", e.code || e.name);
    const reason = !process.env.DATABASE_URL ? "configuration" :
      /^[A-Z0-9]{5}$/.test(e.code || "") ? e.code :
      ["ECONNREFUSED", "ETIMEDOUT", "ENOTFOUND"].includes(e.code) ? "connection" : "service";
    return reply({ error:"The room server is unavailable. Please retry.", reason }, 503);
  }
}
