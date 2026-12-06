import { timingSafeEqual } from "node:crypto";
import { dungeonRunsDb } from "@/lib/dungeon-runs";
import { fetchShardPrices, shardMarkets } from "@/lib/shard-prices";

export const maxDuration = 120;

export async function POST(request: Request) {
  const secret = process.env.SHARD_REFRESH_SECRET;
  const received = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret ?? ""}`);
  if (!secret || received.length !== expected.length || !timingSafeEqual(received, expected)) {
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  }
  const db = await dungeonRunsDb();
  const { rows } = await db.query("select market from public.dungeon_shard_snapshots");
  const known = new Set(rows.map((row) => row.market));
  const includeUnscanned = new URL(request.url).searchParams.get("discover") === "1";
  const markets = includeUnscanned ? shardMarkets : shardMarkets.filter((market) => known.has(market));
  const results: Record<string, string> = {};
  for (let i = 0; i < markets.length; i += 5) {
    await Promise.all(markets.slice(i, i + 5).map(async (market) => {
      try {
        const { prices, observedAt } = await fetchShardPrices(market);
        if (!Object.keys(prices).length) { results[market] = "no shard listings"; return; }
        const { rowCount } = await db.query(`
          insert into public.dungeon_shard_snapshots (market, prices, observed_at)
          values ($1, $2, $3) on conflict (market) do update
          set prices = excluded.prices, observed_at = excluded.observed_at
          where dungeon_shard_snapshots.observed_at < excluded.observed_at
        `, [market, JSON.stringify(prices), observedAt]);
        results[market] = rowCount ? "saved" : "unchanged";
      } catch {
        results[market] = "unavailable";
      }
    }));
  }
  return Response.json({ results });
}
