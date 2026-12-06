import { readFile } from "node:fs/promises";
import { dungeonCatalog } from "../app/dungeon-runs/dungeon-catalog.ts";

const zones = Object.fromEntries(`ALCAZ:alcaz BLACKMAW:blackmaw DROWNED:drowned-city KROLDOK:kroldok SHAPERS:shapers-terrace BFD:blackfathom BRD:blackrock-depths DM_E:dire-maul-east DM_N:dire-maul-north DM_W:dire-maul-west DALARAN:dalaran EXCAVATION:wetlands GNOMER:gnomeregan THANES:hall-of-thanes LBRS:lbrs MARA:maraudon RFC:ragefire RFD:razorfen-downs RFK:razorfen-kraul LORDAERON:ruins-of-lordaeron SM_ARM:sm-armory SM_CATH:sm-cathedral SM_GY:sm-graveyard SM_LIB:sm-library SCHOLO:scholomance SFK:shadowfang STRAT_LIVE:stratholme STRAT_UD:stratholme ST:sunken-temple DM:deadmines STOCKS:stockade ULDA:uldaman UBRS:ubrs WC:wailing-caverns ZF:zf`.split(" ").map((pair) => pair.split(":")));
const normalize = (name) => name.toLowerCase().replace(/[^a-z0-9]/g, "");
const catalog = new Map(dungeonCatalog.map(([key, , , bosses]) => [key, bosses]));
const encounterAliases = {
  scholomance: { "Ras Frostwhisper": "Ras Frostwhisperer", "Kirtonos the Herald": "Kirtonos" },
  "drowned-city": { "Deathless Marrow": "Deathless Guardians" },
  dalaran: { "Arcanic Enigma": "Mana Elemental" },
  "ruins-of-lordaeron": { "The Baron": "The Butcher" },
  "shapers-terrace": { "Izha'Rel and Tor'Rel": "Ravasaur Hunters" },
  "blackrock-depths": { "Chest of The Seven": "The Seven" },
};
const entries = [];
let zone;
for (const line of (await readFile(process.argv[2], "utf8")).split(/\r?\n/)) {
  const header = line.match(/^    (\w+) = \{/);
  if (header) zone = zones[header[1]];
  const boss = line.match(/^\s*\{ name = "([^"]+)"/)?.[1];
  const loot = line.split("loot = {")[1];
  if (!zone || !boss || !loot || /\b(?:kind|optional)\s*=/.test(line.split("loot =")[0])) continue;
  const catalogName = zone === "kroldok"
    ? ({ "War Handler Ashka": "Handler Ashka", "Overlord Mugg": "Overseer Mugg" }[boss] ?? boss)
    : boss === "Gelihast" ? "Geilhast" : boss.startsWith("Ring of Law: ") ? "Ring of Law" : encounterAliases[zone]?.[boss] ?? boss;
  const name = catalog.get(zone)?.find((entry) => normalize(entry) === normalize(catalogName));
  if (!name) continue;
  const ids = [...loot.matchAll(/\{\s*(\d+)(?:,\s*([\d.]+))?([^{}]*)\}/g)]
    .filter(([, , chance, tags]) => !/\w+\s*=/.test(tags) && (!chance || Number(chance) >= (
      /^(Hazzas|Morphaz|Guard Mol'dar|Guard Fengus|Guard Slip'kik|Instructor Malicia|Doctor Theolen Krastinov|Lorekeeper Polkelt|The Ravenian|Lord Alexei Barov|Lady Illucia Barov)$/.test(name) ? 4 : 10)))
    .map(([, id]) => id);
  if (ids.length) entries.push({ zone, name, ids: [...new Set(ids)] });
}

function shard(level) {
  return level < 20 ? null : level < 26 ? "smallGlimmering" : level < 31 ? "glimmering" :
    level < 36 ? "smallGlowing" : level < 41 ? "glowing" : level < 46 ? "small" :
    level < 51 ? "large" : level < 56 ? "brilliant" : "largeBrilliant";
}

const ids = [...new Set(entries.flatMap((entry) => entry.ids))];
const items = new Map();
let index = 0;
await Promise.all(Array.from({ length: 10 }, async () => {
  while (index < ids.length) {
    const id = ids[index++];
    try {
      const response = await fetch(`https://nether.wowhead.com/forever/tooltip/item/${id}`, { signal: AbortSignal.timeout(5000) });
      if (!response.ok) continue;
      const { name, quality, tooltip } = await response.json();
      if (typeof tooltip !== "string" || typeof name !== "string") continue;
      if (quality !== 3 || /^(plans|pattern|formula|recipe|schematic|design|blueprint|manual):/i.test(name) ||
          !tooltip.includes("Binds when picked up") || !/<!--scstart[24]:/.test(tooltip)) {
        items.set(id, null);
        continue;
      }
      const price = tooltip.match(/class="whtt-sellprice"[^>]*>(.*?)<\/div>/)?.[1];
      const level = Number(tooltip.match(/<!--ilvl-->(\d+)/)?.[1]);
      if (!price || !level) continue;
      const copper = ["gold", "silver", "copper"].reduce((total, coin, i) =>
        total + Number(price.match(new RegExp(`money${coin}">(\\d+)`))?.[1] ?? 0) * [10000, 100, 1][i], 0);
      if (copper > 0) items.set(id, [name, copper, shard(level)]);
    } catch {
      // Missing tooltips leave the pool unavailable.
    }
  }
}));
const output = {};
for (const { zone, name, ids } of entries) {
  if (ids.some((id) => !items.has(id))) continue;
  const loot = ids.map((id) => items.get(id)).filter(Boolean);
  const rolls = zone === "ubrs" && ["Warchief Rend Blackhand", "The Beast"].includes(name) ? 2 : 1;
  if (loot.length >= rolls) {
    const bosses = (output[zone] ??= {});
    bosses[name] = [...new Map([...(bosses[name] ?? []), ...loot].map((item) => [item[0], item])).values()];
  }
}
console.log(JSON.stringify(output));
