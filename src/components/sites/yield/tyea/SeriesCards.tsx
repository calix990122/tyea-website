import type { CSSProperties, ReactNode } from "react";
import { commonCopy } from "@/content/copy/common";
import { tyeaCopy, type SeriesCopy } from "@/content/copy/tyea";
import { asset } from "@/lib/assets";
import { HTML_LANG, ROUTES, localePath, type Lang } from "@/lib/i18n";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Rich } from "../inner/Rich";
import { ArrowRight, ArrowUpRight } from "../ui/Icons";
import { RollText, SmartLink } from "../ui/primitives";
import { SectionHeader } from "../ui/SectionHeader";
import { VideoScope } from "../ui/VideoScope";
import motion from "./tyea.module.css";

type Row = { label: string; href: string };

/** Stagger offset for one card's reveals (the second card follows the first). */
const after = (ms: number) => ({ "--reveal-delay": `${ms}ms` }) as CSSProperties;

function CardLinks({
  rows,
  rule,
  newTab,
  lang,
  delay,
}: {
  rows: Row[];
  rule: string;
  newTab: string;
  lang: Lang;
  delay: number;
}) {
  return (
    // The rows come in one after the other; the closing rule sits on the last
    // row (not on the list), so it travels with it.
    <ul data-reveal data-reveal-fx="stagger" style={after(delay)}>
      {rows.map((row) => (
        <li key={row.href} className={cn("border-t last:border-b", rule)}>
          <SmartLink
            href={row.href}
            newTabLabel={newTab}
            className="group flex min-h-[3.25rem] items-center justify-between gap-4 py-2.5 text-[clamp(1.0625rem,1rem+0.3vw,1.25rem)] leading-snug tracking-[-0.01em]"
          >
            <RollText>
              <Rich text={row.label} lang={lang} />
            </RollText>
            {row.href.startsWith("http") ? (
              <ArrowUpRight size={20} className="y-arrow shrink-0" />
            ) : (
              <ArrowRight size={20} className="y-arrow shrink-0" />
            )}
          </SmartLink>
        </li>
      ))}
    </ul>
  );
}

/**
 * One series: its logo on top, name, its one line, a short text, three facts, two links.
 *
 * Motion (src/app/motion.css, tyea.module.css): the logo's panel opens from a
 * rounded inset as it scrolls in (data-reveal-fx="clip"), the logo tile rises
 * into it, then the text and the link rows come in one after another. While
 * the card crosses the screen the tile drifts a little against the scroll
 * (.fx-drift). With a mouse, hovering the card zooms the panel (.fx-zoom;
 * focus in the card does the same) and lifts the tile (YIELD: a soft lift;
 * 8.bit.money: a hard-shadow pixel hop, like its video covers), a soft light
 * follows the pointer (data-spotlight) and a "View" label follows it over the
 * panel (data-cursor). Hover and keyboard focus also fade in a few muted
 * seconds of the series' own film behind the tile, dimmed so the tile stays
 * the picture (mouse and trackpad only; nothing plays on touch screens,
 * under reduced motion or with Save-Data, and nothing downloads before).
 *
 * Both frames clip with overflow: clip, not hidden: a hidden box becomes the
 * scroll container of the drift's view() timeline, which then never moves.
 * A clipping box is not a scroll container, so its automatic minimum height
 * is its content's: min-h-0 keeps the panel at 16:9.
 *
 * The panel links to the series page too. It is a second way to the same
 * page as the first row, and the series name is right below it, so it is
 * left out of the tab order and hidden from screen readers (the logo is
 * alt=""); keyboard and screen reader users have the row.
 */
function SeriesCard({
  id,
  name,
  copy,
  media,
  rows,
  tone,
  lang,
  delay = 0,
}: {
  id: string;
  name: string;
  copy: SeriesCopy;
  media: ReactNode;
  rows: Row[];
  tone: "sand" | "px";
  lang: Lang;
  /** ms added to every reveal in this card */
  delay?: number;
}) {
  const px = tone === "px";
  const muted = px ? "text-muted-cream" : "text-muted-ink";
  return (
    <article
      aria-labelledby={id}
      data-spotlight
      data-video-host
      // YIELD's card keeps YIELD's own cream and espresso on TYEA's black-and-white pages (globals.css)
      data-brand={px ? undefined : "yield"}
      className={cn(
        "fx-hover flex h-full flex-col overflow-clip rounded-[4px]",
        px ? "y-px" : "bg-sand",
        motion.card,
        px ? motion.navy : motion.sand,
      )}
    >
      <SmartLink
        href={rows[0].href}
        tabIndex={-1}
        aria-hidden
        className="relative block aspect-video min-h-0 overflow-clip"
        data-reveal
        data-reveal-fx="clip"
        data-cursor={commonCopy[lang].cursor.view}
        data-cursor-tone={px ? "light" : undefined}
        style={after(delay)}
      >
        <span className={cn("fx-zoom block size-full", motion.zoom)}>{media}</span>
      </SmartLink>
      <div className="flex flex-1 flex-col justify-between gap-10 p-5 sm:p-6">
        <div className="flex flex-col gap-4" data-reveal data-reveal-fx="stagger" style={after(delay + 80)}>
          <p className={cn("y-label", muted)}>{copy.label}</p>
          <h3
            id={id}
            lang={HTML_LANG.en}
            className="font-display text-[clamp(2.25rem,1.5rem+2.4vw,3.5rem)] leading-[0.95] font-bold tracking-[-0.04em]"
          >
            {name}
          </h3>
          <p className="font-display text-[clamp(1.25rem,1.1rem+0.5vw,1.5rem)] leading-tight font-bold tracking-[-0.02em]">
            {copy.line}
          </p>
          <p className={cn("max-w-[34rem] text-[0.9375rem] leading-relaxed", muted)}>
            <Rich text={copy.body} lang={lang} />
          </p>
          <ul className="flex flex-wrap gap-x-3 gap-y-1 text-sm font-medium">
            {copy.facts.map((fact, i) => (
              <li key={fact} className="flex items-center gap-3">
                {i > 0 ? (
                  <span aria-hidden="true" className="opacity-50">
                    ·
                  </span>
                ) : null}
                <span>
                  <Rich text={fact} lang={lang} />
                </span>
              </li>
            ))}
          </ul>
        </div>
        <CardLinks
          rows={rows}
          rule={px ? "border-cream/25" : "border-line-strong/45"}
          newTab={commonCopy[lang].opensInNewTab}
          lang={lang}
          delay={delay + 160}
        />
      </div>
    </article>
  );
}

/** A few seconds of each series' own film, 16:9: the opening titles of YIELD, a scene from an 8.bit.money video. */
const PREVIEW = {
  sand: "/sites/yield/video/card-yield.mp4",
  px: "/sites/yield/video/card-8bit.mp4",
} as const;

/**
 * A series' logo as a square tile, centred on a panel in the series' own look:
 * YIELD's logo (cream, terracotta, espresso) on a cream-to-sand glow;
 * 8.bit.money's profile picture (a pixel gold coin) in a hard black pixel
 * frame on the navy night sky of its videos. Behind the tile, the series'
 * film waits (see SeriesCard); its file is only named once it plays.
 */
function LogoTile({ tone }: { tone: "sand" | "px" }) {
  const px = tone === "px";
  return (
    <span className={motion.field}>
      {/* The panel's ground, a far layer: it glides a little slower than the
          page (motion/dom/depth.ts), behind the tile, which drifts the other way. */}
      <span aria-hidden="true" data-speed="0.9" className={cn(motion.art, px ? motion.fieldPx : motion.fieldSand)} />
      <span data-video="hover" className={cn(motion.preview, px ? motion.previewPx : motion.previewSand)}>
        <video muted loop playsInline preload="none" tabIndex={-1} disablePictureInPicture disableRemotePlayback>
          <source data-src={asset(PREVIEW[tone])} type="video/mp4" />
        </video>
      </span>
      <span className={cn("fx-drift", motion.drift)}>
        <span className={cn(motion.tileIn, px && motion.tileInPx)}>
          <span className={cn(motion.tile, px ? motion.tilePx : motion.tileSand)}>
            {px ? (
              // eslint-disable-next-line @next/next/no-img-element -- static export, pre-optimised file
              <img
                src={asset("/sites/yield/8bit/8bit-money-profile.webp")}
                width={1080}
                height={1080}
                alt=""
                loading="lazy"
                decoding="async"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element -- static export, pre-optimised file
              <img
                src={asset("/sites/yield/brand/logo-mark-320.webp")}
                srcSet={`${asset("/sites/yield/brand/logo-mark-320.webp")} 320w, ${asset("/sites/yield/brand/logo-mark-640.webp")} 640w`}
                sizes="(min-width: 1024px) 17vw, 34vw"
                width={640}
                height={640}
                alt=""
                loading="lazy"
                decoding="async"
              />
            )}
          </span>
        </span>
      </span>
    </span>
  );
}

/**
 * TYEA's two series side by side, the same size and weight (the brief:
 * "shown as equals"), with the same motion: each card leads with the series'
 * own logo, YIELD's on sand and 8.bit.money's profile picture on the navy of
 * its videos. Used on the home page and the About page.
 */
export function SeriesCards({ lang, id = "series" }: { lang: Lang; id?: string }) {
  const c = tyeaCopy[lang].series;

  return (
    <section aria-labelledby={`${id}-title`} className="py-[var(--section-y)]">
      <div className="y-container">
        <SectionHeader
          id={`${id}-title`}
          eyebrow={[c.eyebrow]}
          title={c.title}
          intro={
            // fades up after the title's words have risen
            <span className="block" data-reveal style={after(200)}>
              <Rich text={c.intro} lang={lang} />
            </span>
          }
        />
        <VideoScope className="mt-10 grid gap-2.5 lg:grid-cols-2">
          <SeriesCard
            id={`${id}-yield`}
            name={site.seriesName}
            copy={c.yield}
            media={<LogoTile tone="sand" />}
            tone="sand"
            lang={lang}
            rows={[
              { label: c.yield.explore, href: localePath(lang, ROUTES.yield) },
              { label: c.yield.second, href: localePath(lang, ROUTES.episodes) },
            ]}
          />
          <SeriesCard
            id={`${id}-8bit`}
            name={site.eightBitMoney.name}
            copy={c.eightBit}
            media={<LogoTile tone="px" />}
            tone="px"
            lang={lang}
            delay={120}
            rows={[
              { label: c.eightBit.explore, href: localePath(lang, ROUTES.eightBitMoney) },
              { label: c.eightBit.second, href: site.eightBitMoney.url },
            ]}
          />
        </VideoScope>
      </div>
    </section>
  );
}
