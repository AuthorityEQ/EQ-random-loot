export const videoClasses = ["Druid", "Hunter", "Mage", "Paladin", "Priest", "Rogue", "Shaman", "Warlock", "Warrior"];

export type DungeonGuide = { id: string; title: string; creator: string; dungeon: string; pov: string; badges: string[]; spec: string };
export const videoBadges = ["Dungeon Guide", "Gold Farm", "Class Strategy", "Raid Guide", "Profession", "Leveling", "Other"] as const;
export const starterVideoIds = ["35wGzviefLY", "9roIZpVwvMA", "7Gh6kTEVh_s", "i5mudUrqOks"];
export type VideoCandidate = DungeonGuide & { spec: string; badges: string[]; uploaded: string };
