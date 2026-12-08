"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { specializations } from "@/lib/wow-specializations";
import { Fragment, useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import styles from "./runs.module.css";
import { dungeonOptions, dungeons } from "./route-data";
import RunReports from "./RunReports";

type Run = { id: string; dungeon: string; video_id: string; start_seconds: number; end_seconds: number; bosses: string[]; class_name: string; spec: string; youtube_channel: string | null; youtube_channel_url?: string | null; notes?: string; review_note?: string; submitted_at?: string };
const dungeonName = (key: string) => dungeons[key]?.name ?? key;
const materials: Record<string, string> = {
  small: "Small Radiant Shard", large: "Large Radiant Shard", brilliant: "Small Brilliant Shard",
  glimmering: "Large Glimmering Shard", glowing: "Large Glowing Shard",
  smallGlimmering: "Small Glimmering Shard", smallGlowing: "Small Glowing Shard",
  largeBrilliant: "Large Brilliant Shard",
};
const coins = [["Gold", "g", 10000], ["Silver", "s", 100], ["Copper", "c", 1]] as const;
const rankingEstimates = ["Worst case", "Estimated average", "Best case"] as const;
const coinParts = (value: number) => [Math.floor(value / 10000), Math.floor(value / 100) % 100, value % 100];
const money = (value: number) => coinParts(Math.round(value)).map((part, index) => `${part}${coins[index][1]}`).join(" ");
const clockTime = (value: number) => `${Math.floor(value / 60)}:${String(value % 60).padStart(2, "0")}`;
const marketGroups = [
  ["Region", [["us", "US"], ["eu", "Europe"], ["cn", "China"], ["kr", "Korea"], ["tw", "Taiwan"]]],
  ["Ruleset", [["normal", "Normal"], ["pvp", "PvP"], ["rp", "RP"], ["rppvp", "RP PvP"]]],
  ["Faction", [["alliance", "Alliance"], ["horde", "Horde"]]],
] as const;
const classColors: Record<string, string> = { Druid: "#ff9b55", Hunter: "#aad77c", Warlock: "#c7a6ff", Mage: "#80dafa", Paladin: "#ffaad4", Priest: "#fff", Rogue: "#fff275", Shaman: "#81adff", Warrior: "#dfae8c" };
function readTime(value: FormDataEntryValue | null) {
  const raw = String(value ?? "").trim();
  if (!/^\d+(?::[0-5]\d){0,2}$/.test(raw)) return NaN;
  return raw.split(":").reduce((total, part) => total * 60 + Number(part), 0);
}
const previewRuns: Run[] = [[0], [6], [1, 2], [0, 3], [1, 2, 3], [1, 2, 3, 4]].flatMap((picks, routeIndex) =>
  [["Druid", "Feral"], ["Warlock", "Affliction"], ["Hunter", "Beast Mastery"]].map(([className, spec], index) => ({
    id: `sample-${routeIndex}-${index}`, dungeon: "zf", bosses: picks.map((pick) => dungeons.zf.bosses[pick].name),
    class_name: className, spec, video_id: "", start_seconds: 0, end_seconds: 135 + routeIndex * 110 + index * 37,
    youtube_channel: `Example ${className} Channel`,
  })),
);

function timestamp(seconds: number) {
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map((value) => String(value).padStart(2, "0")).join(":");
}

const creatorHref = (channel: string) => "/wowforever/runs?" + new URLSearchParams({ creator: channel });

export default function DungeonRuns({ signedIn, admin, creator = "", guestRuns = false, guestReports = false, inbox = false }: {
  inbox?: boolean;
  signedIn: boolean; admin: boolean; creator?: string; guestRuns?: boolean; guestReports?: boolean;
}) {
  const [review, setReview] = useState(admin && inbox);
  const router = useRouter();
  const [showReports, setShowReports] = useState(false);
  const [guestSettings, setGuestSettings] = useState({ runs: guestRuns, reports: guestReports });
  const [guestSaving, setGuestSaving] = useState(false);
  const [guestNotice, setGuestNotice] = useState("");
  async function updateGuestSetting(kind: "runs" | "reports", enabled: boolean) {
    setGuestSaving(true);
    setGuestNotice("");
    try {
      const response = await fetch("/api/dungeon-runs/guest-settings", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, enabled }),
      });
      if (!response.ok) throw new Error();
      setGuestSettings((current) => ({ ...current, [kind]: enabled }));
      setGuestNotice("Guest settings saved.");
    } catch {
      setGuestNotice("Could not save guest settings. Please try again.");
    } finally {
      setGuestSaving(false);
    }
  }
  const [runs, setRuns] = useState<Run[]>([]);
  const [next, setNext] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [zone, setZone] = useState("zf");
  const [allDungeons, setAllDungeons] = useState(true);
  const [builderZone, setBuilderZone] = useState("zf");
  const [picks, setPicks] = useState<string[]>([]);
  const [filters, setFilters] = useState<string[]>([]);
  const [exact, setExact] = useState(false);
  const [query, setQuery] = useState("");
  const [sample, setSample] = useState(false);
  const [classFilter, setClassFilter] = useState<string[]>([]);
  const [builder, setBuilder] = useState(false);
  const [rankings, setRankings] = useState(false);
  const [rankDungeon, setRankDungeon] = useState("all");
  const [rankClass, setRankClass] = useState("");
  const [rankDE, setRankDE] = useState(false);
  const [rankEstimate, setRankEstimate] = useState(1);
  const [rankRuns, setRankRuns] = useState<Run[]>([]);
  const [rankStatus, setRankStatus] = useState("");
  const [rankPage, setRankPage] = useState(1);
  const [submissionPicks, setSubmissionPicks] = useState<string[]>([]);
  const [submissionClass, setSubmissionClass] = useState("");
  const [perBoss, setPerBoss] = useState(false);
  const [bossTimes, setBossTimes] = useState<Record<string, string>>({});
  const [runPage, setRunPage] = useState(0);
  const [runClass, setRunClass] = useState("");
  const [fastestFirst, setFastestFirst] = useState(false);
  const [lineup, setLineup] = useState<Run[]>([]);
  const [reportTarget, setReportTarget] = useState<{ runId?: string; dungeon?: string } | null>(null);
  const [editingBosses, setEditingBosses] = useState<{ id: string; picks: string[]; start: string; end: string; note: string } | null>(null);
  const editedDuration = editingBosses ? readTime(editingBosses.end) - readTime(editingBosses.start) : 0;
  const dialog = useRef<HTMLDialogElement>(null);
  const [clear, setClear] = useState("");
  const [resetMinutes, setResetMinutes] = useState("");
  const [resetSeconds, setResetSeconds] = useState("");
  const [auctionPrices, setAuctionPrices] = useState<Record<string, string[]>>({});
  const [overrides, setOverrides] = useState<Record<string, Record<string, string[]>>>({});
  const [market, setMarket] = useState(["us", "normal", "alliance"]);
  const [savedMarket, setSavedMarket] = useState("");
  const [marketStatus, setMarketStatus] = useState("");
  const [loadingPrices, setLoadingPrices] = useState(false);
  const [region, ruleset, faction] = market;
  const marketKey = `forever.${ruleset}.${faction}.${region}`;
  const prices = { ...auctionPrices, ...overrides[marketKey] };
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("wowforever-gold-market") ?? "null");
      if (Array.isArray(stored?.market) && marketGroups.every(([, options], index) =>
        options.some(([value]) => value === stored.market[index]))) {
        const [region, ruleset, faction] = stored.market;
        setMarket([region, ruleset, faction]);
        setSavedMarket(`forever.${ruleset}.${faction}.${region}`);
      }
      if (stored?.overrides && typeof stored.overrides === "object") setOverrides(stored.overrides);
    } catch { /* Storage is optional. */ }
  }, []);
  function rememberMarket(nextOverrides = overrides) {
    setSavedMarket(marketKey);
    try { localStorage.setItem("wowforever-gold-market", JSON.stringify({ market, overrides: nextOverrides })); }
    catch { /* Storage is optional. */ }
  }
  const loadMarketPrices = useCallback(async () => {
    setLoadingPrices(true);
    setMarketStatus("");
    try {
      const response = await fetch(`/api/dungeon-runs/shard-prices?market=${marketKey}`, {
        signal: AbortSignal.timeout(15000),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      const entries = Object.entries(result.prices) as [string, number][];
      if (!entries.length) {
        setAuctionPrices({});
        setMarketStatus("No shard listings were found for this market.");
        return;
      }
      setAuctionPrices(Object.fromEntries(entries.map(([key, value]) => [key, coinParts(value).map(String)])));
      setMarketStatus(`Market scanned ${new Date(result.observedAt).toLocaleString()}. Manual prices take priority.`);
    } catch (error) {
      setMarketStatus(error instanceof Error && error.name === "TimeoutError"
        ? "Auction prices took too long to load. Try again or enter shard prices manually."
        : error instanceof Error ? error.message : "Could not load auction prices.");
    } finally {
      setLoadingPrices(false);
    }
  }, [marketKey]);
  useEffect(() => {
    if (savedMarket === marketKey && (builder || (rankings && rankDE))) void loadMarketPrices();
  }, [builder, rankings, rankDE, marketKey, savedMarket, loadMarketPrices]);
  const copperPrice = (key: string) => {
    const parts = prices[key] ?? [];
    if (!parts.some(Boolean) || parts.some((part, index) => part && (!/^\d+$/.test(part) || Number(part) > (index ? 99 : 999999)))) return null;
    return parts.reduce((total, part, index) => total + Number(part) * coins[index][2], 0);
  };
  const route = dungeons[builder ? builderZone : zone];
  const selected = route.bosses.filter((boss) => picks.includes(boss.name));
  const hasLootModel = selected.length > 0 && selected.every((boss) => boss.loot.length > 0);
  const relevant = new Set(selected.flatMap((boss) => boss.loot.map(([, , kind]) => kind === undefined ? route.material : kind))
    .filter((kind): kind is string => typeof kind === "string"));
  const disenchantVerified = selected.every((boss) => !boss.disenchantUnverified);
  const priced = disenchantVerified && [...relevant].every((key) => copperPrice(key) !== null);
  function priceFields(keys: string[]) {
    return <div className={styles.form}>{keys.map((key) => (
      <fieldset key={key} className={styles.coinFields}><legend>{materials[key] ?? key}</legend>
        {coins.map(([label, suffix], index) => <label key={suffix}>{label}
          <input type="number" min={0} max={index ? 99 : 999999} step={1} placeholder="0"
            value={prices[key]?.[index] ?? ""} onChange={(event) => {
              const parts = [...(prices[key] ?? ["", "", ""])];
              parts[index] = event.target.value;
              const nextOverrides = { ...overrides, [marketKey]: { ...overrides[marketKey], [key]: parts } };
              setOverrides(nextOverrides);
              rememberMarket(nextOverrides);
            }} />
        </label>)}
        {overrides[marketKey]?.[key] && <button type="button" onClick={() => {
          const marketOverrides = { ...overrides[marketKey] };
          delete marketOverrides[key];
          const nextOverrides = { ...overrides, [marketKey]: marketOverrides };
          setOverrides(nextOverrides); rememberMarket(nextOverrides);
        }}>Use market price</button>}
      </fieldset>
    ))}</div>;
  }
  function estimate(useDisenchant: boolean, bosses = selected, materialDefault = route.material) {
    return bosses.reduce(([min, avg, max], boss) => {
      const values = boss.loot.map(([, rawVendor, kind]) => {
        const vendor = Number(rawVendor);
        const material = kind === undefined ? materialDefault : kind;
        const de = typeof material === "number" ? material :
          typeof material === "string" ? copperPrice(material) ?? 0 : 0;
        return useDisenchant ? Math.max(vendor, de) : vendor;
      }).sort((a, b) => a - b);
      const count = boss.drops ?? 1;
      return [min + values.slice(0, count).reduce((a, b) => a + b, 0), avg + count * values.reduce((a, b) => a + b, 0) / values.length,
        max + values.slice(-count).reduce((a, b) => a + b, 0)];
    }, [0, 0, 0]);
  }
  useEffect(() => {
    if (!rankings) return;
    const controller = new AbortController();
    setRankStatus("Loading published runs...");
    setRankRuns([]);
    async function loadRankings() {
      const all: Run[] = [];
      let cursor: string | null = null;
      do {
        const query = new URLSearchParams();
        if (cursor) query.set("before", cursor);
        const response = await fetch("/api/dungeon-runs?" + query, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error();
        all.push(...data.runs);
        cursor = data.next;
      } while (cursor && !controller.signal.aborted);
      if (!controller.signal.aborted) { setRankRuns(all); setRankStatus(""); }
    }
    void loadRankings().catch(() => {
      if (!controller.signal.aborted) setRankStatus("Could not load rankings. Reopen rankings to retry.");
    });
    return () => controller.abort();
  }, [rankings]);
  const sourceRuns = sample && !review ? previewRuns : runs;
  const classes = [...new Set([
    ...Object.keys(classColors),
    ...sourceRuns.map((run) => run.class_name).filter(Boolean),
  ])].sort();
  const searchTerm = query.trim();
  const searchKey = searchTerm.toLowerCase();
  const matchingRuns = sourceRuns.filter((run) => review || (
    (allDungeons || run.dungeon === zone || !run.bosses.length) &&
    (allDungeons || filters.every((boss) => run.bosses.includes(boss))) &&
    (allDungeons || !exact || !filters.length || filters.length === run.bosses.length) &&
    (!classFilter.length || classFilter.includes(run.class_name)) &&
    [run.spec, run.youtube_channel, run.youtube_channel_url, ...run.bosses].join(" ").toLowerCase().includes(searchKey)
  ));
  const matchingChannels = searchKey ? [...new Set(matchingRuns.flatMap((run) =>
    run.youtube_channel && (run.youtube_channel.toLowerCase().includes(searchKey) ||
      run.youtube_channel_url?.toLowerCase().includes(searchKey)) ? [run.youtube_channel] : [],
  ))].sort() : [];
  const groups = new Map<string, Run[]>();
  for (const run of matchingRuns) {
    const key = JSON.stringify([run.dungeon, [...run.bosses].sort()]);
    const lineup = groups.get(key);
    if (lineup) lineup.push(run);
    else groups.set(key, [run]);
  }
  const duration = (run: Run) => run.end_seconds - run.start_seconds;
  const singleClass = !review && classFilter.length === 1;
  const clearTime = perBoss
    ? selected.every((boss) => readTime(bossTimes[boss.name] ?? "") > 0)
      ? selected.reduce((sum, boss) => sum + readTime(bossTimes[boss.name]), 0)
      : 0
    : readTime(clear);
  const resetTotal = Number(resetMinutes) * 60 + Number(resetSeconds);
  const validReset = /^\d*$/.test(resetMinutes) && /^\d*$/.test(resetSeconds) &&
    Number(resetSeconds) <= 59 && Number.isSafeInteger(resetTotal);
  const pace = (seconds: number) => seconds > 0 && validReset ? Math.min(5, 3600 / (seconds + resetTotal)) : 0;
  function resetFields() {
    return <fieldset className={styles.builderSection}>
      <legend>Run-out and reset</legend>
      <div className={styles.form}>
        <label>Minutes<input inputMode="numeric" value={resetMinutes} placeholder="0" onChange={(event) => {
          setResetMinutes(event.target.value); setRankPage(1);
        }} /></label>
        <label>Seconds<input inputMode="numeric" value={resetSeconds} placeholder="0" onChange={(event) => {
          setResetSeconds(event.target.value); setRankPage(1);
        }} /></label>
      </div>
      {!validReset && <small role="status">Enter whole minutes and 0 to 59 seconds.</small>}
    </fieldset>;
  }
  const rankCandidates = rankRuns.filter((run) =>
    (rankDungeon === "all" || run.dungeon === rankDungeon) && (!rankClass || run.class_name === rankClass));
  const ranked = rankings && validReset ? rankCandidates.flatMap((run) => {
    const model = dungeons[run.dungeon];
    const bosses = model?.bosses.filter((boss) => run.bosses.includes(boss.name)) ?? [];
    if (!bosses.length || bosses.length !== run.bosses.length || !bosses.every((boss) => boss.loot.length)) return [];
    if (rankDE && (savedMarket !== marketKey || loadingPrices || bosses.some((boss) =>
      boss.disenchantUnverified || boss.loot.some(([, , kind]) => {
        const material = kind === undefined ? model.material : kind;
        return typeof material === "string" && copperPrice(material) === null;
      })))) return [];
    return [{ run, gold: estimate(rankDE, bosses, model.material)[rankEstimate] * pace(duration(run)) }];
  }).sort((a, b) => b.gold - a.gold || duration(a.run) - duration(b.run)) : [];

  function marketFields() {
    return <div className={styles.form}>
      {marketGroups.map(([label, options], index) => <label key={label}>{label}
        <select value={market[index]} disabled={loadingPrices} onChange={(event) => {
          setMarket(market.map((value, position) => position === index ? event.target.value : value));
          setAuctionPrices({});
          setMarketStatus("");
        }}>
          {options.map(([value, name]) => <option key={value} value={value}>{name}</option>)}
        </select>
      </label>)}
      <button type="button" disabled={loadingPrices} onClick={() => {
        if (savedMarket === marketKey) void loadMarketPrices();
        else rememberMarket();
      }}>{loadingPrices ? "Loading prices..." : "Load auction prices"}</button>
    </div>;
  }
  const modalRuns = lineup.filter((run) => !runClass || run.class_name === runClass)
    .sort((a, b) => creator && !review && !fastestFirst
      ? (Date.parse(b.submitted_at ?? "") || 0) - (Date.parse(a.submitted_at ?? "") || 0)
      : duration(a) - duration(b));
  const groupByDungeon = review || allDungeons;
  const dungeonOrder = new Map(dungeonOptions.map(({ key }, index) => [key, index]));
  const routes = [...groups.values()].sort((a, b) =>
    (groupByDungeon ? (dungeonOrder.get(a[0].dungeon) ?? Infinity) - (dungeonOrder.get(b[0].dungeon) ?? Infinity)
      || dungeonName(a[0].dungeon).localeCompare(dungeonName(b[0].dungeon)) : 0) ||
    (singleClass && !groupByDungeon ? 0 : a[0].bosses.length - b[0].bosses.length) ||
    b.length - a.length);

  const load = useCallback(async (before?: string) => {
    setLoading(true);
    setError("");
    try {
      const query = new URLSearchParams({ review: review ? "1" : "0" });
      if (before) query.set("before", before);
      if (creator && !review) query.set("creator", creator);
      const response = await fetch("/api/dungeon-runs?" + query);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setRuns((current) => before ? [...current, ...data.runs] : data.runs);
      setNext(data.next);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to load runs.");
    } finally {
      setLoading(false);
    }
  }, [review, creator]);

  useEffect(() => { void load(); }, [load]);

  async function save(method: "POST" | "PATCH", body: object) {
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch("/api/dungeon-runs", {
        method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      });
      const data = await response.json();
      setNotice(response.ok ? data.message : data.error);
      if (response.ok && method === "PATCH") {
        dialog.current?.close();
        await load();
        if (inbox) router.refresh();
      }
      return response.ok;
    } catch {
      setNotice("Could not save. Please try again.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const startText = String(fields.get("start") ?? "").trim();
    const endText = String(fields.get("end") ?? "").trim();
    const start = readTime(startText);
    const end = readTime(endText);
    if (!startText.includes(":") || !endText.includes(":") || !Number.isFinite(start) || !Number.isFinite(end)) {
      setNotice("Enter both video timestamps as m:ss or h:mm:ss. For ten minutes, enter 10:00.");
      return;
    }
    if (end <= start) {
      setNotice("The final-kill timestamp must be later than the zone-in timestamp.");
      return;
    }
    const saved = await save("POST", {
      dungeon: zone, bosses: submissionPicks, className: fields.get("class"), spec: fields.get("spec"), video: fields.get("video"),
      channelUrl: fields.get("channelUrl"),
      website: fields.get("website"),
      start, end, notes: fields.get("notes"),
    });
    if (saved) { form.reset(); setSubmissionPicks([]); setSubmissionClass(""); }
  }

  const channelUrl = runs.find((run) => run.youtube_channel_url)?.youtube_channel_url;
  const Wrapper = inbox ? "div" : "main";

  return (
    <Wrapper className={inbox ? undefined : styles.page}>
      {!inbox && !creator && <nav className={styles.adminToolbar} aria-label="WoW Forever"><a href="/wowforever">WoW Forever</a><a href="/wowforever/videos">Dungeon Guides</a></nav>}
      {creator && !review ? <header className={styles.creatorHeader}>
        <a href="/wowforever/runs">Back to Timed Solo Dungeons</a>
        <div className={styles.creatorHeading}>
          <h1>{runs[0]?.youtube_channel ?? creator}</h1>
          {channelUrl && <a className={styles.youtubeLink} href={channelUrl} target="_blank" rel="noreferrer">View YouTube channel</a>}
        </div>
      </header> : !inbox && <h1>Timed Solo Dungeons</h1>}
      {!inbox && !creator && <p className={styles.intro}>Browse community timed solo clears and estimate what each route earns from vendoring or disenchanting.</p>}
      {admin && !inbox && !creator && <nav className={styles.adminToolbar} aria-label="Timed Solo Dungeons administration">
        <button type="button" aria-pressed={!review && !showReports} disabled={loading || busy} onClick={() => {
          if (review) { setRuns([]); setNext(null); setLoading(true); }
          setShowReports(false); setBuilder(false); setRankings(false); setReview(false);
        }}>Browse published runs</button>
        <button type="button" aria-pressed={review && !showReports} disabled={loading || busy} onClick={() => {
          if (!review) { setRuns([]); setNext(null); setLoading(true); }
          setShowReports(false); setBuilder(false); setRankings(false); setSample(false); setReview(true);
        }}>Review submissions</button>
        <button className={styles.videoReportAction} type="button" aria-pressed={showReports} onClick={() => { setRankings(false); setShowReports(true); }}>Issue reports</button>
      </nav>}
      {admin && !inbox && !creator && <fieldset className={styles.builderSection}>
        <legend>Guest access</legend>
        <div className={styles.adminToolbar}>
          <label><input type="checkbox" checked={guestSettings.runs} disabled={guestSaving} onChange={(event) => void updateGuestSetting("runs", event.target.checked)} /> Guest run submissions</label>
          <label><input type="checkbox" checked={guestSettings.reports} disabled={guestSaving} onChange={(event) => void updateGuestSetting("reports", event.target.checked)} /> Guest issue reports</label>
        </div>
        {guestNotice && <small role="status">{guestNotice}</small>}
      </fieldset>}
      {showReports && admin ? <RunReports signedIn={signedIn} admin target={null} close={() => {}} /> : <>
      <details className={styles.submit} hidden={builder || review || rankings}>
        <summary className={styles.videoSuggestAction}>Submit a run</summary>
        {signedIn || guestRuns ? (
          <form onSubmit={submit} className={styles.form}>
            {!signedIn && <div hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>}
            <label>Class<select name="class" value={submissionClass} onChange={(event) => setSubmissionClass(event.target.value)} required>
              <option value="">Choose a class</option>
              {Object.keys(specializations).map((name) => <option key={name}>{name}</option>)}
            </select></label>
            <label>Specialization<select key={submissionClass} name="spec" defaultValue="" disabled={!submissionClass} required>
              <option value="">Choose your main spec</option>
              {specializations[submissionClass]?.map((spec) => <option key={spec}>{spec}</option>)}
            </select></label>
            <label>YouTube video URL<input name="video" type="url" required maxLength={2048} /></label>
            <label>YouTube channel link<input name="channelUrl" type="url" required maxLength={350} placeholder="https://www.youtube.com/@YourHandle" /></label>
            <label>Zone-in timestamp<input name="start" placeholder="e.g. 1:11" required /><small>Video time at entry, in m:ss or h:mm:ss.</small></label>
            <label>Final-kill timestamp<input name="end" placeholder="e.g. 10:03" required /><small>Video time at the last kill, in m:ss or h:mm:ss.</small></label>
            <label>Notes (optional)<textarea name="notes" maxLength={1000} /></label>
            <label>Dungeon<select value={zone} onChange={(event) => { setZone(event.target.value); setFilters([]); setSubmissionPicks([]); }}>
              {dungeonOptions.map(({ key, name }) => <option key={key} value={key}>{name}</option>)}
            </select></label>
            <fieldset className={styles.submissionBosses}><legend>Bosses in {dungeonName(zone)}</legend><div>{route.bosses.map((boss) => (
              <label key={boss.name}><input type="checkbox" checked={submissionPicks.includes(boss.name)} onChange={(event) => setSubmissionPicks(event.target.checked ? [...submissionPicks, boss.name] : submissionPicks.filter((name) => name !== boss.name))} /><span>{boss.name}</span></label>
            ))}</div></fieldset>
            <button className={styles.videoSuggestAction} disabled={busy || !submissionPicks.length}>Submit for review</button>
          </form>
        ) : <button onClick={() => void signIn("discord", { callbackUrl: "/wowforever/runs" })}>Sign in with Discord</button>}
      </details>
      <p role="status">{notice}</p>
      <section className={styles.browser} hidden={builder || rankings}>
      <div className={styles.heading}>
        <h2>{review ? "Pending review" : creator ? "Published runs" : "Browse routes"}</h2>
        <button className={styles.runRouteAction} onClick={() => {
          if (builderZone !== zone) { setBuilderZone(zone); setPicks([]); setClear(""); setBossTimes({}); }
          setBuilder(true);
        }}>Build your route</button>
        {!review && <button className={styles.runGoldAction} onClick={() => { setRankPage(1); setRankings(true); }}>Gold/hr rankings</button>}
      </div>
      <div className={styles.toolbar}>
      {!review && <label>Dungeon <select className={allDungeons ? styles.allDungeons : undefined} value={allDungeons ? "all" : zone} onChange={(event) => {
        setAllDungeons(event.target.value === "all");
        setFilters([]);
        if (event.target.value !== "all") {
          setZone(event.target.value); setPicks([]); setSubmissionPicks([]); setClear("");
        }
      }}><option value="all" className={styles.allDungeonsOption}>All dungeons</option>{dungeonOptions.map(({ key, name }) => <option key={key} value={key}>{name}</option>)}</select></label>}
      {!review && <>
        <label>Find a route<input type="search" value={query} placeholder="Boss, spec or YouTube channel" onChange={(event) => setQuery(event.target.value)} /></label>
        <details className={styles.bossFilter}><summary>{classFilter.length ? classFilter.join(", ") : "All classes"}</summary>
          <div className={styles.options}>{classes.map((name) => <label key={name}>
            <input type="checkbox" checked={classFilter.includes(name)} onChange={(event) =>
              setClassFilter(event.target.checked ? [...classFilter, name] : classFilter.filter((value) => value !== name))} />{name}
          </label>)}</div>
        </details>
        {!allDungeons && <details className={styles.bossFilter}><summary>{filters.length ? `${filters.length} bosses selected` : "Any bosses"}</summary>
          <div className={styles.options}>
            {route.bosses.map((boss) => <label key={boss.name}>
              <input type="checkbox" checked={filters.includes(boss.name)} onChange={(event) =>
                setFilters(event.target.checked ? [...filters, boss.name] : filters.filter((name) => name !== boss.name))} />{boss.name}
            </label>)}
            <select aria-label="Boss matching" value={exact ? "exact" : "at-least"} onChange={(event) => setExact(event.target.value === "exact")}>
              <option value="at-least">At least the checked bosses</option><option value="exact">Exactly the checked bosses</option>
            </select>
          </div>
        </details>}
      </>}
      </div>
      {process.env.NODE_ENV === "development" && admin && !review && !creator && <label className={styles.preview}>
        <input type="checkbox" checked={sample} onChange={(event) => {
          setSample(event.target.checked); setZone("zf"); setFilters([]); setSubmissionPicks([]); setClassFilter([]); setQuery("");
        }} /> Preview sample runs
      </label>}
      {(!sample || review) && error && <p role="alert">{error} <button onClick={() => void load()}>Retry</button></p>}
      {(!sample || review) && loading && <p role="status">Loading runs...</p>}
      {!review && searchTerm && <p className={styles.searchContext} role="status">
        {matchingChannels.length ? <><strong>Matching YouTube {matchingChannels.length === 1 ? "channel" : "channels"}</strong> · {matchingChannels.map((channel, index) => <Fragment key={channel}>
          {index > 0 && " · "}<a href={creatorHref(channel)}>{channel}</a>
        </Fragment>)}</>
          : <>Search results for <strong>{searchTerm}</strong></>}
      </p>}
      {!!routes.length && <>
        <p>{routes.length} routes · {matchingRuns.length} runs{sample && !review && " · Sample submissions"}</p>
        <div className={styles.routeTableScroll}>
        <table className={`${styles.table} ${styles.routesTable}${groupByDungeon ? ` ${styles.byDungeon}` : ""}${singleClass ? ` ${styles.singleClass}` : ""}`}>
          <thead><tr><th>Boss lineup</th><th>{singleClass ? "Spec" : "Classes"}</th>{singleClass && <th>Fastest clear</th>}<th>Runs</th></tr></thead>
          <tbody>{routes.map((entries, index) => {
            const first = entries[0];
            const count = first.bosses.length;
            const previous = routes[index - 1]?.[0];
            const newDungeon = groupByDungeon && previous?.dungeon !== first.dungeon;
            const columns = singleClass ? 4 : 3;
            const fastest = entries.reduce((best, run) => duration(run) < duration(best) ? run : best);
            const openRuns = () => {
              setRunClass(""); setRunPage(0); setEditingBosses(null); setLineup(entries); dialog.current?.showModal();
            };
            return <Fragment key={JSON.stringify([first.dungeon, first.bosses])}>
              {newDungeon && index > 0 && <tr className={styles.dungeonGap} aria-hidden="true"><td colSpan={columns} /></tr>}
              {newDungeon && <tr className={styles.dungeonBand}><th colSpan={columns}>{dungeonName(first.dungeon)}</th></tr>}
              {(!singleClass || groupByDungeon) && (newDungeon || previous?.bosses.length !== count) && <tr className={styles.band}><th colSpan={columns}>{count ? `${count} ${count === 1 ? "boss" : "bosses"}` : "Unspecified lineup"}</th></tr>}
              <tr className={styles.routeRow}>
                <th scope="row">
                  {count ? <div className={styles.bossLineup}>
                    {first.bosses.map((boss) => <span key={boss}>{boss}</span>)}
                  </div> : dungeonName(first.dungeon)}
                </th>
                <td>{singleClass ? fastest.spec || "—" : [...new Set(entries.map((run) => run.class_name).filter(Boolean))].sort().map((name) => <span className={styles.classTag} style={{ color: classColors[name], backgroundColor: classColors[name] && `${classColors[name].length === 4 ? "#ffffff" : classColors[name]}25` }} key={name}>{name}</span>)}</td>
                {singleClass && <td>{timestamp(duration(fastest))}</td>}
                <td><button className={styles.runCount} onClick={openRuns}>{entries.length} {entries.length === 1 ? "run" : "runs"}</button></td>
              </tr>
            </Fragment>;
          })}</tbody>
        </table>
        </div>
      </>}
      {!routes.length && (!loading || sample) && (!error || sample) && <p>{review ? "No runs awaiting review." : next && !sample ? "No matches in the runs loaded so far." : "No matching published runs."}</p>}
      {next && (!sample || review) && <button disabled={loading || busy} onClick={() => void load(next)}>Load more</button>}
      </section>
      {rankings && <section className={styles.browser}>
        <div className={styles.heading}><h2>Gold/hr rankings</h2><button className={styles.runGoldAction} onClick={() => setRankings(false)}>Back to routes</button></div>
        <div className={styles.form}>
          <label>Valuation<select value={rankDE ? "de" : "vendor"} onChange={(event) => { setRankDE(event.target.value === "de"); setRankPage(1); }}>
            <option value="vendor">Vendor only</option><option value="de">Vendor or disenchant</option>
          </select></label>
          <label>Rank by<select value={rankEstimate} onChange={(event) => { setRankEstimate(Number(event.target.value)); setRankPage(1); }}>
            {rankingEstimates.map((label, index) => <option key={label} value={index}>{label}</option>)}
          </select></label>
          <label>Dungeon<select value={rankDungeon} onChange={(event) => { setRankDungeon(event.target.value); setRankPage(1); }}>
            <option value="all">All dungeons</option>{dungeonOptions.map(({ key, name }) => <option key={key} value={key}>{name}</option>)}
          </select></label>
          <label>Class<select value={rankClass} onChange={(event) => { setRankClass(event.target.value); setRankPage(1); }}>
            <option value="">All classes</option>{Object.keys(classColors).sort().map((name) => <option key={name}>{name}</option>)}
          </select></label>
          {resetFields()}
        </div>
        {rankDE && <fieldset className={styles.builderSection}><legend>Auction house market</legend>
          {marketFields()}
          {savedMarket !== marketKey && <p>Choose and load your market to rank disenchant yields.</p>}
          <p role="status">{marketStatus}</p>
          <details><summary>Manual shard prices</summary>{priceFields(Object.keys(materials))}</details>
        </fieldset>}
        {validReset && (rankStatus ? <p role="status">{rankStatus}</p> : <>
          <p>{ranked.length} ranked {ranked.length === 1 ? "run" : "runs"}{rankCandidates.length > ranked.length ? ` · ${rankCandidates.length - ranked.length} unranked (loot or price data unavailable)` : ""}</p>
          {!!ranked.length && <div className={styles.routeTableScroll}><table className={styles.table}>
            <thead><tr><th>Dungeon and bosses</th><th>Class / spec</th><th>Clear time</th><th aria-sort="descending">Gold/hr <small>({rankingEstimates[rankEstimate]})</small></th><th>Run</th></tr></thead>
            <tbody>{ranked.slice((Math.min(rankPage, Math.ceil(ranked.length / 20)) - 1) * 20, Math.min(rankPage, Math.ceil(ranked.length / 20)) * 20).map(({ run, gold }) => <tr key={run.id}>
              <th scope="row">{dungeonName(run.dungeon)}<div className={styles.bossLineup}>{run.bosses.map((boss) => <span key={boss}>{boss}</span>)}</div></th>
              <td>{run.class_name}{run.spec && ` · ${run.spec}`}</td><td>{clockTime(duration(run))}</td><td>{money(gold)}</td>
              <td><a href={`https://www.youtube.com/watch?v=${run.video_id}&t=${run.start_seconds}s`} target="_blank" rel="noreferrer">Watch on YouTube</a>{" "}
                <button className={styles.runRouteAction} onClick={() => { setBuilderZone(run.dungeon); setPicks(run.bosses); setClear(clockTime(duration(run))); setPerBoss(false); setBossTimes({}); setRankings(false); setBuilder(true); }}>Load route</button></td>
            </tr>)}</tbody>
          </table></div>}
          {ranked.length > 20 && <div className={styles.heading}>
            <button disabled={rankPage <= 1} onClick={() => setRankPage(Math.min(rankPage, Math.ceil(ranked.length / 20)) - 1)}>Previous</button>
            <span>Page {Math.min(rankPage, Math.ceil(ranked.length / 20))} of {Math.ceil(ranked.length / 20)}</span>
            <button disabled={rankPage >= Math.ceil(ranked.length / 20)} onClick={() => setRankPage(rankPage + 1)}>Next</button>
          </div>}
        </>)}
      </section>}
      <section className={styles.browser} hidden={!builder || rankings}>
        <div className={styles.heading}><h2>Build your route</h2><button onClick={() => setBuilder(false)}>Back to routes</button></div>
        <label>Dungeon <select value={builderZone} onChange={(event) => {
          setBuilderZone(event.target.value); setPicks([]); setClear(""); setBossTimes({});
        }}>{dungeonOptions.map(({ key, name }) => <option key={key} value={key}>{name}</option>)}</select></label>
        <fieldset className={styles.builderSection}>
          <legend>Route bosses</legend>
          <div className={styles.options}>{route.bosses.filter((boss) => boss.loot.length).map((boss) => (
            <label key={boss.name}><input type="checkbox" checked={picks.includes(boss.name)}
              onChange={(event) => setPicks(event.target.checked ? [...picks, boss.name] : picks.filter((name) => name !== boss.name))} />{boss.name}</label>
          ))}</div>
          {selected.some((boss) => !boss.loot.length) && <p>Unpriced bosses in the loaded run: {selected.filter((boss) => !boss.loot.length).map((boss) => boss.name).join(", ")}</p>}
        </fieldset>
        <fieldset className={styles.builderSection}><legend>Run timing</legend><div className={styles.form}>
          <label>Timing<select value={perBoss ? "boss" : "total"} onChange={(event) => setPerBoss(event.target.value === "boss")}><option value="total">Total clear time</option><option value="boss">Per-boss times</option></select></label>
          {perBoss ? selected.map((boss) => <label key={boss.name}>{boss.name} (m:ss)<input placeholder="2:30" value={bossTimes[boss.name] ?? ""} aria-invalid={Boolean(bossTimes[boss.name]) && Number.isNaN(readTime(bossTimes[boss.name]))} onChange={(event) => setBossTimes({ ...bossTimes, [boss.name]: event.target.value })} /></label>) :
            <label>Zone-in to final kill (m:ss)<input placeholder="12:00" value={clear} aria-invalid={Boolean(clear) && Number.isNaN(readTime(clear))} onChange={(event) => setClear(event.target.value)} /></label>}
          {resetFields()}
        </div></fieldset>
        <fieldset className={styles.builderSection}><legend>Shard prices</legend>
          {marketFields()}
          <p role="status">{marketStatus}</p>
          <p><small>Lowest listed price per shard from <a href="https://ahledger.com/wow-forever">AHledger</a>, before auction house fees.</small></p>
          {relevant.size > 0 ? priceFields([...relevant]) : <p>No shard prices needed for this selection.</p>}
          <details className={styles.submit}><summary>Other shard prices</summary>{priceFields(Object.keys(materials).filter((key) => !relevant.has(key)))}</details>
        </fieldset>
        {selected.length > 0 && !hasLootModel && <p>Loot estimates are unavailable for some bosses in this route.</p>}
        {hasLootModel && <>
          {selected.some((boss) => boss.reference) && <p>Estimates use <a href="https://www.wowhead.com/forever/">Wowhead Forever prices</a>, <a href="https://github.com/Pirson-s-Addons/DungeonQuestAtlas">community boss pools</a>, and historical loot or shard references where applicable.</p>}
          {pace(clearTime) > 0 && <p>{pace(clearTime).toFixed(2)} runs/hr</p>}
          <div className={styles.routeTableScroll}><table className={styles.table}><thead><tr><th>Gold</th><th className={styles.worst}>Worst</th><th className={styles.average}>Est. avg.</th><th className={styles.best}>Best</th></tr></thead>
            <tbody>{([["Vendor only", estimate(false)], ...(priced ? [["Vendor or disenchant", estimate(true)]] : [])] as [string, number[]][]).map(([label, values]) => (
              <Fragment key={label}>{[["per clear", 1], ["per hour", pace(clearTime)]].map(([unit, multiplier]) => <tr key={unit}><th>{label} {unit}</th>
                {values.map((value, index) => <td key={index} className={[styles.worst, styles.average, styles.best][index]}>{multiplier ? money(value * Number(multiplier)) : "—"}</td>)}</tr>)}</Fragment>
            ))}</tbody></table></div>
          {!disenchantVerified && <p>Disenchant yields are unavailable for some selected bosses.</p>}
          {disenchantVerified && !priced && <p>Enter the missing shard prices to estimate disenchant value.</p>}
        </>}
      </section>
      <RunReports signedIn={signedIn} guest={guestReports} admin={false} target={reportTarget} close={() => setReportTarget(null)} />
      {!review && !rankings && <button className={styles.videoReportAction} type="button" onClick={() => setReportTarget({
        dungeon: builder ? builderZone : allDungeons ? undefined : zone,
      })}>Report an issue</button>}
        <dialog ref={dialog} className={styles.dialog} aria-labelledby="run-lineup">
          <div className={styles.heading}>
            <h2 id="run-lineup">{lineup[0]?.bosses.join(" · ") || "Route runs"}</h2>
            <form method="dialog"><button>Close</button></form>
          </div>
          <div className={styles.dialogFilters}>
          <label>Class <select value={runClass} onChange={(event) => { setRunClass(event.target.value); setRunPage(0); }}>
            <option value="">All classes</option>
            {[...new Set(lineup.map((run) => run.class_name).filter(Boolean))].sort().map((name) => <option key={name}>{name}</option>)}
          </select></label>
          {creator && !review && <label>Sort runs <select value={fastestFirst ? "fastest" : "recent"} onChange={(event) => {
            setFastestFirst(event.target.value === "fastest"); setRunPage(0);
          }}>
            <option value="recent">Recently submitted</option>
            <option value="fastest">Fastest clear</option>
          </select></label>}
          </div>
          <ul className={styles.runs}>
        {modalRuns.slice(runPage * 7, (runPage + 1) * 7).map((run) => (
          <li key={run.id}>
            <div className={styles.runIdentity}>
              <strong><span style={{ color: classColors[run.class_name] }}>{run.class_name || "Class unavailable"}</span>{run.spec && <> · {run.spec}</>}</strong>
              {run.youtube_channel && <small>YouTube channel · {review || sample ? run.youtube_channel : <a href={creatorHref(run.youtube_channel)}>{run.youtube_channel}</a>}</small>}
              {!run.video_id && <small>Sample submission</small>}
              {run.notes && <small>{run.notes}</small>}
              {review && run.review_note && <small>Private review note · {run.review_note}</small>}
            </div>
            <strong className={styles.runTime}>{timestamp(duration(run)).replace(/^00:0?/, "")}</strong>
            {run.video_id && <a href={`https://www.youtube.com/watch?v=${run.video_id}&t=${run.start_seconds}s`} target="_blank" rel="noreferrer">
              Watch on YouTube ({timestamp(run.start_seconds)} to {timestamp(run.end_seconds)})
            </a>}
            {!review && run.bosses.length > 0 && <button onClick={() => {
              setBuilderZone(run.dungeon); setPicks(run.bosses); setClear(clockTime(duration(run))); setPerBoss(false); setBossTimes({});
              dialog.current?.close();
              setBuilder(true);
            }}>Load route</button>}
            {!review && !sample && <button className={styles.videoReportAction} type="button" onClick={() => {
              dialog.current?.close();
              setReportTarget({ runId: String(run.id), dungeon: run.dungeon });
            }}>Report this run</button>}
            {review && <div className={styles.decisions}>
              {Object.hasOwn(dungeons, run.dungeon) && <button disabled={busy || Boolean(editingBosses)} onClick={() => {
                setNotice("");
                setEditingBosses({ id: run.id, picks: run.bosses, start: clockTime(run.start_seconds), end: clockTime(run.end_seconds), note: run.review_note ?? "" });
              }}>Edit submission</button>}
              <button className={styles.videoSuggestAction} disabled={busy || Boolean(editingBosses)} onClick={() => void save("PATCH", { id: run.id, status: "approved" })}>Approve</button>
              <button className={styles.videoReportAction} disabled={busy || Boolean(editingBosses)} onClick={() => void save("PATCH", { id: run.id, status: "rejected" })}>Reject</button>
            </div>}
            {review && editingBosses?.id === run.id && <fieldset className={styles.builderSection}>
              <legend>Edit submission</legend>
              <div className={styles.form}>
                <label>Zone-in timestamp<input value={editingBosses.start} onChange={(event) => setEditingBosses({ ...editingBosses, start: event.target.value })} /></label>
                <label>Final-kill timestamp<input value={editingBosses.end} onChange={(event) => setEditingBosses({ ...editingBosses, end: event.target.value })} /></label>
                <label>Private review note<textarea maxLength={1000} value={editingBosses.note} onChange={(event) => setEditingBosses({ ...editingBosses, note: event.target.value })} /></label>
              </div>
              <p>Clear time {editedDuration > 0 ? clockTime(editedDuration) : "—"}</p>
              <div className={styles.options}>{dungeons[run.dungeon].bosses.map((boss) => <label key={boss.name}>
                <input type="checkbox" checked={editingBosses.picks.includes(boss.name)} onChange={(event) =>
                  setEditingBosses({ ...editingBosses, picks: event.target.checked
                    ? [...editingBosses.picks, boss.name] : editingBosses.picks.filter((name) => name !== boss.name) })} />
                {boss.name}
              </label>)}</div>
              <div className={styles.decisions}>
                <button disabled={busy || !editingBosses.picks.length || !(editedDuration > 0)} onClick={() => void save("PATCH", {
                  id: run.id, action: "edit-submission", bosses: editingBosses.picks,
                  start: readTime(editingBosses.start), end: readTime(editingBosses.end), reviewNote: editingBosses.note,
                })}>Save changes</button>
                <button disabled={busy} onClick={() => setEditingBosses(null)}>Cancel</button>
              </div>
              {notice && <p role="status">{notice}</p>}
            </fieldset>}
          </li>
        ))}
          </ul>
          <div className={styles.heading}>
            <button disabled={runPage === 0} onClick={() => setRunPage(runPage - 1)}>Previous</button>
            <span>{modalRuns.length ? `Page ${runPage + 1} of ${Math.ceil(modalRuns.length / 7)}` : "No matching runs"}</span>
            <button disabled={(runPage + 1) * 7 >= modalRuns.length} onClick={() => setRunPage(runPage + 1)}>Next</button>
          </div>
        </dialog>
      </>}
    </Wrapper>
  );
}
