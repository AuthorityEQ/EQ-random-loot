const shardIds = {
  smallGlimmering: 10978,
  glimmering: 11084,
  smallGlowing: 11138,
  glowing: 11139,
  small: 11177,
  large: 11178,
  brilliant: 14343,
  largeBrilliant: 14344,
};

export async function GET(request: Request) {
  const market = new URL(request.url).searchParams.get("market") ?? "";
  if (!/^forever\.(normal|pvp|rp|rppvp)\.(alliance|horde)\.(us|eu|cn|kr|tw)$/.test(market)) {
    return Response.json({ error: "Choose a valid auction house market." }, { status: 400 });
  }
  try {
    const response = await fetch(`https://api.ahledger.com/v1/pricetable/${market}`, {
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error("Price table unavailable");
    const [header, ...rows] = (await response.text()).trim().split(/\r?\n/);
    const [format, sourceMarket, timestamp] = header.split("|");
    const time = Number(timestamp);
    if (format !== "AHL1" || sourceMarket !== market.replaceAll(".", "/") ||
        !Number.isSafeInteger(time) || time <= 0 || time > Date.now() / 1000 + 300) {
      throw new Error("Invalid price table");
    }
    const lowestBuyouts = new Map<number, number>();
    for (const row of rows) {
      const [id, , minBuyout] = row.split(":");
      if (/^\d+$/.test(minBuyout ?? "") && Number.isSafeInteger(Number(minBuyout)) && Number(minBuyout) > 0) {
        lowestBuyouts.set(Number(id), Number(minBuyout));
      }
    }
    return Response.json({
      prices: Object.fromEntries(Object.entries(shardIds).flatMap(([key, id]) =>
        lowestBuyouts.has(id) ? [[key, lowestBuyouts.get(id)]] : [])),
      observedAt: new Date(time * 1000).toISOString(),
    }, { headers: { "Cache-Control": "public, max-age=60, s-maxage=1800" } });
  } catch {
    return Response.json({ error: "Auction prices are temporarily unavailable. You can enter shard prices manually." }, { status: 503 });
  }
}
