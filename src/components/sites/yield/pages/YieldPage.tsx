import type { Metadata } from "next";
import { ROUTES, type Lang } from "@/lib/i18n";
import { jsonLdScript, organizationJsonLd, seriesJsonLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/seo";
import { EpisodesRail } from "../home/EpisodesRail";
import { HomeFaq } from "../home/Faq";
import { FilmBand } from "../home/FilmBand";
import { GetInvolved } from "../home/GetInvolved";
import { Glance } from "../home/Glance";
import { HomeHero } from "../home/Hero";
import { Platforms } from "../home/Platforms";
import { ProcessDial } from "../home/ProcessDial";
import { ShortsRail } from "../home/ShortsRail";
import { TopicsTable } from "../home/TopicsTable";
import { WhyScene } from "../home/WhyScene";
import { ClosingCta } from "../sections/ClosingCta";
import { YieldTheme } from "../chrome/YieldTheme";

const META: Record<Lang, { title: string; description: string }> = {
  en: {
    title: "YIELD by TYEA · Money lessons school skips.",
    description:
      "YIELD by TYEA (Taiwan Youth Economics Academy): free interviews with finance and business professionals on the money lessons school skips. EN + 繁中 subtitles.",
  },
  zh: {
    title: "YIELD by TYEA · 學校沒教的理財課",
    description:
      "YIELD by TYEA（Taiwan Youth Economics Academy）的免費訪談：金融與商業專業人士聊學校沒教的理財課，附中英雙語字幕。",
  },
};

export function yieldMetadata(lang: Lang): Metadata {
  return pageMetadata({
    lang,
    path: ROUTES.yield,
    title: META[lang].title,
    description: META[lang].description,
    absoluteTitle: true,
    section: "yield",
  });
}

/**
 * YIELD's landing page (/yield/): TYEA's interview series. Section order
 * mirrors the reference homepage:
 * hero → pinned statement → carousel → glance → ruled table → pinned dial →
 * tile grid → news-style rail → support cards → FAQ → closing band.
 */
export function YieldPage({ lang }: { lang: Lang }) {
  return (
    <>
      <YieldTheme />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(organizationJsonLd(lang), seriesJsonLd(lang)) }}
      />
      <HomeHero lang={lang} />
      <FilmBand lang={lang} />
      <WhyScene lang={lang} />
      <EpisodesRail lang={lang} />
      <Glance lang={lang} />
      <TopicsTable lang={lang} />
      <ProcessDial lang={lang} />
      <Platforms lang={lang} />
      <ShortsRail lang={lang} />
      <GetInvolved lang={lang} />
      <HomeFaq lang={lang} />
      <ClosingCta lang={lang} variant="contact" />
    </>
  );
}
