import type { Metadata } from "next";
import { tyeaCopy } from "@/content/copy/tyea";
import { asset } from "@/lib/assets";
import { HTML_LANG, ROUTES, localePath, type Lang } from "@/lib/i18n";
import { eightBitMoneyJsonLd, jsonLdScript, organizationJsonLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import styles from "../eightbit/eightbit.module.css";
import { FeaturedStrip } from "../eightbit/FeaturedStrip";
import { HowItsMade } from "../eightbit/HowItsMade";
import { PixelHero } from "../eightbit/PixelHero";
import { pixelFont } from "../eightbit/pixelFont";
import { Skyline } from "../eightbit/Skyline";
import { Ticker } from "../eightbit/Ticker";
import { Rich } from "../inner/Rich";
import { ButtonLink } from "../ui/primitives";

export function eightBitMoneyMetadata(lang: Lang): Metadata {
  const c = tyeaCopy[lang].eightBitPage.meta;
  return pageMetadata({ lang, path: ROUTES.eightBitMoney, title: c.title, description: c.description });
}

/**
 * 8.bit.money, TYEA's second series (the brief, §3 and §6): what it is, who
 * it's for and how often → featured videos with their real covers
 * (src/content/8bitmoney-featured.json) → how it's made → YIELD.
 *
 * The whole page takes the series' own look, from its videos: night sky,
 * pixel type, the ticker band and the pixel city (eightbit.module.css).
 * `data-theme="8bit"` also turns the shared header, menu and footer to the
 * same night (SiteHeader, globals.css). Body text stays Inter in cream.
 */
export function EightBitMoneyPage({ lang }: { lang: Lang }) {
  const c = tyeaCopy[lang].eightBitPage;
  const tickerText = site.eightBitMoney.name;

  return (
    <div data-theme="8bit" data-paused="false" className={cn(styles.page, pixelFont.variable)}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(organizationJsonLd(lang), eightBitMoneyJsonLd(lang)) }}
      />

      <PixelHero lang={lang} />
      <Ticker text={tickerText} />
      <FeaturedStrip lang={lang} />
      <HowItsMade lang={lang} />

      {/* The YIELD logo file only ever sits on cream (brand rule): a cream
          box with pixel corners, like a door to the other series. */}
      <section aria-labelledby="eightbit-also" className="pb-[var(--section-y)]">
        <div className="y-container">
          <div className={styles.portal} data-reveal data-reveal-fx="pop">
            <div
              className={cn(
                styles.portalBox,
                "grid gap-8 bg-cream p-6 text-espresso sm:p-8 md:grid-cols-12 md:items-center md:gap-x-[var(--gutter)] md:p-10",
              )}
            >
              <div className="flex items-start gap-5 md:col-span-8">
                {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-optimised file */}
                <img
                  src={asset("/sites/yield/brand/logo-mark-160.webp")}
                  width={72}
                  height={72}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="size-[72px] shrink-0"
                />
                <div className="flex flex-col gap-2">
                  <p className="y-label text-muted-ink">{c.alsoFrom.eyebrow}</p>
                  <h2
                    id="eightbit-also"
                    lang={HTML_LANG.en}
                    className="font-display text-[clamp(2rem,1.5rem+1.5vw,2.75rem)] leading-none font-bold tracking-[-0.04em]"
                  >
                    {site.seriesName}
                  </h2>
                  <p className="max-w-[34rem] text-[1rem] leading-relaxed text-muted-ink">
                    <Rich text={c.alsoFrom.body} lang={lang} />
                  </p>
                </div>
              </div>
              <div className="md:col-span-4 md:justify-self-end">
                <ButtonLink
                  href={localePath(lang, ROUTES.yield)}
                  variant="solid"
                  arrow="right"
                  className="[--focus-ring:var(--color-espresso)]"
                >
                  {c.alsoFrom.cta}
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Ticker text={tickerText} reverse />
      <div className={styles.cityEnd}>
        <Skyline seed={23} />
      </div>
    </div>
  );
}
