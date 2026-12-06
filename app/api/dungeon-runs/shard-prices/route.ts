import { dungeonRunsDb } from "@/lib/dungeon-runs";
import { fetchShardPrices, validShardMarket } from "@/lib/shard-prices";

export async function GET(request: Request) {
  const market = new URL(request.url).searchParams.get("market") ?? "";
  if (!validShardMarket.test(market)) {
    return Response.json({ error: "Choose a valid auction house market." }, { status: 400 });
  }
  try {
    if (process.env.SHARD_SNAPSHOTS_ONLY === "1") {
      const db = await dungeonRunsDb();
      const { rows } = await db.query(
        'select prices, observed_at as "observedAt" from public.dungeon_shard_snapshots where market = $1',
        [market],
      );
      return Response.json(rows[0] ?? {
        error: "No saved prices for this market yet. You can enter shard prices manually.",
      }, { status: rows.length ? 200 : 404 });
    }
    return Response.json(await fetchShardPrices(market, true), {
      headers: { "Cache-Control": "public, max-age=60, s-maxage=1800" },
    });
  } catch {
    return Response.json({ error: "Auction prices are temporarily unavailable. You can enter shard prices manually." }, { status: 503 });
  }
}
