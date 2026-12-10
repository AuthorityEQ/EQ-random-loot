export const videoClasses = ["Druid", "Hunter", "Mage", "Paladin", "Priest", "Rogue", "Shaman", "Warlock", "Warrior"];

export type DungeonGuide = { id: string; title: string; creator: string; dungeon: string; wings?: string[]; raid?: string; pov: string; badges: string[]; spec: string; uploadDate?: string | null };

export function newestVideoFirst(a: Pick<DungeonGuide, "id" | "title" | "uploadDate">, b: Pick<DungeonGuide, "id" | "title" | "uploadDate">) {
  const timestamp = (date?: string | null) => {
    const value = Date.parse(date ?? "");
    return Number.isFinite(value) ? value : -Infinity;
  };
  return timestamp(b.uploadDate) - timestamp(a.uploadDate) || a.title.localeCompare(b.title) || a.id.localeCompare(b.id);
}
export const videoRaids = [
  { key: "barrow-deeps", name: "Barrow Deeps" },
  { key: "hyjal-summit", name: "Hyjal Summit" },
  { key: "onyxias-lair", name: "Onyxia's Lair" },
] as const;
export function validVideoRaid(value: unknown): value is string {
  return typeof value === "string" && (value === "" || videoRaids.some(({ key }) => key === value));
}
export const wingGroups = [
  { key: "dire-maul", name: "Dire Maul", wings: ["dire-maul-east", "dire-maul-west", "dire-maul-north"] },
  { key: "scarlet-monastery", name: "Scarlet Monastery", wings: ["sm-graveyard", "sm-library", "sm-armory", "sm-cathedral"] },
  { key: "blackrock-spire", name: "Blackrock Spire", wings: ["lbrs", "ubrs"] },
];

export function siblingWings(dungeon: string) {
  return wingGroups.find(({ wings }) => wings.includes(dungeon))?.wings.filter((wing) => wing !== dungeon) ?? [];
}

export function parseWings(dungeon: string, input: unknown) {
  if (input === undefined) return [];
  const allowed = siblingWings(dungeon);
  if (!Array.isArray(input) || input.length > allowed.length ||
      !input.every((wing) => typeof wing === "string" && allowed.includes(wing))) return null;
  return [...new Set<string>(input)];
}
export const videoBadges = ["Dungeon Guide", "Gold Farm", "Class Strategy", "Raid Guide", "Profession", "Leveling", "Other"] as const;
export const starterVideoIds = ["35wGzviefLY", "9roIZpVwvMA", "7Gh6kTEVh_s", "i5mudUrqOks"];
export type CommunityTags = Pick<DungeonGuide, "dungeon" | "wings" | "raid" | "pov" | "spec" | "badges">;
export type VideoCandidate = DungeonGuide & { uploaded: string; community_votes?: CommunityTags[]; channel_batch?: string | null };
const youtubeEntities: ReadonlyMap<string, string> = new Map([
  ["amp", "&"], ["apos", "'"], ["quot", '"'], ["lt", "<"], ["gt", ">"], ["nbsp", " "],
]);

export function decodeYoutubeText(text: string) {
  return text.replace(/&(#(?:x[\da-f]+|\d+)|[a-z]+);/gi, (entity, code: string) => {
    if (!code.startsWith("#")) return youtubeEntities.get(code.toLowerCase()) ?? entity;
    const point = /^#x/i.test(code) ? Number.parseInt(code.slice(2), 16) : Number(code.slice(1));
    return point > 0 && point <= 0x10ffff && !(point >= 0xd800 && point <= 0xdfff)
      ? String.fromCodePoint(point) : entity;
  });
}
