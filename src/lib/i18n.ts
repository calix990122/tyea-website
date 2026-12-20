export const LANGS = ["en", "zh"] as const;

export type Lang = (typeof LANGS)[number];

/** A value that exists in both site languages. */
export type Localized<T = string> = Record<Lang, T>;

/** Value for the `<html lang>` attribute and hreflang. */
export const HTML_LANG: Record<Lang, string> = {
  en: "en",
  zh: "zh-Hant-TW",
};

/** Open Graph locale codes. */
export const OG_LOCALE: Record<Lang, string> = {
  en: "en_US",
  zh: "zh_TW",
};

export function otherLang(lang: Lang): Lang {
  return lang === "en" ? "zh" : "en";
}

/**
 * Normalise a site path to the trailing-slash form used by the static export.
 * "/" -> "/", "yield" -> "/yield/", "/about" -> "/about/".
 */
export function normalizePath(path: string): string {
  const trimmed = path.replace(/^\/+|\/+$/g, "");
  return trimmed ? `/${trimmed}/` : "/";
}

/**
 * Path of a page in a given language. English lives at the root,
 * 繁體中文 under /zh/. Paths never include the deploy basePath:
 * next/link adds it automatically.
 */
export function localePath(lang: Lang, path: string): string {
  const clean = normalizePath(path);
  if (lang === "en") return clean;
  return clean === "/" ? "/zh/" : `/zh${clean}`;
}

/** Strip the /zh prefix from a pathname to get the language-neutral path. */
export function neutralPath(pathname: string): string {
  const clean = normalizePath(pathname);
  if (clean === "/zh/") return "/";
  return clean.startsWith("/zh/") ? clean.slice(3) : clean;
}

/** Language-neutral page paths. Every page exists in both languages. */
export const ROUTES = {
  /** TYEA, the organisation. */
  home: "/",
  /** YIELD, TYEA's interview series: its landing page, episodes and guest page sit under /yield/. */
  yield: "/yield/",
  episodes: "/yield/episodes/",
  episode: (slug: string) => `/yield/episodes/${slug}/`,
  guests: "/yield/guests/",
  /** 8.bit.money, TYEA's short pixel-art videos on Instagram. */
  eightBitMoney: "/8bitmoney/",
  about: "/about/",
  schools: "/schools/",
  contact: "/contact/",
} as const;
