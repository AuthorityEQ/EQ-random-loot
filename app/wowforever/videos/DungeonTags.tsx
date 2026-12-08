"use client";

import { useState } from "react";
import { dungeonOptions } from "../../dungeon-runs/route-data";
import { siblingWings } from "@/lib/video-hub";
import styles from "../../dungeon-runs/runs.module.css";

export function DungeonTags({ dungeon = "", wings = [], required = false }: {
  dungeon?: string; wings?: string[]; required?: boolean;
}) {
  const [primary, setPrimary] = useState(dungeon);
  const [extra, setExtra] = useState(wings);
  const siblings = siblingWings(primary);
  return <>
    <label>{required ? "Dungeon (required)" : "Dungeon (optional)"}<select name="dungeon" required={required} value={primary} onChange={(event) => {
      const next = event.target.value;
      setExtra(extra.filter((wing) => siblingWings(next).includes(wing)));
      setPrimary(next);
    }}>
      <option value="">{required ? "Choose a dungeon" : "Not specified"}</option>
      {dungeonOptions.map(({ key, name }) => <option key={key} value={key}>{name}</option>)}
    </select></label>
    {!!siblings.length && <details key={primary} open className={styles.videoWings}>
      <summary>{extra.length ? `Additional wings (${extra.length})` : "Add another wing"}</summary>
      <div className={styles.videoBadges}>{siblings.map((wing) => <label key={wing}>
        <input type="checkbox" name="wings" value={wing} checked={extra.includes(wing)}
          onChange={(event) => setExtra(event.target.checked ? [...extra, wing] : extra.filter((value) => value !== wing))} />
        {dungeonOptions.find(({ key }) => key === wing)?.name ?? wing}
      </label>)}</div>
    </details>}
  </>;
}
