import { Pool } from "pg";

let pool: Pool | undefined;
let schema: Promise<unknown> | undefined;

// Reuse the site's PostgreSQL connection without initializing unrelated tables.
export function siteDbPool() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
  pool ??= new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : undefined,
  });
  return pool;
}

export async function dungeonRunsDb() {
  const db = siteDbPool();
  schema ??= db.query(`
    create table if not exists public.dungeon_runs (
      id bigint generated always as identity primary key,
      discord_id text not null,
      dungeon text not null,
      video_id text not null,
      start_seconds integer not null check (start_seconds >= 0),
      end_seconds integer not null check (end_seconds > start_seconds),
      submitted_at timestamptz not null default clock_timestamp(),
      status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
      unique (video_id, start_seconds, end_seconds)
    );
    create table if not exists public.wow_dungeon_guides (
      id text primary key,
      title text not null,
      creator text not null,
      dungeon text not null,
      pov text not null
    );
    alter table public.wow_dungeon_guides enable row level security;
    alter table public.wow_dungeon_guides add column if not exists badges text[] not null default '{Dungeon Guide}';
    alter table public.wow_dungeon_guides add column if not exists spec text not null default '';
    alter table public.wow_dungeon_guides add column if not exists wings text[] not null default '{}';
    alter table public.wow_dungeon_guides add column if not exists uploaded_at timestamptz;
    create table if not exists public.wow_starter_video_dates (id text primary key, uploaded_at timestamptz not null);
    alter table public.wow_starter_video_dates enable row level security;
    alter table public.wow_dungeon_guides add column if not exists raid text not null default '';
    create table if not exists public.wow_video_candidates (
      id text primary key, title text not null, creator text not null,
      dungeon text not null default '', pov text not null default '', spec text not null default '',
      badges text[] not null default '{}', uploaded text not null default '',
      submitter text, created_at timestamptz not null default now(),
      status text not null default 'pending'
    );
    alter table public.wow_video_candidates enable row level security;
    alter table public.wow_video_candidates add column if not exists wings text[] not null default '{}';
    alter table public.wow_video_candidates add column if not exists raid text not null default '';
    alter table public.wow_video_candidates add column if not exists community_votes jsonb not null default '{}';
    alter table public.wow_video_candidates add column if not exists channel_batch_id uuid;
    create table if not exists public.wow_video_refill (
      id boolean primary key default true check (id),
      cursor text not null,
      published_after timestamptz not null
    );
    alter table public.wow_video_refill enable row level security;
    create table if not exists public.wow_hidden_videos (id text primary key);
    alter table public.wow_hidden_videos enable row level security;
    create index if not exists dungeon_runs_account_time
      on public.dungeon_runs (discord_id, submitted_at);
    create table if not exists public.dungeon_shard_snapshots (
      market text primary key,
      prices jsonb not null,
      observed_at timestamptz not null
    );
    alter table public.dungeon_shard_snapshots enable row level security;
    create table if not exists public.dungeon_guest_settings (
      kind text primary key check (kind in ('runs', 'reports')),
      enabled boolean not null
    );
    alter table public.dungeon_guest_settings enable row level security;
    create table if not exists public.dungeon_run_reports (
      id bigint generated always as identity primary key,
      discord_id text not null,
      run_id bigint references public.dungeon_runs(id) on delete set null,
      dungeon text,
      message text not null,
      submitted_at timestamptz not null default clock_timestamp()
    );
    create index if not exists dungeon_run_reports_account_time
      on public.dungeon_run_reports (discord_id, submitted_at);
    alter table public.dungeon_run_reports enable row level security;
    alter table public.dungeon_run_reports add column if not exists resolved_at timestamptz;
    alter table public.dungeon_run_reports add column if not exists hub_video_id text;
    alter table public.dungeon_runs
      add column if not exists bosses text[] not null default '{}',
      add column if not exists class_name text not null default '',
      add column if not exists spec text not null default '',
      add column if not exists youtube_channel text,
      add column if not exists youtube_channel_url text,
      add column if not exists notes text not null default '',
      add column if not exists review_note text not null default '';
  `).catch((error) => {
    schema = undefined;
    throw error;
  });
  await schema;
  return db;
}

export function isDungeonRunAdmin(id: string | undefined) {
  return Boolean(id && id === process.env.ADMIN_DISCORD_ID?.trim());
}

export function youtubeChannelUrl(value: string) {
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" || url.port || !["youtube.com", "www.youtube.com", "m.youtube.com"].includes(url.hostname)) return null;
    const path = url.pathname.replace(/\/$/, "");
    if (!/^\/(?:@[^/]+|channel\/UC[\w-]{22}|(?:c|user)\/[\w.-]+)$/.test(path) || path.length > 300) return null;
    return `https://www.youtube.com${path}`;
  } catch {
    return null;
  }
}

export async function getYoutubeChannel(videoId: string) {
  const endpoint = new URL("https://www.youtube.com/oembed");
  endpoint.searchParams.set("url", `https://www.youtube.com/watch?v=${videoId}`);
  endpoint.searchParams.set("format", "json");
  try {
    const response = await fetch(endpoint, { signal: AbortSignal.timeout(2500), cache: "no-store" });
    if (!response.ok) return null;
    const data = await response.json();
    return {
      title: typeof data?.title === "string" ? data.title.trim().slice(0, 300) : "",
      name: typeof data?.author_name === "string" ? data.author_name.trim().slice(0, 150) || null : null,
      url: typeof data?.author_url === "string" ? youtubeChannelUrl(data.author_url) : null,
    };
  } catch {
    return null;
  }
}

export function youtubeVideoId(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    let id: string | null = null;
    if (url.hostname === "youtu.be") id = url.pathname.split("/")[1];
    if (["youtube.com", "www.youtube.com", "m.youtube.com"].includes(url.hostname)) {
      if (url.pathname === "/watch") id = url.searchParams.get("v");
      else id = url.pathname.match(/^\/(?:shorts|live|embed)\/([^/]+)\/?$/)?.[1] ?? null;
    }
    return id && /^[\w-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}
