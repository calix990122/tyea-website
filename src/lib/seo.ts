import type { Metadata } from "next";
import { HTML_LANG, OG_LOCALE, localePath, otherLang, type Lang } from "@/lib/i18n";
import { absoluteUrl, site } from "@/lib/site";

/** Share card for TYEA's own pages: home, 8.bit.money, About, Schools, Contact. */
export const DEFAULT_SHARE_IMAGE = {
  path: "/sites/yield/brand/og-tyea.png",
  width: 1200,
  height: 630,
  alt: "TYEA, Taiwan Youth Economics Academy: Money lessons school skips. 學校沒教的理財課",
};

/** Share card for YIELD's pages: /yield/, the episodes list and the guest page. */
export const YIELD_SHARE_IMAGE = {
  path: "/sites/yield/brand/og-default.png",
  width: 1200,
  height: 630,
  alt: "YIELD by TYEA: Money lessons school skips. 學校沒教的理財課",
};

interface PageMetaInput {
  lang: Lang;
  /** Language-neutral path, e.g. "/yield/episodes/". */
  path: string;
  title: string;
  description: string;
  /** Use the title as-is instead of "Title · TYEA" (or "Title · YIELD by TYEA"). */
  absoluteTitle?: boolean;
  /** "yield" for YIELD's pages: titles end "· YIELD by TYEA" and share YIELD's card. Default "tyea". */
  section?: "tyea" | "yield";
  /** Absolute image URL (episode thumbnails). Defaults to the brand share image. */
  image?: { url: string; width: number; height: number; alt: string };
  type?: "website" | "article" | "video.episode";
}

/**
 * Unique title, description, canonical URL, hreflang alternates and
 * Open Graph / Twitter cards for one page. URLs are written out in full
 * (site.url already includes any basePath).
 */
export function pageMetadata({
  lang,
  path,
  title,
  description,
  absoluteTitle = false,
  section = "tyea",
  image,
  type = "website",
}: PageMetaInput): Metadata {
  const url = absoluteUrl(localePath(lang, path));
  const card = section === "yield" ? YIELD_SHARE_IMAGE : DEFAULT_SHARE_IMAGE;
  const shareImage = image ?? {
    url: absoluteUrl(card.path),
    width: card.width,
    height: card.height,
    alt: card.alt,
  };
  const fullTitle = absoluteTitle ? title : `${title} · ${section === "yield" ? site.seriesLockup : site.name}`;
  return {
    title: { absolute: fullTitle },
    description,
    alternates: {
      canonical: url,
      languages: {
        [HTML_LANG.en]: absoluteUrl(localePath("en", path)),
        [HTML_LANG.zh]: absoluteUrl(localePath("zh", path)),
        "x-default": absoluteUrl(localePath("en", path)),
      },
    },
    openGraph: {
      type: type === "video.episode" ? "video.episode" : type,
      siteName: `${site.org.shortName} · ${site.org.name}`,
      title: fullTitle,
      description,
      url,
      locale: OG_LOCALE[lang],
      alternateLocale: [OG_LOCALE[otherLang(lang)]],
      images: [shareImage],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [{ url: shareImage.url, alt: shareImage.alt }],
    },
  };
}
