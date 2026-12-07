export const videoClasses = ["Druid", "Hunter", "Mage", "Paladin", "Priest", "Rogue", "Shaman", "Warlock", "Warrior"];

export type DungeonGuide = { id: string; title: string; creator: string; dungeon: string; pov: string; badges: string[]; spec: string };
export const videoBadges = ["Dungeon Guide", "Gold Farm", "Class Strategy", "Raid Guide", "Profession", "Leveling", "Other"] as const;
export const starterVideoIds = ["35wGzviefLY", "9roIZpVwvMA", "7Gh6kTEVh_s", "i5mudUrqOks"];
export type VideoCandidate = DungeonGuide & { spec: string; badges: string[]; uploaded: string };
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
