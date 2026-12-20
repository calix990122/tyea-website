import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { aboutCopy, founderNote } from "@/content/copy/about";
import { commonCopy } from "@/content/copy/common";
import { asset } from "@/lib/assets";
import {
  episodeLabel,
  formatDate,
  getAllShorts,
  getComingSoonNumber,
  getEpisodes,
  getLatestEpisode,
  type Episode,
} from "@/lib/episodes";
import { HTML_LANG, ROUTES, localePath, type Lang } from "@/lib/i18n";
import { jsonLdScript, organizationJsonLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { AccordionItem } from "../inner/AccordionItem";
import { LitText } from "../inner/LitText";
import { MaskWords } from "../inner/MaskWords";
import { ClauseLines } from "../inner/ClauseLines";
import { Rich } from "../inner/Rich";
import { ZhText } from "../text/ZhText";
import { FadeUp, RiseTitle } from "../inner/RiseTitle";
import { ScrollVar } from "../inner/ScrollVar";
import { StoryTimeline, type TimelineMilestone } from "../inner/StoryTimeline";
import { guestLine } from "../inner/guestLine";
import styles from "../inner/inner.module.css";
import { ClosingCta } from "../sections/ClosingCta";
import { SeriesCards } from "../tyea/SeriesCards";
import { ButtonLink, Eyebrow } from "../ui/primitives";

/*
 * About (reference: novapharm inner/about-*). Order:
 * espresso hero (eyebrow, the yield curve, a centred h1) → the problem, lit
 * word by word, with facts → format accordion → pinned story timeline →
 * founder note, mission and values on espresso → why the name → also from
 * TYEA → closing band.
 *
 * Motion (inner.module.css and the shared vocabulary in src/app/motion.css):
 * hero: the curve draws and the title rises on load; on scroll the drawing
 * drifts away and the title lifts and dims. Section titles rise word by word
 * out of masks. The problem and the mission light up as they are read; the
 * facts' numbers rise. Format rows come in one after another and their "+"
 * turns under the pointer. Story: pinned timeline from lg, items from the
 * side on phones. The founder plate opens from an inset while the mark
 * settles, and leans toward the pointer. Values: each rule draws, then its
 * row comes in from the left. YIELD rises letter by letter.
 */

export function aboutMetadata(lang: Lang): Metadata {
  const c = aboutCopy[lang].meta;
  return pageMetadata({ lang, path: ROUTES.about, title: c.title, description: c.description });
}

const pad = (n: number) => String(n).padStart(2, "0");
const delay = (ms: number) => ({ "--reveal-delay": `${ms}ms` }) as CSSProperties;

/**
 * Decorative "yield curve" (gridlines, a rising curve, one terracotta point).
 * It fills the space between the hero eyebrow and the headline, full bleed,
 * so no line or point ever crosses the text. The drawing stretches to that
 * space (preserveAspectRatio="none", strokes stay 1–2px); the points are
 * HTML placed in % so they stay round.
 */
function YieldCurve() {
  const W = 1440;
  const H = 640;
  const y = (x: number) => 560 - 400 * (1 - Math.exp(-x / 420));
  const points: string[] = [];
  for (let x = 0; x <= W; x += 24) points.push(`${x} ${y(x).toFixed(1)}`);
  const at = (x: number) => ({ left: `${((x / W) * 100).toFixed(3)}%`, top: `${((y(x) / H) * 100).toFixed(3)}%` });
  const dots = [96, 264, 480, 780, 1110];
  const end = 1368;
  return (
    <>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full">
        {[130, 250, 370, 490].map((gy) => (
          <line key={gy} x1={0} x2={W} y1={gy} y2={gy} className={styles.grid} />
        ))}
        {[240, 480, 720, 960, 1200].map((gx) => (
          <line key={gx} x1={gx} x2={gx} y1={0} y2={H} className={styles.grid} />
        ))}
      </svg>
      <div className={styles.curveLayer}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full">
          <path d={`M ${points.join(" L ")}`} className={styles.curve} />
        </svg>
      </div>
      {dots.map((x, i) => (
        <span
          key={x}
          data-dot
          className={styles.curveDot}
          style={{ ...at(x), "--d": `${1.3 + i * 0.16}s` } as CSSProperties}
        />
      ))}
      <span data-dot className={styles.curveEnd} style={{ ...at(end), "--d": "2.5s" } as CSSProperties} />
    </>
  );
}

export function AboutPage({ lang }: { lang: Lang }) {
  const c = aboutCopy[lang];
  const common = commonCopy[lang];
  const episodes = getEpisodes();
  const latest = getLatestEpisode();
  const nextNumber = getComingSoonNumber();
  // Shorts that are on YouTube (one without a YouTube id is not out yet): the
  // facts row and the timeline count the same ones.
  const publishedShorts = getAllShorts();
  const shortsOf = (ep: Episode) => publishedShorts.filter(({ episode }) => episode.slug === ep.slug).length;
  const rich = (items: string[]) => items.map((text) => <Rich key={text} text={text} lang={lang} />);

  const facts = [
    { value: c.facts.startedValue, label: c.facts.started },
    { value: String(episodes.length), label: c.facts.episodes },
    { value: String(publishedShorts.length), label: c.facts.shorts },
    { value: c.facts.agesValue, label: c.facts.ages },
  ];

  const milestones: TimelineMilestone[] = [
    {
      key: "start",
      tick: c.story.startDate,
      big: c.story.startLabel,
      title: c.story.startTitle,
      text: c.story.startText,
    },
    ...[...episodes]
      .sort((a, b) => a.number - b.number)
      .map((ep) => {
        const published = formatDate(ep.publishedAt ?? "", lang);
        return {
          key: ep.slug,
          tick: published,
          big: episodeLabel(ep),
          title: ep.guest.name[lang],
          text: c.story.episodeText({
            who: guestLine(ep.guest, lang),
            recorded: ep.recordedAt ? formatDate(ep.recordedAt, lang) : null,
            published,
            shorts: shortsOf(ep),
          }),
        };
      }),
    ...(nextNumber
      ? [
          {
            key: "next",
            tick: c.story.nextDate,
            big: `EP ${nextNumber}`,
            title: c.story.nextTitle(nextNumber),
            text: c.story.nextText,
          },
        ]
      : []),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(organizationJsonLd(lang)) }}
      />

      {/* ---------- hero ---------- */}
      <section aria-labelledby="about-title" className={cn(styles.heroScene, "y-dark relative overflow-hidden")}>
        <ScrollVar className="y-container relative flex min-h-[calc(100svh_-_var(--header-h)_-_2.75rem)] flex-col pt-8 pb-8 md:pt-10 md:pb-10">
          <FadeUp delay={80}>
            <Eyebrow items={rich(c.hero.eyebrow)} className="text-muted-cream" />
          </FadeUp>
          {/* in the flow between eyebrow and headline (full bleed), so it never sits under the text */}
          <div
            aria-hidden="true"
            className={cn(
              styles.heroArt,
              "pointer-events-none relative left-1/2 my-8 min-h-[12rem] w-screen flex-1 -translate-x-1/2 md:my-10",
            )}
          >
            <YieldCurve />
          </div>
          {/* lifts and dims as the hero leaves (scroll-linked, CSS only) */}
          <div className={cn("fx-hero-out", styles.heroOut)}>
            <RiseTitle
              id="about-title"
              lang={lang}
              lines={c.hero.titleLines}
              delay={120}
              className="y-display mx-auto text-center"
            />
            <FadeUp delay={650} className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between md:mt-14">
              <p lang={lang === "zh" ? HTML_LANG.en : undefined} className="y-label text-muted-cream">
                {site.org.name} ({site.org.shortName})
              </p>
              <p className="font-display text-[1.0625rem] font-bold tracking-[-0.01em] sm:text-right">
                <span lang={HTML_LANG.en} className="inline-block">
                  {common.tagline.en}
                </span>{" "}
                <span lang={HTML_LANG.zh} className="y-zh inline-block">
                  {common.tagline.zh}
                </span>
              </p>
            </FadeUp>
          </div>
        </ScrollVar>
      </section>

      {/* ---------- the problem + facts ---------- */}
      <section aria-labelledby="about-problem" className="y-section">
        <div className="y-container y-grid gap-y-10">
          <div className="col-span-12 md:col-span-4 lg:col-span-3">
            <h2 id="about-problem" className="y-label text-muted-ink md:sticky md:top-[calc(var(--header-h)_+_2rem)]">
              {c.hero.problemLabel}
            </h2>
          </div>
          <div className="col-span-12 flex flex-col gap-16 md:col-span-8 md:gap-24 lg:col-span-9">
            <LitText
              text={c.hero.problem}
              pageLang={lang}
              large
              className="max-w-[56rem] text-[clamp(1.5rem,1.05rem+1.55vw,2.625rem)] leading-[1.22] tracking-[-0.022em] lg:leading-[1.2]"
            />
            <div className="flex flex-col gap-5">
              <p className="y-label text-muted-ink">{c.hero.factsLabel}</p>
              <dl className="grid grid-cols-2 gap-x-[var(--gutter)] border-t border-line lg:grid-cols-4">
                {facts.map((fact, i) => (
                  <div key={fact.label} className="flex flex-col gap-3 border-b border-line py-6 md:py-8">
                    <dt
                      className={cn("order-2 text-[0.9375rem] leading-snug text-pretty text-muted-ink", lang === "zh" && "break-keep")}
                      data-reveal
                      style={delay(160 + i * 90)}
                    >
                      {fact.label}
                    </dt>
                    {/* never split ("13–20"); from lg the four columns are narrow, so the size follows the column.
                        The number rises out of a mask, one fact after another. */}
                    <dd
                      className="y-num order-1 text-[clamp(2.75rem,2rem+2.6vw,4.75rem)] whitespace-nowrap lg:text-[clamp(2.75rem,0.575rem+4.18vw,4.75rem)]"
                      data-reveal
                      data-reveal-fx="mask"
                      style={delay(i * 90)}
                    >
                      <MaskWords text={fact.value} lang={lang} />
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- format (reference: "How we work") ---------- */}
      <section aria-labelledby="about-format" className="y-section border-t border-line">
        <div className="y-container y-grid gap-y-12">
          <div className="col-span-12 flex flex-col items-start gap-6 lg:sticky lg:top-[calc(var(--header-h)_+_2.5rem)] lg:col-span-5 lg:self-start">
            <Eyebrow items={rich([c.format.eyebrow])} className="text-muted-ink" />
            <h2 id="about-format" className="y-h2 max-w-[13ch]" data-reveal data-reveal-fx="mask">
              <MaskWords text={c.format.title} lang={lang} />
            </h2>
            {latest ? (
              <ButtonLink href={localePath(lang, ROUTES.episode(latest.slug))} arrow="right" size="sm" className="mt-2">
                {c.format.cta}
              </ButtonLink>
            ) : null}
          </div>
          {/* the rows come in one after another */}
          <div className="col-span-12 border-t border-line lg:col-span-7" data-reveal data-reveal-fx="stagger">
            {c.format.items.map((item, i) => (
              <AccordionItem key={item.title} name="about-format" title={item.title} defaultOpen={i === 0} lang={lang}>
                <p>
                  <Rich text={item.body} lang={lang} />
                </p>
              </AccordionItem>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- story so far (pinned timeline from lg) ---------- */}
      <div className="border-t border-line">
        <StoryTimeline
          id="about-story"
          eyebrow={c.story.eyebrow}
          title={c.story.title}
          titleWords={<MaskWords text={c.story.title} lang={lang} />}
          milestones={milestones}
          lang={lang}
        />
      </div>

      {/* ---------- founder note, mission, values (espresso) ---------- */}
      <div className="y-dark">
        <section aria-labelledby="about-founder" className="y-section">
          <div className="y-container y-grid gap-y-12">
            <figure
              aria-hidden="true"
              className="col-span-12 flex max-w-[24rem] flex-col gap-4 sm:col-span-6 md:col-span-5 lg:col-span-4"
            >
              {/* The plate opens from a rounded inset while the mark settles from a zoom
                  (reveal "clip zoom"); with a mouse it leans toward the pointer, on a
                  wrapper of its own (tilt and reveal both use transform). */}
              <div data-tilt="5" className="relative rounded-[4px]">
                <div
                  className="grid aspect-[4/3] place-items-center overflow-clip rounded-[4px] bg-cream p-8 sm:aspect-[4/5] sm:p-10"
                  data-reveal
                  data-reveal-fx="clip zoom"
                >
                  {/* With a mouse the mark glides a little slower than the page, a far layer
                      on its plate (motion/dom/depth.ts); the plate's padding is its room. */}
                  <span data-speed="0.93" className="grid place-items-center place-self-stretch">
                    {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-optimised file */}
                    <img
                      src={asset("/sites/yield/brand/logo-mark-320.webp")}
                      width={320}
                      height={320}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="w-[56%] max-w-[13rem] sm:w-[70%]"
                    />
                  </span>
                </div>
                <span className="fx-glare absolute inset-0 rounded-[4px]" />
              </div>
              <figcaption className="y-label text-muted-cream" data-reveal style={delay(240)}>
                {c.founder.plateCaption}
              </figcaption>
            </figure>
            <div className="col-span-12 flex flex-col gap-8 md:col-span-7 lg:col-span-7 lg:col-start-6">
              <div className="flex flex-wrap items-center gap-3">
                <h2 id="about-founder" className="y-label text-muted-cream">
                  {c.founder.eyebrow}
                </h2>
                {!founderNote.approved ? (
                  <span className="y-label rounded-[3px] border border-dashed border-muted-cream/70 px-2.5 py-1.5 text-cream">
                    {c.founder.draftLabel}
                  </span>
                ) : null}
              </div>
              <blockquote className="flex flex-col gap-8">
                {/* a plain fade: the plate beside it is this section's move, and masked words
                    would cost too much layout work on a paragraph this long */}
                <p
                  className={cn(
                    "text-[clamp(1.375rem,1.05rem+1.05vw,2.125rem)] leading-[1.32] tracking-[-0.018em]",
                    lang === "zh" && "break-keep text-pretty",
                  )}
                  data-reveal
                >
                  {/* display-size Chinese breaks between words, not inside them */}
                  {lang === "zh" ? <ZhText text={founderNote.zh.text} /> : <Rich text={founderNote[lang].text} lang={lang} />}
                </p>
                <footer className="flex items-center gap-4" data-reveal data-reveal-fx="left" style={delay(160)}>
                  <span aria-hidden="true" className="h-px w-10 bg-muted-cream/60" />
                  <cite
                    className={cn(
                      "font-display text-[1.0625rem] font-bold not-italic tracking-[-0.01em] text-pretty",
                      lang === "zh" && "break-keep",
                    )}
                  >
                    <Rich text={c.founder.signature} lang={lang} />
                  </cite>
                </footer>
              </blockquote>
            </div>
          </div>
        </section>

        <section aria-labelledby="about-mission" className="pb-[var(--section-y)]">
          <div className="y-container">
            <div className="y-grid gap-y-8 border-t border-line-dark pt-12 md:pt-16">
              <h2 id="about-mission" className="y-label col-span-12 text-muted-cream md:col-span-4 lg:col-span-3">
                {c.mission.eyebrow}
              </h2>
              <LitText
                text={c.mission.text}
                pageLang={lang}
                large
                className="col-span-12 max-w-[60rem] text-[clamp(1.5rem,1.05rem+1.55vw,2.625rem)] leading-[1.22] tracking-[-0.022em] md:col-span-8 lg:col-span-9"
              />
            </div>
          </div>
        </section>

        <section aria-labelledby="about-values" className="pb-[var(--section-y)]">
          <div className="y-container">
            <div className="flex flex-col gap-5">
              <Eyebrow items={rich([c.values.eyebrow])} className="text-muted-cream" />
              <h2 id="about-values" className="y-h2 max-w-[16ch]" data-reveal data-reveal-fx="mask">
                <MaskWords text={c.values.title} lang={lang} />
              </h2>
            </div>
            <ol className="mt-12 border-b border-line-dark md:mt-16">
              {c.values.items.map((value, i) => (
                <li key={value.title} className="relative">
                  <span aria-hidden="true" className={cn(styles.rule, "absolute inset-x-0 top-0 h-px bg-line-dark")} data-reveal style={delay(i * 90)} />
                  {/* after the rule draws, number, title and text come in from the left */}
                  <div
                    className={cn(styles.fromLeft, "y-grid gap-y-4 py-8 md:py-10")}
                    data-reveal
                    data-reveal-fx="stagger"
                    style={delay(160 + i * 90)}
                  >
                    <span className="y-label col-span-12 pt-1.5 text-muted-cream md:col-span-1">{pad(i + 1)}</span>
                    <h3 className="col-span-12 font-display text-[clamp(1.5rem,1.15rem+1vw,2.25rem)] leading-[1.08] font-bold tracking-[-0.03em] md:col-span-5 lg:col-span-4">
                      <ClauseLines text={value.title} lang={lang} />
                    </h3>
                    <p className="y-lead col-span-12 max-w-[38rem] text-muted-cream md:col-span-6 lg:col-span-6 lg:col-start-7">
                      <Rich text={value.body} lang={lang} />
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>

      {/* ---------- why the name ---------- */}
      <section aria-labelledby="about-name" className="y-section">
        <div className="y-container flex flex-col items-center gap-8 text-center md:gap-10">
          <h2 id="about-name" className="y-label text-muted-ink">
            {c.name.eyebrow}
          </h2>
          {/* rises letter by letter out of masks */}
          <p
            aria-hidden="true"
            lang={HTML_LANG.en}
            className="font-display text-[clamp(5rem,2rem+12vw,14rem)] leading-[0.82] font-bold tracking-[-0.06em] whitespace-nowrap"
            data-reveal
            data-reveal-fx="mask"
          >
            <MaskWords text={c.name.word} chars />
          </p>
          <p className="y-lead max-w-[46rem] text-balance" data-reveal style={delay(120)}>
            <Rich text={c.name.text} lang={lang} />
          </p>
        </div>
      </section>

      {/* ---------- the two series ---------- */}
      <SeriesCards lang={lang} id="about-series" />

      <ClosingCta lang={lang} variant="default" />
    </>
  );
}
