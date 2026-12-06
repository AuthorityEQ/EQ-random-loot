import { dungeonCatalog } from "./dungeon-catalog";
import referenceLoot from "./reference-loot.json";
import wowheadLoot from "./wowhead-loot.json";

const zf = [
 {name:"Antu’sul", loot:[["Vice Grips",9870],["Lifeblood Amulet",11217],["The Hand of Antu’sul",28042],["Sang’thraze the Deflector",28042]]},
 {name:"Theka the Martyr", time:"2:30", loot:[["Theka’s Last Breath",8862],["Sandfury Pauldrons",9901],["Sacrificial Chain Vest",13193]]},
 {name:"Witch Doctor Zum’rah", time:"3:00", loot:[["Jumanza Grips",4898],["Blood Ritual Ring",9607],["Zum’rah’s Vexing Cane",30616]]},
 {name:"Hydromancer Velratha", time:"2:00", loot:[["Deep Ritual Girdle",7697],["Wall of Water",16362],["Zealot Plate",17834]]},
 {name:"Gahz’rilla", time:"2:30", note:"Requires Mallet of Zul’Farrak", loot:[["Gahz’rilla Fang",24493],["Gahz’rilla Scale Armor",14696],["Hydra Leather Legs",11782]]},
 {name:"Nekrum Gutchewer", note:"Staircase event", loot:[["Desert Ziggurat Drape",7286],["Gutcutter Hatchet",18370],["Undying Headdress",10937]]},
 {name:"Shadowpriest Sezz’ziz", note:"Staircase event", loot:[["Bad Mojo Mask",7862],["Jinxed Hoodoo Skin",13104],["Jinxed Hoodoo Kilt",13104],["Diabolic Skiver",32760]]},
 {name:"Chief Ukorz Sandscalp", loot:[["Big Bad Pauldrons",14694],["The Chief’s Enforcer",35053],["Ripsaw",28042],["Embrace of the Lycan",9854],["Jang’thraze the Protector",28042]]},
 {name:"Ruuzlu", note:"Ukorz’s companion", loot:[["Peacekeeper Wand",17537],["Sandfury Guillotine",26962]]},
 // Wowhead Forever items 274646–274648: rare item level 47.
 {name:"Sergeant Bly", note:"Triggered after the staircase event", reference:true, loot:[["Arch of the Covenant",16929,"large"],["Farraki Kris",22656,"large"],["The Desert Rose",9095,"large"]]}
];
const uldaman = [
 {name:"Eric the Swift",loot:[["Helmet",8087,null],["Boots",5803,8500]]},
 {name:"Baelog",loot:[["Sword",16653,null],["Bow",12502,null]]},
 {name:"Olaf",loot:[["Shield",9889,null]]},
 {name:"Revelosh",loot:[["Shoulders",5803,"small"],["Armguards",4630,"small"],["Gloves",3087,"small"],["Boots",8087,"small"]]},
 {name:"Ironaya",loot:[["Bracers",4630,"small"],["Leggings",6174,"small"],["Staff",19293,null],["Axe",19990,null]]},
 {name:"Obsidian Sentinel",loot:[["Wand",6844,"small"],["Chest armor",5993,"small"],["Axe 1",10784,null],["Axe 2",11700,null]]},
 {name:"Ancient Stone Keeper",loot:[["Fist weapon",7391,"large"],["Shoulders",9491,"large"],["Staff",25254,null]]},
 {name:"Galgann Firehammer",loot:[["Shoulders",6803,"large"],["Gun",17009,"large"],["Cloak",6803,"large"],["Hammer",22679,null]]},
 {name:"Grimlok",loot:[["Vest",9071,"large"],["Polearm",28348,null],["Leggings",11339,"large"]]}
];
const maraudon = [
 {name:"Noxxion",loot:[["Heart of Noxxion",12002],["Noxxion’s Shackles",10562],["Noxious Shooter",22504]]},
 {name:"Razorlash",loot:[["Brusslehide Leggings",15003],["Vinerot Sandals",9001],["Phytoskin Spaulders",11282],["Chloromesh Girdle",6001]]},
 {name:"Lord Vyletongue",loot:[["Satyrmane Sash",5608,"large"],["Satyr’s Lash",28042,"large"],["Infernal Trickster Leggings",16825,"large"],["Putridus Wall",17534,"large"]]},
 {name:"Celebras the Cursed",loot:[["Claw of Celebras",31806],["Grovekeeper’s Drape",9541],["Soothsayer’s Headdress",11959]]},
 {name:"Landslide",loot:[["Helm of the Mountain",17666],["Rockgrip Gauntlets",10114],["Cloud Stone",13485],["Fist of Stone",33714]]},
 {name:"Tinkerer Gizlock",loot:[["Megashot Rifle",25285],["Gizlock’s Hypertech Buckler",21577],["Inventor’s Focal Sword",33714]]},
 {name:"Rotgrip",loot:[["Gatorbite Axe",42142],["Albino Crocscale Boots",12676],["Rotgrip Mantle",10114]]},
 {name:"Princess Theradras",drops:2,note:"Two distinct gear drops assumed",loot:[["Blackstone Ring",14295],["Charstone Dirk",35737],["Elemental Rockridge Leggings",25016],["Bracers of the Stone Princess",10721],["Eye of Theradras",10721],["Gemshard Heart",14295],["Princess Theradras' Scepter",44671]]}
];
const modeled = {
 zf:{bosses:zf, material:"large", presets:[["4-boss route",[1,2,3,4],"12:00","2:00"],["All listed bosses",zf.map((_,i)=>i),"","0:00"]], note:"Boss gear only. One listed gear drop per priced boss."},
 uldaman:{bosses:uldaman,material:"large",presets:[["7-boss route",[0,1,2,5,6,7,8],"12:00"],["Back 4",[5,6,7,8],"8:30"],["8-boss route",[0,1,2,3,5,6,7,8],"14:00"],["9-boss test route",uldaman.map((_,i)=>i),"16:00"]],note:"Uses your nine logged bosses and recorded loot. Archaedas is outside that sample. Eric’s boots keep your fixed 85s DE estimate without assigning them a shard type."},
 maraudon:{bosses:maraudon,material:"brilliant",presets:[["All 8 bosses",maraudon.map((_,i)=>i),""],["Inner 4",[4,5,6,7],""]],note:"Includes listed blue boss gear. Quest loot, shared drops and rare extras are excluded. Some drops use Classic loot records carried forward. Princess Theradras is modeled as dropping two distinct items from her listed gear.",source:"https://guide.wow4ever.se/en/instances/maraudon"}
};

type Boss = { name: string; loot: (string | number | null)[][]; drops?: number; disenchantUnverified?: boolean; reference?: boolean };
const importedLoot: Record<string, Record<string, Boss["loot"]>> = referenceLoot;
const journalLoot: Record<string, Record<string, Boss["loot"]>> = wowheadLoot;
const additionalLoot: Record<string, Record<string, Omit<Boss, "name">>> = {
  "dire-maul-north": {
    // Vendor only: do not price uncommon disenchant outcomes for this pool.
    "Guard Fengus": { loot: [["Robe of Combustion",16580,0],["Modest Armguards",12435,0],["Gallant's Wristguards",14591,0],["Hyena Hide Belt",10445,0],["Jagged Bone Fist",41451,0],["Ogre Pocket Knife",41451,0],["Gordok Nose Ring",16580,0],["Unsophisticated Hand Cannon",31088,0]] },
  },
  // Wowhead Forever Scarlet Monastery Library guide and linked item sell prices.
  "sm-library": {
    "Houndmaster Loksey": {
      loot: [
        ["Dog Training Gloves", 2406, "glowing"],
        ["Loksey's Training Stick", 11937, "glowing"],
        ["Houndmaster Boomerang", 6870, "glowing"],
      ],
    },
    "Arcanist Doan": {
      loot: [
        ["Mantle of Doan", 3063, "glowing"],
        ["Robe of Doan", 4084, "glowing"],
        ["Illusionary Rod", 15316, "glowing"],
        ["Hypnotic Blade", 12252, "glowing"],
        ["Spellsever Crossbow", 9350, "glowing"],
      ],
    },
  },
  // Wowhead Forever Stockade item tooltips. Bruegal is a rare spawn.
  stockade: {
    "Targorr the Dread": {
      loot: [["Blackrock Harness", 1900, "glimmering"], ["Executioner Mantle", 1424, "glimmering"], ["Dark Horde Band", 1525, "glimmering"]],
    },
    "Kam Deepfury": {
      loot: [["Demolition Girdle", 1284, "glimmering"], ["Bridgebreaker Bindings", 1022, "glimmering"], ["Kam's Walking Stick", 6125, "glimmering"]],
    },
    Hamhock: {
      loot: [["Ogre Grips", 1537, "glimmering"], ["Hamhock's Cleaver", 5644, "glimmering"], ["Repurposed Rack", 3292, "glimmering"]],
    },
    "Dextren Ward": {
      loot: [["Nightskulker Ring", 1806, "glimmering"], ["Boneslicer", 5625, "glimmering"], ["Graverobber's Shovel", 5584, "glimmering"]],
    },
    "Bazil Thredd": {
      loot: [["Defias Jailbreakers", 1536, "smallGlowing"], ["Red Wool Cloak", 1836, "smallGlowing"], ["Debt Collector", 6164, "smallGlowing"], ["Concealed Hand Crossbow", 4656, "smallGlowing"]],
    },
  },
  // Wowhead Forever Ragefire Chasm guide and linked item sell prices.
  ragefire: {
    Oggleflint: {
      reference: true,
      loot: [["Barbaric Crossbow", 920, "smallGlimmering"], ["Bone Knuckles", 1352, "smallGlimmering"], ["Trogg Scepter", 1342, "smallGlimmering"]],
    },
    "Taragaman the Hungerer": {
      reference: true,
      loot: [["Crystalline Cuffs", 258, "smallGlimmering"], ["Subterranean Cape", 387, "smallGlimmering"], ["Cursed Felblade", 1291, "smallGlimmering"]],
    },
    "Jergosh the Invoker": {
      reference: true,
      loot: [["Cavedweller Bracers", 387, "smallGlimmering"], ["Robe of Evocation", 516, "smallGlimmering"], ["Chanting Blade", 1291, "smallGlimmering"]],
    },
    Bazzalan: {
      reference: true,
      loot: [["Searing Dagger", 1246, "smallGlimmering"], ["Satyrskin Cloak", 376, "smallGlimmering"], ["Chasm Walkers", 475, "smallGlimmering"]],
    },
  },
  // WoW Forever Wowhead Hall of Thanes loot guide and linked item tooltips.
  "hall-of-thanes": {
    "Faldrim Anvilmar": {
      reference: true,
      loot: [["Spiritwraith Drape", 474, "smallGlimmering"], ["Ephemeral Choker", 515, "smallGlimmering"], ["Aetherwisp Bracers", 262, "smallGlimmering"]],
    },
    Magmatus: {
      reference: true,
      loot: [["Kindlegem Girdle", 390, "smallGlimmering"], ["Flamefist Grips", 338, "smallGlimmering"], ["Fang of Magmatus", 1308, "smallGlimmering"]],
    },
    Plunder: {
      reference: true,
      loot: [["Golemheart Stave", 1617, "smallGlimmering"], ["Golemguard Chest", 793, "smallGlimmering"], ["Treads of the Protector Golem", 586, "smallGlimmering"]],
    },
    "Durgen Dirgehammer": {
      reference: true,
      loot: [["Durgen's Crescent Axe", 1236, "smallGlimmering"], ["Direhammer Leggings", 627, "smallGlimmering"], ["Robes of the Disgraced Thane", 503, "smallGlimmering"]],
    },
  },
  stratholme: {
    // Wowhead Forever items 276403, 276404, and 276419.
    "Crimson Hammersmith": {
      reference: true,
      loot: [["Scarlet Bonebreaker", 59385, "largeBrilliant"], ["Masterwork Crimson Hammer", 47692, "largeBrilliant"], ["Lightcrest Hammer", 51751, "largeBrilliant"]],
    },
  },
  ubrs: {
    "Warchief Rend Blackhand": { loot: [], drops: 2 },
    "The Beast": { loot: [], drops: 2 },
  },
  "blackrock-depths": {
    // Wowhead Forever items 12791, 12793, and 276877; rare item level 55.
    "Plugger Spazzring": {
      reference: true,
      loot: [["Barman Shanker", 37881, "brilliant"], ["Mixologist's Tunic", 18940, "brilliant"], ["Brewmancer Nightcap", 10936, "brilliant"]],
    },
    // Wowhead Forever item prices. Shard yields use the historical rare gear reference.
    "High Interrogator Gerstahn": {
      loot: [
        ["Greaves of Withering Despair", 15239, "brilliant"],
        ["Blackveil Cape", 10114, "brilliant"],
        ["Enthralled Sphere", 13485, "brilliant"],
        ["Kentic Amice", 9541, "brilliant"],
      ],
    },
    "Houndmaster Grebmar": {
      loot: [
        ["Spritecaster Cape", 9541, "brilliant"],
        ["Houndmaster's Rifle", 25285, "brilliant"],
        ["Houndmaster's Bow", 25285, "brilliant"],
        ["Fleetfoot Greaves", 15239, "brilliant"],
      ],
    },
    // Wowhead Forever BRD guide and item pages 11747–11750. The formula is outside the gear roll.
    "Pyromancer Loregrain": {
      loot: [
        ["Kindling Stave", 42142, "brilliant"],
        ["Searingscale Leggings", 20228, "brilliant"],
        ["Pyric Caduceus", 25285, "brilliant"],
        ["Flamestrider Robes", 16857, "brilliant"],
      ],
    },
  },
};
export const dungeons: Record<string, { name: string; levels: string; bosses: Boss[]; material?: string }> =
  Object.fromEntries(dungeonCatalog.map(([key, name, levels, encounterNames]) => {
    const model = modeled[key as keyof typeof modeled];
    return [key, {
      name, levels, material: model?.material,
      bosses: [...(model?.bosses ?? []), ...encounterNames.map((name) => {
        const curated = additionalLoot[key]?.[name];
        const imported = importedLoot[key]?.[name];
        const journal = journalLoot[key]?.[name];
        const loot = curated?.loot.length ? curated.loot : journal ?? imported ?? [];
        return {
          ...curated,
          name,
          loot,
          disenchantUnverified: curated?.disenchantUnverified ?? loot.some((item) => item[2] === null),
          reference: curated?.reference || (!curated?.loot.length && Boolean(journal || imported)),
        };
      })],
    }];
  }));
const wings = [
  ["sm-graveyard", "sm-library", "sm-armory", "sm-cathedral"],
  ["dire-maul-east", "dire-maul-west", "dire-maul-north"],
];

export const dungeonOptions = Object.entries(dungeons)
  .map(([key, { name, levels }]) => {
    const [min, max] = levels.split("–").map(Number);
    return { key, name, min, max };
  })
  .sort((a, b) => a.min - b.min || a.max - b.max || a.name.localeCompare(b.name))
  .flatMap<{ key: string; name: string }>((option) => {
    const group = wings.find((keys) => keys.includes(option.key));
    if (!group) return [option];
    if (group[0] !== option.key) return [];
    return group.map((key) => ({ key, name: dungeons[key].name }));
  });

const materials = {small:["Small Radiant Shard","0.8894"],large:["Large Radiant Shard","2.2897"],brilliant:["Small Brilliant Shard",""]};
