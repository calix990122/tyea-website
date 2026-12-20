import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { closingCopy } from "@/content/copy/closing";
import { commonCopy } from "@/content/copy/common";
import { guestsCopy } from "@/content/copy/guests";
import { TOPICS } from "@/content/topics";
import {
  TOPIC_KEYS,
  episodeLabel,
  episodeThumbnail,
  formatRuntime,
  formatTimestamp,
  getComingSoonNumber,
  getEpisodes,
  getLatestEpisode,
  questionChapters,
  shortThumbnail,
} from "@/lib/episodes";
import { HTML_LANG, ROUTES, localePath, type Lang } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { channel, contactHref } from "@/lib/site";
import { cn } from "@/lib/utils";
import { ComingSoonCard, EpisodeCard } from "../episode/EpisodeCard";
import { AccordionItem } from "../inner/AccordionItem";
import { ContactText } from "../ui/ContactText";
import { DialLegend, HourDial } from "../inner/HourDial";
import { LitText } from "../inner/LitText";
import { MaskWords, headerTitle } from "../inner/MaskWords";
import { ClauseLines } from "../inner/ClauseLines";
import { Rich } from "../inner/Rich";
import { FadeUp, RiseTitle } from "../inner/RiseTitle";
import { StackedCards } from "../inner/StackedCards";
import styles from "../inner/inner.module.css";
import { ClosingCta } from "../sections/ClosingCta";
import { ChapterTitle } from "../text/ChapterText";
import { ArrowRight, ArrowUpRight } from "../ui/Icons";
import { ButtonLink, CardCta, Eyebrow, RollText, SmartLink } from "../ui/primitives";
import { SectionHeader } from "../ui/SectionHeader";
import { YieldTheme } from "../chrome/YieldTheme";

/*
 * For Guests (reference: novapharm inner/partners-* and career-*). The page
 * Calix links in guest invitations. Order: sand hero (h1, "one hour" dial,
 * the four asks as anchors, terracotta "Email Calix" card) → what YIELD is →
 * four stacked cards, one per ask → past episodes → topics tiles → guest
 * FAQ → closing band. The hero card is the only terracotta until the band.
 *
 * Motion (inner.module.css and the shared vocabulary in src/app/motion.css):
 * hero: the title rises and the dial draws on load; on scroll the title
 * block lifts and dims, the asks and the card lift, and the dial turns back
 * (and, from lg, lags behind). Section titles rise
 * word by word out of masks. The four asks are stacked cards (the page's
 * scroll scene from lg): as each card arrives its text comes in line by line,
 * its list slides in from the side, the hour's "45–60" rises out of a mask
 * and the episode picture opens from an inset. Topic tiles light up under
 * the pointer; FAQ rows come in one after another and their "+" turns.
 */

export function guestsMetadata(lang: Lang): Metadata {
  const c = guestsCopy[lang].meta;
  return pageMetadata({ section: "yield", lang, path: ROUTES.guests, title: c.title, description: c.description });
}

const pad = (n: number) => String(n).padStart(2, "0");
const delay = (ms: number) => ({ "--reveal-delay": `${ms}ms` }) as CSSProperties;

export function GuestsPage({ lang }: { lang: Lang }) {
  const c = guestsCopy[lang];
  const newTab = commonCopy[lang].opensInNewTab;
  const subject = closingCopy.guests[lang].emailSubject;
  const emailHref = contactHref(subject);
  const episodes = getEpisodes();
  const latest = getLatestEpisode();
  const nextNumber = getComingSoonNumber();
  const listSep = lang === "zh" ? "、" : ", ";
  const rich = (items: string[]) => items.map((text) => <Rich key={text} text={text} lang={lang} />);

  // A few real questions from past episodes (2 per episode, newest first).
  const sampleQuestions = episodes
    .flatMap((ep) =>
      questionChapters(ep)
        .filter((_, i) => i === 2 || i === 5)
        .map((ch) => ({ ep, ch })),
    )
    .slice(0, 4);

  // The newest episode that has chapters (a new one may not have them yet).
  const chapterEp = episodes.find((ep) => ep.chapters.length > 0);
  const exampleChapters = chapterEp ? chapterEp.chapters.slice(0, 8) : [];
  // Only Shorts that are on YouTube (one without a YouTube id is not out yet).
  const latestPublishedShorts = latest ? latest.shorts.filter((s) => s.youtubeId !== null) : [];
  const latestShorts = latestPublishedShorts.slice(0, 3);
  const latestThumb = latest ? episodeThumbnail(latest) : null;

  const topics = TOPIC_KEYS.map((key) => ({
    key,
    covered: [...episodes].sort((a, b) => a.number - b.number).filter((ep) => ep.topics.includes(key)),
  }));
  const orderedTopics = [...topics.filter((t) => t.covered.length), ...topics.filter((t) => !t.covered.length)];

  return (
    <>
      <YieldTheme />
      {/* ---------- hero (reference: partners hero) ---------- */}
      {/* overflow-clip, not hidden: a scroll container would capture the dial's own view timeline
          (phones, inner.module.css), which would then never move */}
      <section aria-labelledby="guests-title" className={cn(styles.heroScene, "relative overflow-clip bg-sand")}>
        <div className="y-container relative flex min-h-[calc(100svh_-_var(--header-h)_-_2.75rem)] flex-col gap-10 pt-8 pb-8 md:pt-10 lg:gap-8 lg:pb-10">
          <div className={cn("fx-hero-out", styles.heroOut, "relative z-10 flex flex-col gap-6 lg:max-w-[44%]")}>
            <FadeUp delay={60}>
              <Eyebrow items={rich(c.hero.eyebrow)} className="text-muted-ink" />
            </FadeUp>
            <RiseTitle id="guests-title" lang={lang} lines={c.hero.titleLines} delay={100} className="y-h1" />
            <FadeUp delay={420}>
              <p className="y-lead max-w-[34rem] text-muted-ink">
                <Rich text={c.hero.intro} lang={lang} />
              </p>
            </FadeUp>
          </div>

          {/* the dial: in flow on small screens, centred behind the content from lg; lags behind the page as the hero leaves */}
          <div className={cn(styles.dialLag, "relative flex flex-col items-center gap-6 lg:pointer-events-none lg:absolute lg:top-[7%] lg:right-[6%] lg:bottom-[22%] lg:left-[42%] lg:items-center lg:justify-center")}>
            <HourDial center={c.hero.dial.center} className="w-full max-w-[22rem] sm:max-w-[26rem] lg:h-full lg:max-h-[38rem] lg:w-auto lg:max-w-none" />
            <DialLegend labels={c.hero.dial} className="self-start sm:self-center lg:absolute lg:top-0 lg:right-0 lg:self-auto" />
          </div>

          {/* lifts without dimming: from lg the card passes over the dial, which must not show through it */}
          <div className={cn("fx-hero-out", styles.heroLift, "relative z-10 mt-auto grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-x-[var(--gutter)]")}>
            <FadeUp delay={620} className="lg:col-span-5">
              <p className="y-label mb-3 text-muted-ink">{c.hero.modesLabel}</p>
              <ol className="border-t border-espresso/15 [&:has(a:hover)_a:not(:hover)]:opacity-45">
                {c.steps.items.map((item, i) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="group flex min-h-12 items-center gap-4 border-b border-espresso/15 py-2.5 transition-opacity duration-300"
                    >
                      <span className="y-label w-6 shrink-0 text-muted-ink">{pad(i + 1)}</span>
                      <span className="font-display text-[1.125rem] leading-snug font-bold tracking-[-0.01em] underline-offset-[6px] group-hover:underline group-focus-visible:underline md:text-[1.25rem]">
                        <Rich text={item.mode} lang={lang} />
                      </span>
                      <ArrowRight size={18} className="y-arrow ml-auto shrink-0 rotate-90" />
                    </a>
                  </li>
                ))}
              </ol>
            </FadeUp>
            <FadeUp delay={760} className="lg:col-span-4 lg:col-start-9 xl:col-span-3 xl:col-start-10">
              <CardCta
                href={emailHref}
                variant="accent"
                label={channel(c.hero.cta)}
                meta={<ContactText lang={lang} />}
                className="min-h-[10rem]"
                newTabLabel={newTab}
              />
            </FadeUp>
          </div>
        </div>
      </section>

      {/* ---------- what YIELD is (reference: partners statement) ---------- */}
      <section aria-labelledby="guests-what" className="y-section">
        <div className="y-container y-grid gap-y-8">
          <h2 id="guests-what" className="y-label col-span-12 pt-2 text-muted-ink md:col-span-4 lg:col-span-3">
            {c.about.eyebrow}
          </h2>
          <LitText
            text={c.about.text}
            pageLang={lang}
            large
            className="col-span-12 max-w-[58rem] text-[clamp(1.5rem,1.05rem+1.55vw,2.625rem)] leading-[1.22] tracking-[-0.022em] md:col-span-8 lg:col-span-9"
          />
        </div>
      </section>

      {/* ---------- the four asks as stacked cards (reference: "How we partner") ---------- */}
      <section aria-labelledby="guests-steps" className="pb-[var(--section-y)]">
        <div className="y-container">
          <div className="flex flex-col items-center gap-5 text-center">
            <Eyebrow items={rich([c.steps.eyebrow])} className="text-muted-ink" />
            <h2 id="guests-steps" className="y-h2 max-w-[16ch]" data-reveal data-reveal-fx="mask">
              <MaskWords text={c.steps.title} lang={lang} />
            </h2>
          </div>
          <StackedCards className="mt-12 gap-[var(--gutter)] md:mt-16">
            {c.steps.items.map((item, i) => {
              const dark = i % 2 === 1;
              return (
                <li key={item.id} id={item.id} className={styles.stackItem} style={{ "--k": i } as CSSProperties}>
                  <div
                    className={cn(
                      styles.stackInner,
                      "overflow-hidden rounded-[4px]",
                      dark ? "y-dark" : "bg-paper ring-1 ring-line ring-inset",
                    )}
                  >
                    <div className="grid gap-10 p-6 sm:p-8 lg:min-h-[min(38rem,calc(100svh_-_var(--header-h)_-_6rem))] lg:grid-cols-12 lg:gap-x-[var(--gutter)] lg:p-12">
                      {/* comes in line by line as the card arrives */}
                      <div className="flex flex-col gap-6 lg:col-span-6" data-reveal data-reveal-fx="stagger">
                        <p className={cn("y-label flex justify-between gap-4", dark ? "text-muted-cream" : "text-muted-ink")}>
                          <span>{c.steps.eyebrow}</span>
                          <span>
                            {pad(i + 1)} / {pad(c.steps.items.length)}
                          </span>
                        </p>
                        <h3 className="font-display text-[clamp(2rem,1.3rem+2.4vw,3.5rem)] leading-[1] font-bold tracking-[-0.04em]">
                          <ClauseLines text={item.title} lang={lang} />
                        </h3>
                        <p className={cn("y-lead max-w-[34rem]", dark ? "text-muted-cream" : "text-muted-ink")}>
                          <Rich text={item.text} lang={lang} />
                        </p>
                        {i === 0 || (i === 3 && latest) ? (
                          <div className="mt-auto pt-4">
                            <SmartLink
                              href={i === 0 ? emailHref : localePath(lang, ROUTES.episode(latest ? latest.slug : ""))}
                              newTabLabel={newTab}
                              className={cn(
                                "group flex min-h-12 items-center justify-between gap-4 border-y py-3 font-display text-[1.0625rem] font-bold",
                                dark ? "border-line-dark" : "border-line",
                              )}
                            >
                              <RollText>{i === 0 ? channel(c.steps.emailCta) : c.steps.watchCta}</RollText>
                              {i === 0 && /^https?:/.test(emailHref) ? (
                                <ArrowUpRight size={20} className="y-arrow shrink-0" />
                              ) : (
                                <ArrowRight size={20} className="y-arrow shrink-0" />
                              )}
                            </SmartLink>
                          </div>
                        ) : null}
                      </div>

                      <div className="flex flex-col justify-end lg:col-span-6">
                        {i === 0 ? (
                          <div className="flex flex-col gap-3">
                            <p className="y-label text-muted-ink">{c.steps.questionsLabel}</p>
                            <ul
                              className={cn(styles.fromRight, "border-t border-line")}
                              data-reveal
                              data-reveal-fx="stagger"
                              style={delay(240)}
                            >
                              {sampleQuestions.map(({ ep, ch }) => (
                                <li key={`${ep.slug}-${ch.t}`} className="flex items-baseline justify-between gap-6 border-b border-line py-4">
                                  <ChapterTitle
                                    text={ch[lang]}
                                    textLang={lang}
                                    className="font-display text-[clamp(1.125rem,1rem+0.5vw,1.5rem)] leading-snug font-bold tracking-[-0.015em]"
                                  />
                                  <span className="y-label shrink-0 text-muted-ink">
                                    {episodeLabel(ep)} · {formatTimestamp(ch.t)}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ) : null}

                        {i === 1 ? (
                          <div className="flex flex-col gap-6 lg:items-end lg:text-right">
                            <p
                              className="y-num text-[clamp(5rem,3rem+7vw,10.5rem)] leading-[0.85] whitespace-nowrap"
                              data-reveal
                              data-reveal-fx="mask"
                              style={delay(200)}
                            >
                              <MaskWords text="45–60" lang={lang} />
                            </p>
                            <p className="y-label text-muted-cream">{c.steps.minutesLabel}</p>
                            <ul className="flex flex-wrap gap-2 lg:justify-end" data-reveal data-reveal-fx="stagger" style={delay(360)}>
                              {["Riverside", "Zoom", "UTC+8"].map((chip) => (
                                <li key={chip} lang={HTML_LANG.en} className="rounded-[3px] border border-line-dark px-3 py-1.5 text-sm font-medium">
                                  {chip}
                                </li>
                              ))}
                            </ul>
                          </div>
                        ) : null}

                        {i === 2 && chapterEp ? (
                          <div className="flex flex-col gap-3">
                            <p className="y-label flex justify-between gap-4 text-muted-ink">
                              <span>{c.steps.chaptersLabel(episodeLabel(chapterEp))}</span>
                              <span>{formatRuntime(chapterEp.duration, lang)}</span>
                            </p>
                            <ol
                              className={cn(styles.fromRight, "border-t border-line")}
                              data-reveal
                              data-reveal-fx="stagger"
                              style={delay(240)}
                            >
                              {exampleChapters.map((ch) => (
                                <li key={ch.t} className="flex items-baseline gap-5 border-b border-line py-2.5 text-[0.9375rem] md:text-base">
                                  <span className="w-12 shrink-0 font-display font-semibold tabular-nums text-muted-ink">
                                    {formatTimestamp(ch.t)}
                                  </span>
                                  <ChapterTitle text={ch[lang]} textLang={lang} className="leading-snug" />
                                </li>
                              ))}
                            </ol>
                          </div>
                        ) : null}

                        {i === 3 && latest && latestThumb ? (
                          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3 sm:gap-4">
                            <figure className="flex flex-col gap-2">
                              {/* opens from a rounded inset while the picture settles from a zoom */}
                              <div
                                className="overflow-clip rounded-[3px]"
                                data-reveal
                                data-reveal-fx="clip zoom"
                                style={{ "--clip-r": "6px", "--reveal-delay": "160ms" } as CSSProperties}
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-optimised file */}
                                <img
                                  src={latestThumb.src}
                                  srcSet={latestThumb.srcSet}
                                  sizes={latestThumb.srcSet ? "(min-width: 1024px) 30vw, 60vw" : undefined}
                                  width={latestThumb.width}
                                  height={latestThumb.height}
                                  alt=""
                                  loading="lazy"
                                  decoding="async"
                                  className="aspect-video w-full rounded-[3px] object-cover"
                                />
                              </div>
                              <figcaption className="y-label text-muted-cream">
                                {c.steps.outputEpisode} · {formatRuntime(latest.duration, lang)}
                              </figcaption>
                            </figure>
                            <figure className="flex flex-col gap-2">
                              <div className="flex gap-1.5 sm:gap-2" data-reveal data-reveal-fx="stagger" style={delay(420)}>
                                {latestShorts.map((short) => {
                                  const cover = shortThumbnail(short.youtubeId ?? "");
                                  return (
                                    // eslint-disable-next-line @next/next/no-img-element -- static export, pre-optimised file
                                    <img
                                      key={short.youtubeId}
                                      src={cover.src}
                                      width={cover.width}
                                      height={cover.height}
                                      alt=""
                                      loading="lazy"
                                      decoding="async"
                                      className="aspect-[9/16] w-[clamp(2.75rem,6vw,5.25rem)] rounded-[3px] object-cover"
                                    />
                                  );
                                })}
                              </div>
                              <figcaption className="y-label text-muted-cream">
                                {c.steps.outputShorts} · {latestPublishedShorts.length}
                              </figcaption>
                            </figure>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </StackedCards>
        </div>
      </section>

      {/* ---------- past episodes ---------- */}
      <section aria-labelledby="guests-episodes" className="y-section border-t border-line">
        <div className="y-container">
          <SectionHeader
            id="guests-episodes"
            eyebrow={rich([c.episodes.eyebrow])}
            title={headerTitle(c.episodes.title, lang)}
            intro={<Rich text={c.episodes.intro} lang={lang} />}
            aside={
              <ButtonLink href={localePath(lang, ROUTES.episodes)} variant="outline" arrow="right" size="sm">
                {c.episodes.all}
              </ButtonLink>
            }
          />
          <div className="mt-12 grid gap-x-[var(--gutter)] gap-y-14 md:mt-16 md:grid-cols-2 lg:grid-cols-3">
            {episodes.map((ep, i) => (
              <div key={ep.slug} data-reveal style={delay(i * 90)}>
                <EpisodeCard ep={ep} lang={lang} sizes="(min-width: 1024px) 31vw, (min-width: 768px) 46vw, 92vw" />
              </div>
            ))}
            {nextNumber ? (
              <div data-reveal style={delay(episodes.length * 90)}>
                <ComingSoonCard number={nextNumber} lang={lang} />
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* ---------- topics (reference: partners logo tiles + one solid tile) ---------- */}
      <section aria-labelledby="guests-topics" className="y-section border-t border-line">
        <div className="y-container">
          <div className="mx-auto flex max-w-[48rem] flex-col items-center gap-5 text-center">
            <Eyebrow items={rich([c.topics.eyebrow])} className="text-muted-ink" />
            <h2 id="guests-topics" className="y-h2" data-reveal data-reveal-fx="mask">
              <MaskWords text={c.topics.title} lang={lang} />
            </h2>
            <p className="y-lead text-muted-ink">
              <Rich text={c.topics.intro} lang={lang} />
            </p>
          </div>
          <ul className="mt-12 grid grid-cols-1 gap-2 sm:grid-cols-2 md:mt-16 lg:grid-cols-4">
            {orderedTopics.map(({ key, covered }, i) => (
              <li
                key={key}
                // top-aligned: chip, title, blurb with fixed gaps, so titles in a row share a line.
                // A soft light follows the pointer across the tile (data-spotlight, behind the text).
                className={cn(styles.spotSand, "flex flex-col gap-5 rounded-[4px] bg-sand p-5 sm:min-h-[12.5rem]")}
                data-spotlight
                data-reveal
                style={delay(Math.min(i, 7) * 50)}
              >
                {covered.length ? (
                  <span className="y-label self-start rounded-[3px] border border-espresso px-2 py-1">
                    <Rich text={c.topics.covered(covered.map((ep) => episodeLabel(ep)).join(listSep))} lang={lang} />
                  </span>
                ) : (
                  <span className="y-label self-start rounded-[3px] border border-sage bg-sage/30 px-2 py-1 text-espresso">
                    {c.topics.planned}
                  </span>
                )}
                <span className="flex flex-col gap-2">
                  <span className="font-display text-[1.25rem] leading-tight font-bold tracking-[-0.015em]">
                    <Rich text={TOPICS[key].label[lang]} lang={lang} />
                  </span>
                  <span className="text-[0.9375rem] leading-snug text-pretty text-muted-ink">
                    <Rich text={TOPICS[key].blurb[lang]} lang={lang} />
                  </span>
                </span>
              </li>
            ))}
            <li className="sm:col-span-2" data-reveal style={delay(400)}>
              <CardCta
                href={emailHref}
                variant="dark"
                label={c.topics.suggest}
                meta={c.topics.suggestMeta}
                className="h-full min-h-[12.5rem]"
                newTabLabel={newTab}
              />
            </li>
          </ul>
        </div>
      </section>

      {/* ---------- guest FAQ (reference: FAQ block) ---------- */}
      <section aria-labelledby="guests-faq" className="y-section border-t border-line">
        <div className="y-container y-grid gap-y-10">
          <div className="col-span-12 flex flex-col items-start gap-5 lg:sticky lg:top-[calc(var(--header-h)_+_2.5rem)] lg:col-span-4 lg:self-start">
            <Eyebrow items={rich([c.faq.eyebrow])} className="text-muted-ink" />
            <h2 id="guests-faq" className="y-h2 max-w-[12ch]" data-reveal data-reveal-fx="mask">
              <MaskWords text={c.faq.title} lang={lang} />
            </h2>
            <p className="y-lead max-w-[26rem] text-muted-ink">
              <Rich text={channel(c.faq.intro)} lang={lang} />
            </p>
          </div>
          {/* the rows come in one after another */}
          <div className="col-span-12 border-t border-line lg:col-span-7 lg:col-start-6" data-reveal data-reveal-fx="stagger">
            {c.faq.items.map((item, i) => (
              <AccordionItem key={item.q} name="guests-faq" title={item.q} defaultOpen={i === 0} lang={lang}>
                <p>
                  <Rich text={item.a} lang={lang} />
                </p>
              </AccordionItem>
            ))}
          </div>
        </div>
      </section>

      <ClosingCta lang={lang} variant="guests" />
    </>
  );
}
