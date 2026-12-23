import {
  episodeShareImage,
  getEpisodes,
  isoDuration,
  youtubeEmbedUrl,
  youtubeWatchUrl,
  durationSeconds,
  type Episode,
} from "@/lib/episodes";
import { HTML_LANG, ROUTES, localePath, type Lang } from "@/lib/i18n";
import { absoluteUrl, site } from "@/lib/site";
import { TOPICS } from "@/content/topics";
import { commonCopy } from "@/content/copy/common";

type Json = Record<string, unknown>;

const ORG_ID = `${site.url}/#organization`;
const SERIES_ID = `${site.url}/#yield`;
const EIGHT_BIT_ID = `${site.url}/#8bitmoney`;
const WEBSITE_ID = `${site.url}/#website`;

/**
 * TYEA's founder as a Person: his legal name "Cheng-Hsi Lu", with "Calix Lu"
 * and "呂乘曦" as alternate names (site.json "founder"), so a search for any
 * of them finds the same person.
 */
function founderPerson(): Json {
  return { "@type": "Person", name: site.founder.name, alternateName: site.founder.alternateName };
}

/** ISO 8601 upload time in Taipei time (UTC+8). Midnight when yield-episodes.json has no publishedTime. */
function uploadDate(publishedAt: string, publishedTime?: string | null): string {
  const time = publishedTime ? (publishedTime.length === 5 ? `${publishedTime}:00` : publishedTime) : "00:00:00";
  return `${publishedAt}T${time}+08:00`;
}

/** YIELD's accounts (site.json "links"). */
function yieldSameAs(): string[] {
  const { youtube, instagram, tiktok, threads, linkedin } = site.links;
  return [youtube, instagram, tiktok, threads, linkedin].filter((u): u is string => Boolean(u));
}

/**
 * The site itself, for the home page (/ and /zh/). Search engines read it for
 * the site name shown in results.
 */
export function websiteJsonLd(): Json {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: site.org.name,
    alternateName: site.org.shortName,
    url: absoluteUrl("/"),
    inLanguage: [HTML_LANG.en, HTML_LANG.zh],
    publisher: { "@id": ORG_ID },
  };
}

/**
 * TYEA. No logo: TYEA has no logo file of its own yet (the YIELD mark belongs
 * to the series). Its projects point back here through `publisher`.
 */
export function organizationJsonLd(lang: Lang): Json {
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: site.org.name,
    alternateName: site.org.shortName,
    url: absoluteUrl(localePath(lang, ROUTES.home)),
    description:
      lang === "zh"
        ? "由學生主導的計畫，用兩個免費系列教學校從來不教的個人理財與經濟學：深入訪談金融與商業專業人士的 YIELD，以及每天一支像素風解說短影片的 8.bit.money。"
        : "A student-led initiative teaching the personal finance and economics school never covers, through two free series: YIELD, in-depth interviews with real finance and business professionals, and 8.bit.money, daily pixel-art explainers.",
    founder: founderPerson(),
    // TYEA's accounts are its two series' accounts. No `logo` yet: TYEA has no
    // logo file (README, "TYEA logo"), and YIELD's mark belongs to YIELD.
    sameAs: [...yieldSameAs(), site.eightBitMoney.url],
  };
}

/** Languages spoken in the published episodes ("zh-Hant-TW", "en"): one value, or a list when there are several. */
function seriesLanguages(): string | string[] {
  const langs = [...new Set(getEpisodes().map((ep) => HTML_LANG[ep.language]))];
  if (langs.length === 0) return HTML_LANG.zh;
  return langs.length === 1 ? langs[0] : langs;
}

export function seriesJsonLd(lang: Lang): Json {
  return {
    "@type": "CreativeWorkSeries",
    "@id": SERIES_ID,
    name: site.seriesName,
    alternateName: site.seriesLockup,
    url: absoluteUrl(localePath(lang, ROUTES.yield)),
    image: absoluteUrl("/sites/yield/brand/logo-mark-640.png"),
    description:
      lang === "zh"
        ? "YIELD 是由學生製作的訪談系列，邀請金融與商業領域的專業人士，跟台灣的青少年聊學校沒教的理財與經濟。每一集都附中英雙語字幕。"
        : "YIELD is a student-led interview series that puts finance and business professionals in front of Taiwanese teenagers to teach the money lessons school skips. Every episode has English and Traditional Chinese subtitles.",
    inLanguage: seriesLanguages(),
    isAccessibleForFree: true,
    genre: "Education",
    audience: { "@type": "Audience", audienceType: lang === "zh" ? "台灣 13–20 歲的學生" : "Students aged 13 to 20 in Taiwan" },
    creator: founderPerson(),
    publisher: { "@id": ORG_ID },
    sameAs: yieldSameAs(),
    hasPart: getEpisodes().map((ep) => ({ "@id": `${absoluteUrl(localePath("en", ROUTES.episode(ep.slug)))}#video` })),
  };
}

/** 8.bit.money: short pixel-art videos in English, on Instagram. */
export function eightBitMoneyJsonLd(lang: Lang): Json {
  return {
    "@type": "CreativeWorkSeries",
    "@id": EIGHT_BIT_ID,
    name: site.eightBitMoney.name,
    url: absoluteUrl(localePath(lang, ROUTES.eightBitMoney)),
    description: commonCopy[lang].footer.eightBitBlurb,
    inLanguage: HTML_LANG.en,
    isAccessibleForFree: true,
    genre: "Education",
    image: absoluteUrl("/sites/yield/8bit/8bit-money-profile.png"),
    creator: founderPerson(),
    publisher: { "@id": ORG_ID },
    sameAs: [site.eightBitMoney.url],
  };
}

export function videoJsonLd(ep: Episode, lang: Lang): Json {
  const pageUrl = absoluteUrl(localePath(lang, ROUTES.episode(ep.slug)));
  const total = durationSeconds(ep.duration);
  return {
    "@type": "VideoObject",
    "@id": `${absoluteUrl(localePath("en", ROUTES.episode(ep.slug)))}#video`,
    name: ep.title[lang],
    alternateName: ep.title[lang === "zh" ? "en" : "zh"],
    description: ep.summary[lang],
    thumbnailUrl: [episodeShareImage(ep), `https://i.ytimg.com/vi/${ep.youtubeId}/maxresdefault.jpg`],
    ...(ep.publishedAt ? { uploadDate: uploadDate(ep.publishedAt, ep.publishedTime) } : {}),
    duration: isoDuration(ep.duration),
    embedUrl: youtubeEmbedUrl(ep.youtubeId).replace("autoplay=1&", ""),
    url: pageUrl,
    /* the language spoken in the video (yield-episodes.json "language", "zh" by default) */
    inLanguage: HTML_LANG[ep.language],
    isAccessibleForFree: true,
    position: ep.number,
    isPartOf: { "@id": SERIES_ID },
    publisher: { "@id": ORG_ID },
    contributor: {
      "@type": "Person",
      name: ep.guest.name[lang],
      alternateName: ep.guest.name[lang === "zh" ? "en" : "zh"],
      jobTitle: ep.guest.role[lang],
      worksFor: { "@type": "Organization", name: ep.guest.org[lang] },
    },
    about: ep.topics.map((key) => TOPICS[key].label[lang]),
    hasPart: ep.chapters.map((ch, i) => ({
      "@type": "Clip",
      name: lang === "zh" ? ch.zh : ch.en,
      startOffset: ch.t,
      endOffset: ep.chapters[i + 1]?.t ?? total,
      url: youtubeWatchUrl(ep.youtubeId, ch.t),
    })),
  };
}

/** Serialise a JSON-LD graph for a <script> tag, escaping "<" (see Next.js JSON-LD guide). */
export function jsonLdScript(...nodes: Json[]): string {
  return JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }).replace(/</g, "\\u003c");
}
