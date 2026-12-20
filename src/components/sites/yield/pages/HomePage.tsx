import type { Metadata } from "next";
import { tyeaCopy } from "@/content/copy/tyea";
import type { Lang } from "@/lib/i18n";
import { eightBitMoneyJsonLd, jsonLdScript, organizationJsonLd, seriesJsonLd, websiteJsonLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/seo";
import { GetInvolved } from "../home/GetInvolved";
import { FollowGroups } from "../tyea/FollowGroups";
import { SeriesCards } from "../tyea/SeriesCards";
import { TyeaHero } from "../tyea/TyeaHero";
import { WhyTyea } from "../tyea/WhyTyea";

export function homeMetadata(lang: Lang): Metadata {
  const c = tyeaCopy[lang].meta;
  return pageMetadata({ lang, path: "/", title: c.title, description: c.description, absoluteTitle: true });
}

/**
 * Home: TYEA, the organisation (the brief, §6). Hero → the two series as
 * equal cards → why TYEA → get involved → every social account, grouped by
 * series. YIELD's own landing page is /yield/ (YieldPage).
 */
export function HomePage({ lang }: { lang: Lang }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(websiteJsonLd(), organizationJsonLd(lang), seriesJsonLd(lang), eightBitMoneyJsonLd(lang)),
        }}
      />
      <TyeaHero lang={lang} />
      <SeriesCards lang={lang} />
      <WhyTyea lang={lang} />
      <GetInvolved lang={lang} />
      <FollowGroups lang={lang} />
    </>
  );
}
