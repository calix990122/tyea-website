/**
 * Episode data loader. Server-only (reads the file system at build time).
 *
 * To add an episode, append ONE entry to src/content/yield-episodes.json.
 * Everything else (cards, pages, prev/next, sitemap, JSON-LD, the
 * "Latest episode" bar) is derived from that list. See README.md.
 */
import fs from "node:fs";
import path from "node:path";
import episodesJson from "@/content/yield-episodes.json";
import { asset } from "@/lib/assets";
import type { Lang, Localized } from "@/lib/i18n";
import { absoluteUrl } from "@/lib/site";

export const TOPIC_KEYS = [
  "investing",
  "real-estate",
  "careers",
  "budgeting",
  "entrepreneurship",
  "behavioural",
  "macro",
  "fintech",
  "consumer",
  "sports-ent",
] as const;

export type TopicKey = (typeof TOPIC_KEYS)[number];

export interface Chapter {
  /** Start time in seconds in the published YouTube video (yield-episodes.json may also say "6:37"). */
  t: number;
  en: string;
  zh: string;
  /**
   * Set to false to keep this chapter out of the question lists on the
   * Guests and Schools pages. It still shows on the episode page.
   */
  feature?: boolean;
}

export interface Takeaway {
  /** Where in the video this is discussed, in seconds (yield-episodes.json may also say "6:37"). */
  t: number;
  en: string;
  zh: string;
}

export interface Quote {
  /** Seconds (yield-episodes.json may also say "6:37"). */
  t: number;
  en: string;
  zh: string;
}

export interface Short {
  /** YouTube Shorts id, or null while the Short isn't on YouTube (it is hidden until then). */
  youtubeId: string | null;
  title: Localized;
  /**
   * Set to true on ONE Short of an episode to show it in the home page's
   * "At a glance" panel while that episode is the latest. Without it the
   * panel shows the episode's first Short that is on YouTube.
   */
  featured?: boolean;
}

export interface Source {
  label: Localized;
  url: string | null;
}

export interface EpisodeGuest {
  name: Localized;
  role: Localized;
  org: Localized;
  /**
   * Optional short English company name ("Corning"). The English page title
   * uses it instead of the full `org`, so the title stays short enough for
   * search results.
   */
  orgShort?: { en: string };
  /**
   * Set to true once the guest has OKed being quoted on the site. While it is
   * false or missing, the public site leaves out the episode's quotes (only
   * the private preview build shows them, with a draft label).
   */
  approved?: boolean;
}

/**
 * One episode as the pages see it: checked, with every time in seconds and
 * every optional list filled in ([] when yield-episodes.json leaves it out).
 */
export interface Episode {
  number: number;
  slug: string;
  youtubeId: string;
  /** YYYY-MM-DD, or null if not public yet (the entry is then skipped). */
  publishedAt: string | null;
  /**
   * Optional time of day the video went public on YouTube, in Taipei time
   * (UTC+8): "HH:MM" or "HH:MM:SS". Used only for the video's uploadDate in
   * the search-engine data (JSON-LD); without it the date gets 00:00:00.
   */
  publishedTime?: string | null;
  recordedAt?: string;
  /** Runtime of the published video, "m:ss" or "h:mm:ss". */
  duration: string;
  /** The language spoken in the video: "zh" (Mandarin, the default) or "en". */
  language: Lang;
  /** Original 繁中 YouTube title (繁中 pages) + English title (English pages; also under the 繁中 one). */
  title: { zh: string; en: string };
  guest: EpisodeGuest;
  topics: TopicKey[];
  cardLine: Localized;
  summary: Localized;
  seoDescription: Localized;
  takeaways: Takeaway[];
  quotes: Quote[];
  chapters: Chapter[];
  shorts: Short[];
  sources: Source[];
  /** Extra line shown under the standard disclaimer on this episode's page (e.g. the guest's own-views note). */
  disclaimerNote?: Localized;
  /**
   * This episode's own disclaimer, word for word as published in its YouTube
   * description: shown on its page instead of the standard line (and of
   * disclaimerNote). The footer keeps the standard line.
   */
  disclaimer?: Localized;
}

interface EpisodesFile {
  comingSoon: { enabled: boolean };
  episodes: Episode[];
}

/* ---------- checking yield-episodes.json ---------- */

type Raw = Record<string, unknown>;

const ID_RE = /^[A-Za-z0-9_-]{11}$/;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/** "HH:MM" or "HH:MM:SS", 24-hour clock. */
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;
/** A time as YouTube shows it: "6:37", "17:35" or "1:02:05". */
const CLOCK_RE = /^(?:(\d+):)?([0-5]?\d):([0-5]\d)$/;
const LANGUAGES: readonly Lang[] = ["zh", "en"];

const EPISODE_FIELDS = [
  "number", "slug", "youtubeId", "publishedAt", "publishedTime", "recordedAt", "duration", "language", "title",
  "guest", "topics", "cardLine", "summary", "seoDescription", "takeaways", "quotes", "chapters", "shorts",
  "sources", "disclaimerNote", "disclaimer",
];
const GUEST_FIELDS = ["name", "role", "org", "orgShort", "approved"];

const isObject = (v: unknown): v is Raw => typeof v === "object" && v !== null && !Array.isArray(v);
/** The "…" the README template uses for text still to be written. */
const isPlaceholder = (v: unknown): boolean => typeof v === "string" && /^(…|\.\.\.)$/.test(v.trim());
const isText = (v: unknown): v is string => typeof v === "string" && v.trim() !== "" && !isPlaceholder(v);
/** What is wrong with an { "en": "…", "zh": "…" } value, or null when both texts are written. */
function bilingual(v: unknown): string | null {
  if (isObject(v) && (isPlaceholder(v.en) || isPlaceholder(v.zh))) return `still has the template's "…": write the real "en" and "zh" text`;
  return isObject(v) && isText(v.en) && isText(v.zh) ? null : `needs both "en" and "zh" text`;
}

/** A real calendar date written YYYY-MM-DD, so "2026-13-45" and "2026-02-30" fail. */
function isRealDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/** Seconds from 397, "397", "6:37" or "1:02:05"; null when it is none of those. */
function toSeconds(value: unknown): number | null {
  if (typeof value === "number") return Number.isFinite(value) && value >= 0 ? value : null;
  if (typeof value !== "string") return null;
  const text = value.trim();
  if (/^\d+$/.test(text)) return Number(text);
  const m = CLOCK_RE.exec(text);
  return m ? Number(m[1] ?? 0) * 3600 + Number(m[2]) * 60 + Number(m[3]) : null;
}

/**
 * The closest allowed field name, for "did you mean …?": the same letters in
 * another case, up to two typos, or the same first 5+ letters ("publishDate"
 * → "publishedAt").
 */
function closest(key: string, allowed: readonly string[]): string | undefined {
  const distance = (a: string, b: string): number => {
    const row = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      let prev = row[0];
      row[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const next = row[j];
        row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
        prev = next;
      }
    }
    return row[b.length];
  };
  const lower = key.toLowerCase();
  const sharedStart = (name: string): number => {
    let n = 0;
    while (n < name.length && n < lower.length && name[n].toLowerCase() === lower[n]) n++;
    return n;
  };
  const nearest = (names: readonly string[]) =>
    [...names].sort((a, b) => distance(a.toLowerCase(), lower) - distance(b.toLowerCase(), lower))[0];
  return (
    allowed.find((name) => name.toLowerCase() === lower) ??
    allowed.find((name) => distance(name, key) <= 2) ??
    nearest(allowed.filter((name) => sharedStart(name) >= 5))
  );
}

function unknownFields(obj: Raw, allowed: readonly string[], label: string, problem: (msg: string) => void): void {
  for (const key of Object.keys(obj)) {
    if (allowed.includes(key) || key.startsWith("$")) continue;
    const guess = closest(key, allowed);
    problem(`${label}unknown field "${key}"${guess ? ` (did you mean "${guess}"?)` : ""}`);
  }
}

/**
 * Checks yield-episodes.json and returns it with every time in seconds and every
 * optional list filled in. Any mistake stops `npm run dev` and `npm run build`
 * with one line per problem, naming the episode and the field.
 */
function validate(raw: unknown): EpisodesFile {
  const problems: string[] = [];
  const file: Raw = isObject(raw) ? raw : {};
  const comingSoon = file.comingSoon;
  if (!isObject(comingSoon) || typeof comingSoon.enabled !== "boolean") {
    problems.push(`"comingSoon" at the top must look like { "enabled": true } or { "enabled": false }`);
  }
  if (!Array.isArray(file.episodes)) problems.push(`"episodes" must be a list: "episodes": [ { … }, { … } ]`);
  const list: unknown[] = Array.isArray(file.episodes) ? file.episodes : [];

  const seenNumbers = new Map<unknown, string>();
  const seenSlugs = new Map<unknown, string>();
  /** Every YouTube id used so far (episode or Short) and where. */
  const seenIds = new Map<string, string>();
  const useId = (id: string, owner: string) => {
    const first = seenIds.get(id);
    if (first) problems.push(`YouTube id "${id}" is used twice: by ${first} and by ${owner}. Copy each video's id from its own YouTube link.`);
    else seenIds.set(id, owner);
  };

  const episodes: Episode[] = [];
  list.forEach((item, index) => {
    if (!isObject(item)) {
      problems.push(`entry ${index + 1} in "episodes" is not an { … } object`);
      return;
    }
    const ep = item;
    const name = `episode ${typeof ep.number === "number" ? ep.number : "?"} (${typeof ep.slug === "string" && ep.slug ? ep.slug : "no slug"})`;
    const problem = (msg: string) => problems.push(`${name}: ${msg}`);
    unknownFields(ep, EPISODE_FIELDS, "", problem);

    if (typeof ep.number !== "number" || !Number.isInteger(ep.number) || ep.number < 1) problem(`"number" must be a whole number like 3`);
    else if (seenNumbers.has(ep.number)) problems.push(`"number" ${ep.number} is used twice: by ${seenNumbers.get(ep.number)} and by ${name}`);
    else seenNumbers.set(ep.number, name);

    if (typeof ep.slug !== "string" || !SLUG_RE.test(ep.slug)) problem(`"slug" must be lowercase words joined by hyphens, like "ep3-firstname-lastname-topic"`);
    else if (seenSlugs.has(ep.slug)) problems.push(`"slug" "${ep.slug}" is used twice: by ${seenSlugs.get(ep.slug)} and by ${name}`);
    else seenSlugs.set(ep.slug, name);

    if (typeof ep.youtubeId !== "string" || !ID_RE.test(ep.youtubeId)) problem(`"youtubeId" must be the 11 characters after youtu.be/ or watch?v= in the video's link`);
    else useId(ep.youtubeId, name);

    if (ep.publishedAt !== null && !isRealDate(ep.publishedAt)) problem(`"publishedAt" must be a real date written YYYY-MM-DD, like "2026-10-26" (or null to hide the episode)`);
    if (ep.publishedTime != null && (typeof ep.publishedTime !== "string" || !TIME_RE.test(ep.publishedTime))) {
      problem(`"publishedTime" must be the Taipei time of day as "HH:MM" or "HH:MM:SS", like "18:00:11"`);
    }
    if (ep.recordedAt !== undefined) {
      if (!isRealDate(ep.recordedAt)) problem(`"recordedAt" must be a real date written YYYY-MM-DD, like "2026-10-24"`);
      else if (isRealDate(ep.publishedAt) && ep.recordedAt > ep.publishedAt) problem(`"recordedAt" (${ep.recordedAt}) is after "publishedAt" (${ep.publishedAt})`);
    }

    const durationMatch = typeof ep.duration === "string" ? CLOCK_RE.exec(ep.duration) : null;
    const runtime = durationMatch ? toSeconds(ep.duration) : null;
    if (!runtime) problem(`"duration" must be the video's length as YouTube shows it, like "18:15" or "1:02:05"`);

    if (ep.language !== undefined && !LANGUAGES.includes(ep.language as Lang)) problem(`"language" must be "zh" (Mandarin) or "en" (English), or left out for "zh"`);

    for (const field of ["title", "cardLine", "summary", "seoDescription"]) {
      const wrong = bilingual(ep[field]);
      if (wrong) problem(`"${field}" ${wrong}`);
    }

    const guest = ep.guest;
    if (!isObject(guest)) {
      problem(`"guest" is missing (name, role and org, each in "en" and "zh")`);
    } else {
      unknownFields(guest, GUEST_FIELDS, "guest: ", problem);
      for (const field of ["name", "role", "org"]) {
        const wrong = bilingual(guest[field]);
        if (wrong) problem(`guest "${field}" ${wrong}`);
      }
      const orgShort = guest.orgShort;
      if (orgShort !== undefined && (!isObject(orgShort) || !isText(orgShort.en))) problem(`guest "orgShort" must look like { "en": "Corning" }`);
      if (guest.approved !== undefined && typeof guest.approved !== "boolean") problem(`guest "approved" must be true or false`);
    }

    const topics = ep.topics;
    if (!Array.isArray(topics) || topics.length < 1 || topics.length > 3) {
      problem(`"topics" must list 1 to 3 topics, like ["careers", "investing"]`);
    }
    for (const topic of Array.isArray(topics) ? topics : []) {
      if (!(TOPIC_KEYS as readonly unknown[]).includes(topic)) problem(`unknown topic "${String(topic)}" (use one of ${TOPIC_KEYS.join(", ")})`);
    }
    if (Array.isArray(topics) && new Set(topics).size !== topics.length) problem(`"topics" lists the same topic twice`);

    /** A list of { t, en, zh } items: each needs a time inside the video and both languages. */
    const timed = (field: string, label: (item: Raw, i: number) => string): (Raw & { t: number })[] => {
      const value = ep[field];
      if (value === undefined) return [];
      if (!Array.isArray(value)) {
        problem(`"${field}" must be a list: [ { … }, { … } ]`);
        return [];
      }
      return value.map((entry: unknown, i) => {
        const it: Raw = isObject(entry) ? entry : {};
        const what = label(it, i);
        const t = toSeconds(it.t);
        if (t === null) {
          problem(`${what}: "t" must be seconds (397) or the time as YouTube shows it ("6:37" or "1:02:05")`);
        } else if (runtime && t >= runtime) {
          problem(`${what}: "t" ${formatTimestamp(t)} is not inside the video (${String(ep.duration)} long)`);
        }
        const wrong = bilingual(it);
        if (wrong) problem(`${what} ${wrong}`);
        return { ...it, t: t ?? 0 };
      });
    };

    if (!Array.isArray(ep.takeaways)) problem(`"takeaways" is missing: add 3 to 5, each { "t": "6:37", "en": "…", "zh": "…" }`);
    else if (ep.takeaways.length < 3 || ep.takeaways.length > 5) problem(`needs 3 to 5 takeaways (now ${ep.takeaways.length})`);
    const takeaways = timed("takeaways", (_, i) => `takeaway ${i + 1}`);
    const quotes = timed("quotes", (_, i) => `quote ${i + 1}`);
    const chapters = timed("chapters", (it, i) => `chapter ${i + 1}${isText(it.en) ? ` ("${it.en}")` : ""}`);
    chapters.forEach((ch, i) => {
      const what = `chapter ${i + 1}${isText(ch.en) ? ` ("${ch.en}")` : ""}`;
      if (i > 0 && !(ch.t > chapters[i - 1].t)) problem(`${what} must start after the chapter before it`);
      if (ch.feature !== undefined && typeof ch.feature !== "boolean") problem(`${what}: "feature" must be true or false`);
    });

    let shorts: Short[] = [];
    if (ep.shorts !== undefined && !Array.isArray(ep.shorts)) problem(`"shorts" must be a list: [ { … }, { … } ]`);
    else if (Array.isArray(ep.shorts)) {
      shorts = ep.shorts.map((entry: unknown, i) => {
        const short: Raw = isObject(entry) ? entry : {};
        const title = isObject(short.title) ? short.title : {};
        const what = `Short ${i + 1}${isText(title.en) ? ` ("${title.en}")` : ""}`;
        const wrong = bilingual(short.title);
        if (wrong) problem(`${what}: "title" ${wrong}`);
        if (short.youtubeId !== null && (typeof short.youtubeId !== "string" || !ID_RE.test(short.youtubeId))) {
          problem(`${what}: "youtubeId" must be the 11 characters after youtube.com/shorts/ (or null until it is on YouTube)`);
        } else if (typeof short.youtubeId === "string") {
          useId(short.youtubeId, `${name}, ${what}`);
        }
        if (short.featured !== undefined && typeof short.featured !== "boolean") problem(`${what}: "featured" must be true or false`);
        if (short.featured === true && short.youtubeId === null) problem(`${what} can't be featured until it has a youtubeId`);
        return short as unknown as Short;
      });
      if (shorts.filter((short) => short.featured === true).length > 1) problem(`only one Short can have "featured": true`);
    }

    let sources: Source[] = [];
    if (ep.sources !== undefined && !Array.isArray(ep.sources)) problem(`"sources" must be a list: [ { … }, { … } ]`);
    else if (Array.isArray(ep.sources)) {
      sources = ep.sources.map((entry: unknown, i) => {
        const source: Raw = isObject(entry) ? entry : {};
        const wrong = bilingual(source.label);
        if (wrong) problem(`source ${i + 1}: "label" ${wrong}`);
        if (source.url !== null && !(typeof source.url === "string" && /^https?:\/\/\S+$/.test(source.url))) {
          problem(`source ${i + 1}: "url" must be a full link starting with https:// (or null)`);
        }
        return source as unknown as Source;
      });
    }
    const note = ep.disclaimerNote === undefined ? null : bilingual(ep.disclaimerNote);
    if (note) problem(`"disclaimerNote" ${note}`);
    const own = ep.disclaimer === undefined ? null : bilingual(ep.disclaimer);
    if (own) problem(`"disclaimer" ${own}`);
    if (ep.disclaimer !== undefined && ep.disclaimerNote !== undefined) {
      problem(`has both "disclaimer" and "disclaimerNote": "disclaimer" replaces the whole line, so put the note's words in it and remove "disclaimerNote"`);
    }

    episodes.push({
      ...(ep as unknown as Episode),
      language: (ep.language as Lang | undefined) ?? "zh",
      takeaways: takeaways as unknown as Takeaway[],
      quotes: quotes as unknown as Quote[],
      chapters: chapters as unknown as Chapter[],
      shorts,
      sources,
    });
  });

  if (problems.length) {
    throw new Error(`src/content/yield-episodes.json is invalid:\n- ${problems.join("\n- ")}`);
  }
  return { comingSoon: comingSoon as EpisodesFile["comingSoon"], episodes };
}

const data = validate(episodesJson);

/** Published episodes, newest first. */
export function getEpisodes(): Episode[] {
  return data.episodes
    .filter((ep) => ep.publishedAt !== null)
    .sort((a, b) => b.number - a.number);
}

export function getLatestEpisode(): Episode | undefined {
  return getEpisodes()[0];
}

/**
 * Chapters phrased as a question, for the Guests and Schools pages. Decided on
 * the English title, so both languages pick the same ones; a chapter marked
 * `"feature": false` stays off these lists (it still shows on its episode page).
 */
export function questionChapters(ep: Episode): Chapter[] {
  return ep.chapters.filter((ch) => ch.en.trim().endsWith("?") && ch.feature !== false);
}

export function getEpisodeBySlug(slug: string): Episode | undefined {
  return getEpisodes().find((ep) => ep.slug === slug);
}

/** Previous (older) and next (newer) episodes for an episode page. */
export function getAdjacentEpisodes(ep: Episode): { prev?: Episode; next?: Episode } {
  const sorted = [...getEpisodes()].sort((a, b) => a.number - b.number);
  const i = sorted.findIndex((e) => e.slug === ep.slug);
  return { prev: sorted[i - 1], next: sorted[i + 1] };
}

/**
 * Number shown on the "Coming soon" card (newest published episode + 1), or
 * null when the card is switched off. Hidden entries (publishedAt: null) don't
 * count, so a not-yet-public EP 3 entry still shows "Coming soon: Episode 3".
 */
export function getComingSoonNumber(): number | null {
  if (!data.comingSoon.enabled) return null;
  const max = getEpisodes().reduce((m, ep) => Math.max(m, ep.number), 0);
  return max + 1;
}

/* ---------- formatting ---------- */

export function durationSeconds(duration: string): number {
  return duration.split(":").reduce((total, part) => total * 60 + Number(part), 0);
}

/** "PT17M34S" for JSON-LD. */
export function isoDuration(duration: string): string {
  const total = durationSeconds(duration);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `PT${h ? `${h}H` : ""}${m}M${s}S`;
}

/** "18 min" / "18 分鐘" (rounded to the nearest minute). */
export function formatRuntime(duration: string, lang: Lang): string {
  const minutes = Math.round(durationSeconds(duration) / 60);
  return lang === "zh" ? `${minutes} 分鐘` : `${minutes} min`;
}

/** 0 -> "0:00", 397 -> "6:37", 3725 -> "1:02:05". */
export function formatTimestamp(t: number): string {
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = Math.floor(t % 60);
  const ss = String(s).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

/**
 * "28 Sep 2026" / "2026 年 9 月 28 日". In 繁中 each number is joined to its
 * unit by a no-break space (U+00A0), so a line never breaks between "10" and "月".
 */
export function formatDate(iso: string, lang: Lang): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (lang === "zh") return `${y} 年 ${m} 月 ${d} 日`;
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${d} ${months[m - 1]} ${y}`;
}

/** "EP 1" (both languages; matches the YouTube titles). */
export function episodeLabel(ep: Pick<Episode, "number">): string {
  return `EP ${ep.number}`;
}

/**
 * The 繁中 headline of the published YouTube title, without the
 * " ft. <公司> <職稱> <姓名>《YIELD》EP N" tail (guest and EP number are shown
 * next to it anyway). Use title.zh in full for <title>, Open Graph and JSON-LD.
 */
export function episodeHeadline(ep: Pick<Episode, "title">): string {
  return ep.title.zh.split(/\s+ft\.\s/)[0].trim();
}

/* ---------- links ---------- */

export function youtubeWatchUrl(id: string, t?: number): string {
  return `https://www.youtube.com/watch?v=${id}${t ? `&t=${Math.floor(t)}s` : ""}`;
}

export function youtubeShortUrl(id: string): string {
  return `https://www.youtube.com/shorts/${id}`;
}

export function youtubeEmbedUrl(id: string, start = 0): string {
  const params = new URLSearchParams({
    autoplay: "1",
    rel: "0",
    playsinline: "1",
    enablejsapi: "1",
    start: String(Math.floor(start)),
  });
  return `https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`;
}

/* ---------- images ---------- */

function publicFileExists(rel: string): boolean {
  return fs.existsSync(path.join(process.cwd(), "public", rel));
}

export interface ImageSource {
  src: string;
  srcSet?: string;
  width: number;
  height: number;
}

/**
 * 16:9 thumbnail. Uses the optimised local copies when they exist
 * (scripts/fetch-thumbnails.mjs makes them: 640, 960 and 1280 px wide),
 * otherwise YouTube's own image.
 */
export function episodeThumbnail(ep: Pick<Episode, "number" | "youtubeId">): ImageSource {
  const dir = `/sites/yield/episodes/ep${ep.number}`;
  if (publicFileExists(`${dir}/thumb-1280.webp`) && publicFileExists(`${dir}/thumb-640.webp`)) {
    const widths = [640, 960, 1280].filter((w) => publicFileExists(`${dir}/thumb-${w}.webp`));
    return {
      src: asset(`${dir}/thumb-1280.webp`),
      srcSet: widths.map((w) => `${asset(`${dir}/thumb-${w}.webp`)} ${w}w`).join(", "),
      width: 1280,
      height: 720,
    };
  }
  return { src: `https://i.ytimg.com/vi/${ep.youtubeId}/maxresdefault.jpg`, width: 1280, height: 720 };
}

/** Absolute JPEG URL for Open Graph / JSON-LD. */
export function episodeShareImage(ep: Pick<Episode, "number" | "youtubeId">): string {
  const rel = `/sites/yield/episodes/ep${ep.number}/thumb.jpg`;
  return publicFileExists(rel) ? absoluteUrl(rel) : `https://i.ytimg.com/vi/${ep.youtubeId}/maxresdefault.jpg`;
}

/** 9:16 cover for a YouTube Short. */
export function shortThumbnail(id: string): ImageSource {
  const rel = `/sites/yield/shorts/${id}.webp`;
  if (publicFileExists(rel)) return { src: asset(rel), width: 405, height: 720 };
  return { src: `https://i.ytimg.com/vi/${id}/oar2.jpg`, width: 405, height: 720 };
}

/** All shorts across episodes, newest episode first, with their episode. */
export function getAllShorts(): { short: Short & { youtubeId: string }; episode: Episode }[] {
  return getEpisodes().flatMap((episode) =>
    episode.shorts
      .filter((s): s is Short & { youtubeId: string } => s.youtubeId !== null)
      .map((short) => ({ short, episode })),
  );
}
