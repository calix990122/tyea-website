import Link from "next/link";
import type { CSSProperties } from "react";
import { commonCopy } from "@/content/copy/common";
import { homeACopy } from "@/content/copy/home-a";
import {
  episodeLabel,
  episodeThumbnail,
  formatDate,
  formatRuntime,
  getLatestEpisode,
} from "@/lib/episodes";
import { HTML_LANG, ROUTES, localePath, otherLang, type Lang } from "@/lib/i18n";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { EpisodeHeadline } from "../episode/EpisodeHeadline";
import { ArrowRight } from "../ui/Icons";
import { CardCta, Eyebrow, RollText } from "../ui/primitives";
import { joinZh } from "../inner/guestLine";
import { Rich } from "../inner/Rich";
import { WordChunks } from "./a/WordChunks";
import styles from "./a/hero.module.css";

/** Stagger index for a rising headline line. */
const rise = (i: number) => ({ "--i": i }) as CSSProperties;
/** Delay for a fading block. */
const after = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

/**
 * Home hero (reference vp-00: h1 bottom-left and a CTA card bottom-right over
 * a full-bleed picture). Here the h1 is the YIELD wordmark with both
 * taglines, and the picture is the latest episode's 16:9 thumbnail: right
 * column on desktop, after the text on phones. The terracotta card is the
 * only accent on this screen. On desktop the whole hero, CTA card included,
 * fits the first screen down to laptop windows about 600px tall (see
 * hero.module.css).
 */
export function HomeHero({ lang }: { lang: Lang }) {
  const c = homeACopy[lang].hero;
  const taglines = commonCopy[lang].tagline;
  const other = otherLang(lang);
  const latest = getLatestEpisode();
  const thumb = latest ? episodeThumbnail(latest) : null;
  const latestHref = latest ? localePath(lang, ROUTES.episode(latest.slug)) : localePath(lang, ROUTES.episodes);
  const taglineType = (l: Lang) => (l === "zh" ? "tracking-[0.01em] leading-[1.2]" : "tracking-[-0.035em] leading-[1.02]");

  return (
    <section aria-labelledby="home-title" className={cn(styles.hero, "relative")}>
      <div
        className={cn(
          "y-container grid min-h-[calc(100svh-var(--header-h)-2.75rem)] gap-x-[var(--gutter)] gap-y-10 pt-6 pb-[var(--gutter)] sm:pt-8 lg:grid-cols-12 lg:pt-9",
          styles.grid,
        )}
      >
        {/* Left: eyebrow at the top, the wordmark block at the bottom (reference h1 position). */}
        <div className={cn("flex flex-col justify-between gap-10 sm:gap-14 lg:col-span-7", styles.copy)}>
          {/* Same look as Eyebrow, but on phones the two parts stack instead of wrapping after the dot. */}
          <p
            className={cn(
              "y-label flex flex-col gap-y-1 text-muted-ink sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-2",
              styles.fade,
            )}
            style={after(80)}
          >
            <span lang={HTML_LANG.en}>{site.org.name}</span>
            <span aria-hidden="true" className="hidden opacity-50 sm:inline">
              ·
            </span>
            <span>{c.kicker}</span>
          </p>

          <div className="flex flex-col">
            {/* Wordmark and taglines lift and dim as they leave the top of the screen (fx-hero-out, scroll-linked).
                The one-liner below stays put, so text still being read never fades. */}
            <div className="fx-hero-out">
              {/* "YIELD by TYEA" is English on both versions. */}
              <h1
                id="home-title"
                lang={lang === "zh" ? HTML_LANG.en : undefined}
                className="flex flex-wrap items-baseline gap-x-[clamp(0.75rem,2vw,1.75rem)] font-display font-bold"
              >
                <span className={styles.mask}>
                  <span className={cn(styles.line, styles.wordmark)} style={rise(0)}>
                    YIELD
                  </span>
                </span>{" "}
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
              </h1>

              <div className={cn("mt-7 flex flex-col gap-2 sm:mt-9 sm:gap-3", styles.taglines)}>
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
            </div>

            <p
              className={cn(
                "mt-7 max-w-[36rem] text-[1.0625rem] leading-[1.55] sm:mt-9 sm:text-lg lg:text-[1.1875rem]",
                lang === "zh" && "break-keep",
                styles.oneLine,
                styles.fade,
              )}
              style={after(520)}
            >
              {lang === "zh" ? <WordChunks text={c.oneLine} /> : <Rich text={c.oneLine} />}
            </p>

            <div className={cn("mt-5", styles.fade)} style={after(620)}>
              <Link
                href={localePath(lang, ROUTES.episodes)}
                className="inline-flex min-h-11 items-center gap-2 border-b border-espresso/25 font-display text-[0.9375rem] font-semibold transition-colors duration-300 hover:border-espresso"
              >
                <RollText>{c.allEpisodes}</RollText>
                <ArrowRight className="y-arrow" size={18} />
              </Link>
            </div>
          </div>
        </div>

        {/* Right: the latest episode's picture on top, the CTA card at the bottom (reference CTA position).
            The CTA comes first in the DOM so phones see it straight after the text. From lg the picture
            is moved above it (order-first); its headline link goes to the same page as the CTA, so it is
            kept out of the tab order and focus doesn't jump back up the screen. */}
        <div className={cn("flex flex-col justify-between gap-8 lg:col-span-5", styles.side)}>
          <div className={cn("sm:w-[min(100%,24rem)] lg:w-[min(100%,22rem)] lg:self-end", styles.fade)} style={after(760)}>
            <CardCta
              href={latestHref}
              variant="accent"
              label={latest ? c.watchLatest : c.allEpisodes}
              meta={latest ? `${episodeLabel(latest)} · ${formatRuntime(latest.duration, lang)}` : undefined}
              /* From lg: label and meta top-left, arrow bottom-right in one row, about the reference card's height. */
              className="min-h-[8.25rem] w-full lg:min-h-24 lg:flex-row lg:items-end lg:gap-4"
            />
          </div>

          {latest && thumb ? (
            <figure
              className={cn("group relative flex flex-col gap-5 lg:order-first", styles.figure)}
              data-cursor={commonCopy[lang].cursor.watch}
            >
              {/* overflow-clip, not overflow-hidden: a hidden box is a scroll container, and the
                  scroll push-in (view()) would follow it instead of the page and never move. */}
              <div className="relative aspect-video overflow-clip rounded-[4px] bg-sand">
                {/* Three layers, one property each: load-in settle (transform), scroll push-in (scale), hover zoom (scale, on the img). */}
                <span className={cn("block size-full", styles.media)}>
                  <span className={cn("block size-full", styles.pushIn)}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-optimised file */}
                    <img
                      src={thumb.src}
                      srcSet={thumb.srcSet}
                      sizes={thumb.srcSet ? "(min-width: 1024px) 40vw, 94vw" : undefined}
                      width={thumb.width}
                      height={thumb.height}
                      alt=""
                      loading="eager"
                      fetchPriority="high"
                      decoding="async"
                      className="size-full object-cover transition-transform duration-[900ms] ease-[var(--ease-out-quart)] group-hover:scale-[1.04]"
                    />
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="absolute top-3 right-3 grid size-10 place-items-center rounded-[4px] bg-espresso text-cream opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                >
                  <ArrowRight
                    size={18}
                    className="-translate-x-1 group-hover:translate-x-0 motion-safe:transition-[translate] motion-safe:duration-500 motion-safe:ease-[var(--ease-out-quart)]"
                  />
                </span>
              </div>

              <figcaption className={cn("flex flex-col gap-2.5", styles.caption, styles.fadeIn)} style={after(420)}>
                <Eyebrow
                  items={[
                    c.latestLabel,
                    episodeLabel(latest),
                    ...(latest.publishedAt ? [formatDate(latest.publishedAt, lang)] : []),
                  ]}
                  className="text-muted-ink"
                />
                <p className={cn("y-h3 leading-[1.3]", styles.headline)}>
                  {/* The whole picture is clickable (::after); keyboard users reach the same page through the CTA card. */}
                  <Link
                    href={latestHref}
                    tabIndex={-1}
                    className="after:absolute after:inset-0 after:content-['']"
                  >
                    <EpisodeHeadline ep={latest} lang={lang} />
                  </Link>
                </p>
                {lang === "zh" ? (
                  <p
                    lang={HTML_LANG.en}
                    className={cn("text-[0.9375rem] leading-snug text-muted-ink", styles.enTitle)}
                  >
                    <Rich text={latest.title.en} />
                  </p>
                ) : null}
                <p className={cn("flex flex-wrap items-baseline gap-x-2 text-[0.9375rem] leading-snug", styles.guest)}>
                  <span className="font-semibold">
                    {lang === "zh" ? (
                      <>
                        {latest.guest.name.zh} <span lang={HTML_LANG.en}>{latest.guest.name.en}</span>
                      </>
                    ) : (
                      <>
                        {latest.guest.name.en} <span lang={HTML_LANG.zh}>{latest.guest.name.zh}</span>
                      </>
                    )}
                  </span>{" "}
                  <span className="text-muted-ink">
                    {lang === "zh"
                      ? joinZh([latest.guest.org.zh, latest.guest.role.zh])
                      : `${latest.guest.role.en}, ${latest.guest.org.en}`}
                  </span>
                </p>
              </figcaption>
            </figure>
          ) : null}
        </div>
      </div>
    </section>
  );
}
