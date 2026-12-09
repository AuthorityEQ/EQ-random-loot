import { dungeons } from "@/app/dungeon-runs/route-data";
import { parseWings, validVideoRaid, videoBadges, videoClasses } from "@/lib/video-hub";

export function parseVideoTags(body: Record<string, unknown>) {
  const { dungeon, pov, spec, badges } = body;
  if (typeof dungeon !== "string" || (dungeon && !Object.hasOwn(dungeons, dungeon)) ||
    typeof pov !== "string" || (pov && !videoClasses.includes(pov)) ||
    typeof spec !== "string" || spec.length > 30 || (spec && !pov) ||
    !Array.isArray(badges) || !badges.every((badge) => videoBadges.some((valid) => valid === badge))) return null;
  const wings = parseWings(dungeon, body.wings);
  const raid = body.raid ?? "";
  if (!validVideoRaid(raid) || (raid && !badges.includes("Raid Guide"))) return null;
  return wings && { raid, dungeon, wings, pov, spec: spec.trim(), badges: [...new Set(badges)] };
}
