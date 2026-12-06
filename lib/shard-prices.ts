export const validShardMarket = /^forever\.(normal|pvp|rp|rppvp)\.(alliance|horde)\.(us|eu|cn|kr|tw)$/;

export const shardMarkets = ["us", "eu", "cn", "kr", "tw"].flatMap((region) =>
  ["normal", "pvp", "rp", "rppvp"].flatMap((ruleset) =>
    ["alliance", "horde"].map((faction) => `forever.${ruleset}.${faction}.${region}`)));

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

async function loadPriceTable(market: string, cached: boolean) {
  const url = `https://api.ahledger.com/v1/pricetable/${market}`;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(url, {
        ...(cached ? { next: { revalidate: 1800 } } : { cache: "no-store" as const }),
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) {
        await response.body?.cancel();
        if (response.status < 500) return null;
        throw new Error("Price table unavailable");
      }
      return await response.text();
    } catch (error) {
      if (attempt === 1) throw error;
    }
  }
  return null;
}

export async function fetchShardPrices(market: string, cached = false) {
  const table = await loadPriceTable(market, cached);
  if (!table) throw new Error("Price table unavailable");
  const [header, ...rows] = table.trim().split(/\r?\n/);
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
  return {
    prices: Object.fromEntries(Object.entries(shardIds).flatMap(([key, id]) =>
      lowestBuyouts.has(id) ? [[key, lowestBuyouts.get(id)]] : [])),
    observedAt: new Date(time * 1000).toISOString(),
  };
}
