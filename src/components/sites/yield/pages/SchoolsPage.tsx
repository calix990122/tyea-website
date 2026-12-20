import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { closingCopy } from "@/content/copy/closing";
import { commonCopy } from "@/content/copy/common";
import { schoolsCopy } from "@/content/copy/schools";
import { TOPICS } from "@/content/topics";
import {
  TOPIC_KEYS,
  episodeHeadline,
  episodeLabel,
  formatRuntime,
  formatTimestamp,
  getEpisodes,
  questionChapters,
  youtubeWatchUrl,
  type Episode,
} from "@/lib/episodes";
import { HTML_LANG, ROUTES, localePath, otherLang, type Lang } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { channel, contactHref } from "@/lib/site";
import { cn } from "@/lib/utils";
import { ContactText } from "../ui/ContactText";
import { WordChunks } from "../home/a/WordChunks";
import { LitText } from "../inner/LitText";
import { ClauseLines } from "../inner/ClauseLines";
import { MaskWords, headerTitle } from "../inner/MaskWords";
import { Rich } from "../inner/Rich";
import { FadeUp, RiseTitle } from "../inner/RiseTitle";
import { ScrollVar } from "../inner/ScrollVar";
import { guestLine } from "../inner/guestLine";
import styles from "../inner/inner.module.css";
import { ClosingCta } from "../sections/ClosingCta";
import { ChapterTitle } from "../text/ChapterText";
import { ArrowRight, ArrowUpRight } from "../ui/Icons";
import { ButtonLink, CardCta, Eyebrow, SmartLink } from "../ui/primitives";
import { SectionHeader } from "../ui/SectionHeader";
import { Tabs } from "../ui/Tabs";

/*
 * For Schools & Teachers (reference: novapharm inner/patients-*). Order:
 * espresso hero (h1 bottom-left, lede + terracotta card bottom-right, real
 * chapter questions drifting behind) → what YIELD offers a class (numbered
 * zigzag statements that light up) → how to use an episode in a lesson
 * (sticky steps + chapter lists per episode) → episodes by topic → band.
 * Partnerships are "being built, Taipei first"; the survey is "planned".
 * Nothing here is signed by Calix (words attributed to him need his approval).
 *
 * Motion (inner.module.css and the shared vocabulary in src/app/motion.css):
 * hero: the question rows glide in, in the direction they drift, and the
 * title rises; on scroll the rows drift apart and the title block lifts and
 * dims. Section titles rise word by word out of masks. The numbered
 * statements come in from their side of the zigzag and light up word by
 * word. The lesson steps come in one after another and the chapter rows
 * slide in from the right after their tabs; under the pointer (or keyboard
 * focus) a row fills with a tint and its arrow points out. Topic rows do the
 * same and their text moves on a little.
 */

export function schoolsMetadata(lang: Lang): Metadata {
  const c = schoolsCopy[lang].meta;
  return pageMetadata({ lang, path: ROUTES.schools, title: c.title, description: c.description });
}

const pad = (n: number) => String(n).padStart(2, "0");
const delay = (ms: number) => ({ "--reveal-delay": `${ms}ms` }) as CSSProperties;

/** One tab: an episode's chapters, each opening YouTube at that moment. */
function EpisodeChapters({ ep, lang }: { ep: Episode; lang: Lang }) {
  const c = schoolsCopy[lang].lesson;
  const other = otherLang(lang);
  const newTab = commonCopy[lang].opensInNewTab;
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p lang={HTML_LANG.zh} className="y-zh font-display text-[1.375rem] leading-snug font-bold break-keep">
          <WordChunks text={episodeHeadline(ep)} />
        </p>
        <p lang={HTML_LANG.en} className="text-[0.9375rem] leading-snug text-muted-ink">
          <Rich text={ep.title.en} />
        </p>
        <p className="pt-1 text-[0.9375rem] font-medium">
          <Rich text={guestLine(ep.guest, lang)} lang={lang} />
        </p>
      </div>
      {/* an episode without chapters yet shows only its title and links */}
      {ep.chapters.length > 0 ? (
        <div className="flex flex-col gap-3">
          <p className="y-label flex justify-between gap-4 text-muted-ink">
            <span>{c.chaptersHeading}</span>
            <span>{formatRuntime(ep.duration, lang)}</span>
          </p>
          <ol className="border-t border-espresso/15">
            {ep.chapters.map((ch, i) => (
              <li key={ch.t} className={styles.chRow} style={{ "--i": i } as CSSProperties}>
                {/* under the pointer or keyboard focus: a cream tint wipes in and the arrow points out */}
                <SmartLink
                  href={youtubeWatchUrl(ep.youtubeId, ch.t)}
                  newTabLabel={newTab}
                  className={cn(
                    styles.tintRow,
                    styles.tintCream,
                    "group grid min-h-12 grid-cols-[3.25rem_minmax(0,1fr)_auto] items-baseline gap-x-3 border-b border-espresso/15 py-3 sm:gap-x-4",
                  )}
                >
                  <span className="font-display text-[0.9375rem] font-semibold text-muted-ink tabular-nums">
                    {formatTimestamp(ch.t)}
                  </span>
                  <span className="flex flex-col gap-0.5">
                    <ChapterTitle text={ch[lang]} textLang={lang} className="leading-snug font-medium" />
                    <ChapterTitle text={ch[other]} textLang={other} className="text-sm leading-snug text-muted-ink" />
                  </span>
                  <ArrowUpRight size={18} className={cn(styles.arrowOut, "self-center")} />
                </SmartLink>
              </li>
            ))}
          </ol>
          <p className="text-sm text-muted-ink">
            <Rich text={c.chapterNote} lang={lang} />
          </p>
        </div>
      ) : null}
      <div className="flex flex-wrap gap-3">
        <ButtonLink href={localePath(lang, ROUTES.episode(ep.slug))} size="sm" arrow="right">
          {c.episodePage}
        </ButtonLink>
        <ButtonLink href={youtubeWatchUrl(ep.youtubeId)} variant="outline" size="sm" arrow="out" newTabLabel={newTab}>
          {c.youtube}
        </ButtonLink>
      </div>
    </div>
  );
}

export function SchoolsPage({ lang }: { lang: Lang }) {
  const c = schoolsCopy[lang];
  const newTab = commonCopy[lang].opensInNewTab;
  const emailHref = contactHref(closingCopy.schools[lang].emailSubject);
  const episodes = getEpisodes();
  const chronological = [...episodes].sort((a, b) => a.number - b.number);
  const rich = (items: string[]) => items.map((text) => <Rich key={text} text={text} lang={lang} />);

  // Real chapter questions (picked on the English title so both languages show the
  // same ones; a question asked in more than one episode appears once).
  const seen = new Set<string>();
  const questions = chronological
    .flatMap((ep) => questionChapters(ep))
    .filter((ch) => (seen.has(ch.zh) ? false : (seen.add(ch.zh), true)))
    .map((ch) => ch[lang]);
  const rowCount = 3;
  const rows = Array.from({ length: rowCount }, (_, r) => questions.filter((_, i) => i % rowCount === r));

  const topics = TOPIC_KEYS.map((key) => ({ key, eps: chronological.filter((ep) => ep.topics.includes(key)) }));
  const covered = topics.filter((t) => t.eps.length > 0);
  const planned = topics.filter((t) => t.eps.length === 0);

  return (
    <>
      {/* ---------- hero (reference: patients hero) ---------- */}
      {/* Short laptop screens (1024 × 768, 1366 × 768, 1280 × 800: lg and at most 820px tall) get
          less padding, smaller question rows and a wider text column, so the h1 and the card
          beside it are whole on the first screen. */}
      <section aria-labelledby="schools-title" className={cn(styles.heroScene, "y-dark relative overflow-hidden")}>
        <ScrollVar className="flex min-h-[calc(100svh_-_var(--header-h)_-_2.75rem)] flex-col justify-between gap-10 pt-8 pb-8 md:gap-12 md:pt-10 md:pb-10 lg:[@media(max-height:51.25rem)]:pt-6 lg:[@media(max-height:51.25rem)]:pb-6">
          <div className="y-container">
            <FadeUp delay={60}>
              <Eyebrow items={rich(c.hero.eyebrow)} className="text-muted-cream" />
            </FadeUp>
          </div>
          {/* in the flow between eyebrow and headline, so it never sits under the text. With a
              mouse it glides a little slower than the page, a far layer (motion/dom/depth.ts):
              it starts in place and sinks by a twentieth of the scroll while the text below
              rises out (fx-hero-out); the two never meet (closest, at 1280 × 800: 12px above
              the lede). */}
          {/* "view": the rows drift while they are on screen (on phones the hero is taller
              than the screen, and its own scroll would move them only once they had left) */}
          <ScrollVar range="view">
            <div
              aria-hidden="true"
              data-speed="0.95"
              className="pointer-events-none flex flex-col gap-[clamp(0.375rem,1.4svh,1rem)] overflow-hidden"
            >
              {rows.map((row, r) => (
                <div
                  key={r}
                  className={cn(
                    styles.driftRow,
                    styles.driftIn,
                    "flex w-max gap-[clamp(2rem,4vw,4.5rem)] font-display text-[clamp(1.5rem,0.9rem+2.4vw,3.5rem)] leading-[1.05] font-bold tracking-[-0.04em] whitespace-nowrap text-line-dark lg:[@media(max-height:51.25rem)]:text-[length:min(clamp(1.5rem,0.9rem+2.4vw,3.5rem),4.4svh)]",
                  )}
                  style={{ "--dir": r % 2 ? -1 : 1, "--x": r % 2 ? "-30%" : "-6%", "--r": r } as CSSProperties}
                >
                  {/* drawn by CSS from data-text: pure decoration, so it is not page text for contrast checks */}
                  {[...row, ...row, ...row].map((q, i) => (
                    <span key={i} lang={HTML_LANG[lang]} data-text={q} className="before:content-[attr(data-text)]" />
                  ))}
                </div>
              ))}
            </div>
          </ScrollVar>
          <div className={cn("fx-hero-out", styles.heroOut, "y-container")}>
            <div className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-x-[var(--gutter)]">
              <RiseTitle
                id="schools-title"
                lang={lang}
                lines={c.hero.titleLines}
                delay={100}
                className="y-h1 lg:col-span-7"
              />
              <FadeUp
                delay={520}
                className="flex flex-col gap-6 lg:col-span-4 lg:col-start-9 lg:[@media(max-height:51.25rem)]:col-span-5 lg:[@media(max-height:51.25rem)]:col-start-8"
              >
                <p className="y-lead text-cream">
                  <Rich text={c.hero.lede} lang={lang} />
                </p>
                <CardCta
                  href={emailHref}
                  variant="accent"
                  label={channel(c.hero.cta)}
                  meta={<ContactText lang={lang} />}
                  className="min-h-[9.5rem]"
                  newTabLabel={newTab}
                />
              </FadeUp>
            </div>
          </div>
        </ScrollVar>
      </section>

      {/* ---------- what YIELD offers a class (reference: patients numbered statements) ---------- */}
      {/* overflow-x-clip: a block still sliding in from the right never widens the page (clip, not
          hidden: no scroll container, so nothing scroll-linked inside is cut off from the page) */}
      <section aria-labelledby="schools-offer" className="y-section overflow-x-clip">
        <div className="y-container">
          <div className="mx-auto flex max-w-[50rem] flex-col items-center gap-5 text-center">
            <Eyebrow items={rich([c.offer.eyebrow])} className="text-muted-ink" />
            <h2 id="schools-offer" className={cn("y-h2", lang === "zh" && "break-keep")} data-reveal data-reveal-fx="mask">
              <MaskWords text={c.offer.title} lang={lang} />
            </h2>
          </div>
          <ol className="mt-16 flex flex-col gap-[clamp(3.5rem,8vw,7.5rem)] md:mt-24">
            {c.offer.blocks.map((block, i) => (
              <li
                key={block.label}
                className={cn(
                  i % 2 === 1 ? styles.fromEnd : styles.fromLeft,
                  "flex flex-col gap-4 md:w-[min(46rem,64%)]",
                  i % 2 === 1 && "md:ml-auto",
                )}
                data-reveal
                data-reveal-fx="stagger"
              >
                <p className="y-label flex items-center gap-3 text-muted-ink">
                  <span>{pad(i + 1)}.</span>
                  <span>
                    <Rich text={block.label} lang={lang} />
                  </span>
                </p>
                <h3 className="font-display text-[clamp(1.5rem,1.15rem+1vw,2.25rem)] leading-[1.08] font-bold tracking-[-0.03em]">
                  <ClauseLines text={block.title} lang={lang} />
                </h3>
                {/* 20px on phones, so not "large text": unlit words stay at 70% (4.5:1) */}
                <LitText
                  text={channel(block.text)}
                  pageLang={lang}
                  className="text-[clamp(1.25rem,1.05rem+0.75vw,1.875rem)] leading-[1.3] tracking-[-0.015em]"
                />
              </li>
            ))}
          </ol>
          <div className="mt-[clamp(5rem,11vw,10rem)] flex flex-col items-center text-center">
            <p
              className="max-w-[24ch] font-display text-[clamp(1.75rem,1.15rem+2vw,3.5rem)] leading-[1.05] font-bold tracking-[-0.035em]"
              data-reveal
              data-reveal-fx="mask"
            >
              <MaskWords text={c.offer.closing} lang={lang} />
            </p>
          </div>
        </div>
      </section>

      {/* ---------- how to use an episode in a lesson (reference: patients split section) ---------- */}
      {/* overflow-x-clip: chapter rows sliding in from the right never widen the page; clip keeps
          the steps column sticky (hidden would make the section a scroll container) */}
      <section aria-labelledby="schools-lesson" className="y-section overflow-x-clip bg-sand">
        <div className="y-container y-grid gap-y-14">
          {/* pinned only on screens tall enough to show the whole column */}
          <div className="col-span-12 flex flex-col gap-8 lg:col-span-5 lg:self-start lg:[@media(min-height:56rem)]:sticky lg:[@media(min-height:56rem)]:top-[calc(var(--header-h)_+_2.5rem)]">
            <div className="flex flex-col gap-5">
              <Eyebrow items={rich([c.lesson.eyebrow])} className="text-muted-ink" />
              <h2 id="schools-lesson" className="y-h2 max-w-[14ch]" data-reveal data-reveal-fx="mask">
                <MaskWords text={c.lesson.title} lang={lang} />
              </h2>
            </div>
            <ol className="flex flex-col border-t border-espresso/15" data-reveal data-reveal-fx="stagger" style={delay(120)}>
              {c.lesson.steps.map((step, i) => (
                <li key={step.title} className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-3 border-b border-espresso/15 py-5">
                  <span className="y-label pt-1.5 text-muted-ink">{pad(i + 1)}</span>
                  <div className="flex flex-col gap-1.5">
                    <h3 className="y-h3">
                      <ClauseLines text={step.title} lang={lang} />
                    </h3>
                    <p className="leading-relaxed text-muted-ink">
                      <Rich text={step.text} lang={lang} />
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <ul className="flex flex-wrap gap-x-6 gap-y-2" data-reveal style={delay(360)}>
              {c.lesson.facts.map((fact) => (
                <li key={fact} className="y-label text-muted-ink">
                  <Rich text={fact} lang={lang} />
                </li>
              ))}
            </ul>
          </div>
          {/* the chapter rows slide in after their tabs (.chapters, .chRow) */}
          <div className={cn(styles.chapters, "col-span-12 lg:col-span-6 lg:col-start-7")} data-reveal style={delay(120)}>
            <Tabs
              label={c.lesson.tabsLabel}
              tabs={episodes.map((ep) => ({
                id: ep.slug,
                label: `${episodeLabel(ep)} · ${ep.guest.name[lang]}`,
                content: <EpisodeChapters ep={ep} lang={lang} />,
              }))}
            />
          </div>
        </div>
      </section>

      {/* ---------- episodes by topic ---------- */}
      <section aria-labelledby="schools-topics" className="y-section">
        <div className="y-container">
          <SectionHeader
            id="schools-topics"
            eyebrow={rich([c.topics.eyebrow])}
            title={headerTitle(c.topics.title, lang)}
            intro={<Rich text={c.topics.intro} lang={lang} />}
          />
          <ul className="mt-12 border-t border-line md:mt-16">
            {covered.map(({ key, eps }, i) => (
              <li key={key} className="y-grid gap-y-5 border-b border-line py-8 md:py-10" data-reveal style={delay(Math.min(i, 4) * 70)}>
                <div className="col-span-12 flex flex-col gap-2 md:col-span-5 lg:col-span-4">
                  <h3 className="y-h3">
                    <Rich text={TOPICS[key].label[lang]} lang={lang} />
                  </h3>
                  <p className="max-w-[30rem] text-[0.9375rem] leading-relaxed text-muted-ink">
                    <Rich text={TOPICS[key].blurb[lang]} lang={lang} />
                  </p>
                </div>
                <ul className="col-span-12 flex flex-col md:col-span-7 lg:col-span-7 lg:col-start-6">
                  {eps.map((ep) => (
                    <li key={ep.slug} className="border-b border-line first:border-t md:first:border-t-0 last:border-b-0">
                      {/* under the pointer or keyboard focus: a sand tint wipes in, the text moves on, the arrow box fills */}
                      <Link
                        href={localePath(lang, ROUTES.episode(ep.slug))}
                        className={cn(styles.tintRow, "group flex min-h-12 items-center gap-4 py-3.5")}
                      >
                        {/* chip above the text on phones, beside it from sm */}
                        <span className={cn(styles.nudge, "flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-4")}>
                          <span className="y-label shrink-0 self-start rounded-[3px] bg-sand px-2 py-1 whitespace-nowrap group-hover:bg-cream group-focus-visible:bg-cream motion-safe:transition-colors motion-safe:duration-500 sm:self-center">
                            {episodeLabel(ep)}
                          </span>
                          <span className="flex min-w-0 flex-col gap-0.5">
                            <span lang={HTML_LANG.zh} className="y-zh leading-snug font-medium break-keep">
                              <WordChunks text={episodeHeadline(ep)} />
                            </span>
                            <span lang={HTML_LANG.en} className="text-sm leading-snug text-muted-ink">
                              <Rich text={ep.title.en} />
                            </span>
                            <span className="text-sm text-muted-ink">
                              <Rich text={guestLine(ep.guest, lang)} lang={lang} />
                            </span>
                          </span>
                        </span>
                        <span className="grid size-10 shrink-0 place-items-center rounded-[4px] border border-line-strong transition-colors duration-500 group-hover:bg-espresso group-hover:text-cream group-focus-visible:bg-espresso group-focus-visible:text-cream">
                          <ArrowRight size={18} className="y-arrow" />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          {planned.length ? (
            <div className="mt-12 flex flex-col gap-4 md:mt-14">
              <h3 className="y-label text-muted-ink">{c.topics.plannedTitle}</h3>
              <ul className="flex flex-wrap gap-2" data-reveal data-reveal-fx="stagger">
                {planned.map(({ key }) => (
                  <li key={key} className="rounded-[3px] bg-sage px-3 py-2 text-[0.9375rem] font-medium text-espresso">
                    <Rich text={TOPICS[key].label[lang]} lang={lang} />
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </section>

      <ClosingCta lang={lang} variant="schools" />
    </>
  );
}
