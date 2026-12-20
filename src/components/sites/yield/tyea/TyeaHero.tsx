import type { CSSProperties } from "react";
import { commonCopy } from "@/content/copy/common";
import { tyeaCopy } from "@/content/copy/tyea";
import { journeyPlaces } from "@/lib/globe-places";
import { HTML_LANG, ROUTES, localePath, otherLang, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { WordChunks } from "../home/a/WordChunks";
import styles from "../home/a/hero.module.css";
import { ButtonLink } from "../ui/primitives";
import { HeroGlobe } from "./HeroGlobe";
import { HeroLogo } from "./HeroLogo";
import { OpeningIntro } from "./OpeningIntro";
import motion from "./tyea.module.css";

/** Stagger index for a rising headline line. */
const rise = (i: number) => ({ "--i": i }) as CSSProperties;
/** Delay for a fading block. */
const after = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

/**
 * TYEA home hero: TYEA's logo (on the first visit of a session the
 * opening builds its "e" in the middle of the screen, drops of orange
 * setting into a book, a pencil and a book that melt into the three bars,
 * and lands it here: OpeningIntro), both taglines, the one line
 * on the mission and two equal links, one per series. No photo here: the
 * series cards right below carry the pictures, side by side as equals.
 *
 * Beside the text, a dotted globe centred on Taiwan (HeroGlobe): it turns
 * slowly by itself, can be dragged or turned with the arrow keys, and
 * Taiwan's dot is orange like the logo's bars (never text). On wide
 * screens it sits under the text at the top right; the words marked
 * data-globe-avoid keep its dots off themselves, so nothing is covered.
 * Layout and pointer rules: globe.css. Without JavaScript there is no globe
 * and the hero reads as it always did.
 *
 * Same load-in motion as YIELD's hero (hero.module.css): the lines rise out
 * of their masks, transform only. On scroll the hero lifts and dims as it
 * leaves the screen (.fx-hero-out, CSS only; it starts once a quarter of the
 * hero has left the screen, so nothing is faded on load); the globe dims
 * with it and, with a mouse, drifts a little slower than the page. The two
 * links lean toward the pointer (data-magnetic, on a wrapper so the button's
 * own transitions stay untouched).
 */
export function TyeaHero({ lang }: { lang: Lang }) {
  const c = tyeaCopy[lang].hero;
  const taglines = commonCopy[lang].tagline;
  const other = otherLang(lang);
  const taglineType = (l: Lang) => (l === "zh" ? "tracking-[0.01em] leading-[1.2]" : "tracking-[-0.035em] leading-[1.02]");

  return (
    <section aria-labelledby="home-title" data-globe-scope="" className={cn(styles.hero, motion.hero, "relative")}>
      <OpeningIntro />
      <div
        data-hero-text=""
        className={cn("y-container fx-hero-out flex flex-col gap-12 pt-6 pb-2 sm:gap-16 sm:pt-8 lg:pt-9", motion.heroOut)}
      >
        <p
          data-globe-avoid="text"
          className={cn("y-label flex flex-wrap items-center gap-x-2 gap-y-1 text-muted-ink", styles.fade)}
          style={after(80)}
        >
          <span>{c.kicker[0]}</span>
          <span aria-hidden="true" className="opacity-50">
            ·
          </span>
          <span>{c.kicker[1]}</span>
        </p>

        <div className="flex flex-col">
          {/* "TYEA Taiwan Youth Economics Academy" is English on both versions. The
              opening's "e" lands on this logo (OpeningIntro); its letters are read as "TYEA". The
              by-line sits on the letters' baseline: the y's tail hangs 27% of the
              logo's height (14% of its width) below it. */}
          <h1
            id="home-title"
            lang={lang === "zh" ? HTML_LANG.en : undefined}
            className="flex flex-wrap items-end gap-x-[clamp(0.75rem,2vw,1.75rem)] gap-y-3 font-display font-bold [--logo-w:clamp(13rem,min(3rem+30vw,52svh),36rem)]"
          >
            <span className="sr-only">TYEA </span>
            <span data-globe-avoid="" className="block w-[var(--logo-w)] shrink-0">
              <HeroLogo />
            </span>
            <span className="block pb-[calc(var(--logo-w)*0.135)]" data-globe-avoid="text">
              <span className={styles.mask}>
                <span
                  className={cn(
                    styles.line,
                    "font-sans text-[clamp(1.125rem,0.7rem+1.25vw,2rem)] font-medium tracking-[-0.01em] text-muted-ink",
                  )}
                  style={rise(1)}
                >
                  {c.byLine}
                </span>
              </span>
            </span>
          </h1>

          <div className="mt-8 grid gap-8 sm:mt-10 lg:grid-cols-12 lg:items-end lg:gap-x-[var(--gutter)]">
            <div data-globe-avoid="text" className="flex flex-col gap-2 sm:gap-3 lg:col-span-7">
              <p
                lang={HTML_LANG[lang]}
                className={cn(
                  "font-display text-[clamp(1.75rem,0.95rem+2.5vw,3.25rem)] font-bold text-espresso",
                  taglineType(lang),
                )}
              >
                <span className={styles.mask}>
                  <span className={styles.line} style={rise(2)}>
                    {taglines[lang]}
                  </span>
                </span>
              </p>
              <p
                lang={HTML_LANG[other]}
                className={cn(
                  "font-display text-[clamp(1.375rem,0.95rem+1.45vw,2.25rem)] font-bold text-muted-ink",
                  taglineType(other),
                )}
              >
                <span className={styles.mask}>
                  <span className={styles.line} style={rise(3)}>
                    {taglines[other]}
                  </span>
                </span>
              </p>
            </div>

            <div className={cn("flex flex-col gap-6 lg:col-span-5", styles.fade)} style={after(520)}>
              <p
                data-globe-avoid="text"
                data-hero-mission=""
                className={cn("max-w-[34rem] text-[1.0625rem] leading-[1.55] sm:text-lg", lang === "zh" && "break-keep")}
              >
                {lang === "zh" ? <WordChunks text={c.mission} /> : c.mission}
              </p>
              {/* From sm up, 1rem between the links (not 0.625rem); a pull of at most
                  6px (data-magnetic-max) keeps a gap even at the narrower spacing.
                  Phones keep the old spacing (and line breaks). */}
              <div className="flex flex-wrap gap-2.5 sm:gap-x-4">
                <span data-magnetic="0.15" data-magnetic-max="6" data-globe-avoid="" className="flex">
                  <ButtonLink href={localePath(lang, ROUTES.yield)} variant="outline" arrow="right">
                    {c.exploreYield}
                  </ButtonLink>
                </span>
                <span data-magnetic="0.15" data-magnetic-max="6" data-globe-avoid="" className="flex">
                  <ButtonLink href={localePath(lang, ROUTES.eightBitMoney)} variant="outline" arrow="right">
                    {c.exploreEightBit}
                  </ButtonLink>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <HeroGlobe
        className="fx-hero-out"
        words={{ ...c.globe, cursor: commonCopy[lang].cursor.drag }}
        places={journeyPlaces(lang)}
        journey={c.journey}
        lang={lang}
      />
    </section>
  );
}
