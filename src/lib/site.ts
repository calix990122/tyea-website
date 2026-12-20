import siteJson from "@/content/site.json";
import type { Localized } from "@/lib/i18n";

export interface SiteConfig {
  /** Public origin of the deployed site, including any basePath. No trailing slash. */
  url: string;
  /** The organisation's short name, "TYEA": the end of most page titles and the share-card site name. */
  name: string;
  /** "YIELD": TYEA's interview series. */
  seriesName: string;
  /** "YIELD by TYEA": the end of the titles of YIELD's pages. */
  seriesLockup: string;
  org: { shortName: string; name: string };
  /** TYEA's founder. name: legal (passport) name, for search data; alternateName: the other names he goes by; display: how each language version writes him. */
  founder: { name: string; alternateName: string[]; display: Localized };
  /** YIELD's handle on every platform. */
  handle: string;
  /**
   * The address every email link and label uses (for now the founder's own
   * inbox, later a TYEA one; never a school address). null switches them all
   * to an Instagram message to `handle` (see contactHref and channel below).
   */
  contactEmail: string | null;
  /** Optional embedded Google Form (the "viewform" URL). null = show email only. */
  googleFormUrl: string | null;
  /** YIELD's accounts. */
  links: {
    youtube: string;
    youtubeShorts: string;
    instagram: string;
    tiktok: string;
    /** null hides the Threads link. */
    threads: string | null;
    /** null until a LinkedIn page exists; the LinkedIn link stays hidden. */
    linkedin: string | null;
  };
  /** 8.bit.money, TYEA's short pixel-art videos: its name and Instagram account. */
  eightBitMoney: { name: string; handle: string; url: string };
  /** Optional, cookie-free analytics. null (or a null provider) = no analytics script at all. */
  analytics: {
    provider: AnalyticsProvider | null;
    /** Plausible: the site's domain. Umami: the website id. Cloudflare: the beacon token. */
    domain: string | null;
  } | null;
}

export const ANALYTICS_PROVIDERS = ["plausible", "umami", "cloudflare"] as const;
export type AnalyticsProvider = (typeof ANALYTICS_PROVIDERS)[number];

/** The address in site.json until the real one is known (see README → Deploy). */
const PLACEHOLDER_URL = "https://tyea.vercel.app";

function validateSite(raw: unknown): SiteConfig {
  const s = raw as SiteConfig;
  const problems: string[] = [];
  if (!/^https?:\/\/[^\s]+[^/]$/.test(s.url ?? "")) {
    problems.push("url must be an absolute URL without a trailing slash");
  } else {
    // GitHub Pages project sites: the address and BASE_PATH must name the same
    // sub-path. Without BASE_PATH the CSS/JS load from the domain root, which is
    // a 404 on a project site. `npm run dev` (development) skips the second check.
    const bp = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
    const urlPath = new URL(s.url).pathname.replace(/\/$/, "");
    if (bp && urlPath !== bp) {
      problems.push(`url must end with BASE_PATH ${bp} (now ${s.url}). Set SITE_URL to the full address, e.g. https://<user>.github.io${bp}`);
    } else if (!bp && urlPath && process.env.NODE_ENV === "production") {
      problems.push(`url ${s.url} ends with ${urlPath}, but BASE_PATH is not set. Build with BASE_PATH=${urlPath} too`);
    }
  }
  if (s.contactEmail !== null && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s.contactEmail ?? ""))
    problems.push("contactEmail must be an email address, or null until there is one");
  const analytics = s.analytics as unknown;
  if (analytics !== null && analytics !== undefined) {
    const a = analytics as { provider?: unknown; domain?: unknown };
    if (typeof analytics !== "object" || Array.isArray(analytics)) {
      problems.push(`analytics must be null or look like { "provider": "plausible", "domain": "yieldtyea.com" }`);
    } else if (a.provider !== null && a.provider !== undefined) {
      if (!(ANALYTICS_PROVIDERS as readonly unknown[]).includes(a.provider)) {
        problems.push(`analytics.provider must be "plausible", "umami", "cloudflare" or null (now ${JSON.stringify(a.provider)})`);
      } else if (typeof a.domain !== "string" || !/^\S+$/.test(a.domain)) {
        problems.push(`analytics.domain must be set for ${a.provider}: the site's domain (Plausible), the website id (Umami) or the beacon token (Cloudflare)`);
      } else if (a.provider === "plausible" && /[/:]/.test(a.domain)) {
        problems.push(`analytics.domain for Plausible is the bare domain, like "yieldtyea.com" (now "${a.domain}")`);
      }
    }
  }
  for (const key of ["youtube", "youtubeShorts", "instagram", "tiktok"] as const) {
    if (!/^https:\/\//.test(s.links?.[key] ?? "")) problems.push(`links.${key} must be an https URL`);
  }
  if (!/^https:\/\//.test(s.eightBitMoney?.url ?? "")) problems.push("eightBitMoney.url must be an https URL");
  if (problems.length) {
    throw new Error(`src/content/site.json (or the SITE_URL build setting) is invalid:\n- ${problems.join("\n- ")}`);
  }
  // Warn (don't fail: CI builds have no address) when a production build would
  // still put the placeholder address into canonical links, sitemap and share cards.
  // Server only, once per process (a build prints it once per worker).
  const flag = globalThis as { __yieldSiteUrlWarned?: boolean };
  if (
    typeof window === "undefined" &&
    process.env.NODE_ENV === "production" &&
    !process.env.NEXT_PUBLIC_SITE_URL &&
    s.url === PLACEHOLDER_URL &&
    !flag.__yieldSiteUrlWarned
  ) {
    flag.__yieldSiteUrlWarned = true;
    console.warn(
      `[site] The site address is still the placeholder ${PLACEHOLDER_URL}. Search results and link previews will point there.\n` +
        `       On Vercel this is set for you. Elsewhere, build with SITE_URL=https://<your address> or edit "url" in src/content/site.json.`,
    );
  }
  return s;
}

/**
 * The site address comes from, in order: the SITE_URL build setting, Vercel's
 * production address (both read in next.config.ts), then "url" in site.json.
 */
export const site: SiteConfig = validateSite({ ...siteJson, url: process.env.NEXT_PUBLIC_SITE_URL || siteJson.url });

/** Absolute URL for a site path (path must start with "/"). */
export function absoluteUrl(path: string): string {
  return `${site.url}${path.startsWith("/") ? path : `/${path}`}`;
}

/**
 * How visitors reach TYEA: by email once site.json has "contactEmail", and
 * until then by an Instagram message to YIELD's account (site.handle). Every
 * "email us" link, label and line follows this one switch.
 */
export const hasEmail = site.contactEmail !== null;

/** Copy that depends on it: the email wording and the Instagram-message wording. */
export type ByChannel<T> = { email: T; dm: T };
/** Copy that may depend on it (in one language and not the other, say). */
export type Channeled<T> = T | ByChannel<T>;

function isByChannel<T>(text: T | ByChannel<T>): text is ByChannel<T> {
  return typeof text === "object" && text !== null && "email" in text && "dm" in text;
}

/** Picks the wording for the current way of reaching TYEA (text that is the same either way passes through). */
export function channel<T>(text: T | ByChannel<T>): T {
  return isByChannel(text) ? (hasEmail ? text.email : text.dm) : text;
}

/** A link that opens an Instagram direct message to one of TYEA's accounts (YIELD's by default). */
export function dmHref(handle: string = site.handle): string {
  return `https://ig.me/m/${handle.replace(/^@/, "")}`;
}

/**
 * Where "email us" links go: a mailto: link (with the subject, if given)
 * while site.json has an address; without one, an Instagram message to
 * @yield_tyea (the subject has nowhere to go there).
 */
export function contactHref(subject?: string): string {
  if (!site.contactEmail) return dmHref();
  return subject
    ? `mailto:${site.contactEmail}?subject=${encodeURIComponent(subject)}`
    : `mailto:${site.contactEmail}`;
}
