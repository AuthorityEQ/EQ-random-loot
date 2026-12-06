import { DatabaseSync } from "node:sqlite";
import { dungeonCatalog } from "../app/dungeon-runs/dungeon-catalog.ts";

const db = new DatabaseSync(process.argv[2], { readOnly: true });
const lookup = db.prepare(`
  select distinct i.id, i.name, i.item_level, i.sell_price_copper, s.chance
  from item_sources s join items i on i.id = s.item_id
  where s.name = ? collate nocase and s.kind = 'drop'
    and i.item_class in ('Armor', 'Weapon') and i.quality = 3
    and i.bonding = 'Binds when picked up' and i.sell_price_copper > 0
    and i.item_level between 16 and 65 and s.chance >= 10
  order by i.id
`);

// Historical rare equipment shard brackets use item level, not required level.
function shard(level) {
  if (level < 20) return null;
  if (level < 26) return "smallGlimmering";
  if (level < 31) return "glimmering";
  if (level < 36) return "smallGlowing";
  if (level < 41) return "glowing";
  if (level < 46) return "small";
  if (level < 51) return "large";
  return level < 56 ? "brilliant" : "largeBrilliant";
}

const output = {};
for (const [key, , , bosses] of dungeonCatalog) {
  if (["zf", "maraudon", "uldaman"].includes(key)) continue;
  const entries = {};
  for (const name of bosses) {
    const rows = [...new Map(lookup.all(name).map((row) => [row.id, row])).values()];
    const minimumRolls = key === "ubrs" && ["Warchief Rend Blackhand", "The Beast"].includes(name) ? 2 : 1;
    if (rows.length < minimumRolls || rows.reduce((sum, row) => sum + row.chance, 0) < 85 * minimumRolls) continue;
    entries[name] = rows.map((row) => [row.name, row.sell_price_copper, shard(row.item_level)]);
  }
  if (Object.keys(entries).length) output[key] = entries;
}
console.log(JSON.stringify(output));
