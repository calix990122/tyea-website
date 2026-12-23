import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties, ReactNode } from "react";
import { commonCopy } from "@/content/copy/common";
import { episodesCopy } from "@/content/copy/episodes";
import { TOPICS } from "@/content/topics";
import { IS_ARTIFACT_PREVIEW } from "@/lib/assets";
import {
  episodeHeadline,
  episodeLabel,
  episodeShareImage,
  episodeThumbnail,
  formatDate,
  formatRuntime,
  formatTimestamp,
  getEpisodeBySlug,
  getEpisodes,
  youtubeEmbedUrl,
  youtubeWatchUrl,
  type Episode,
} from "@/lib/episodes";
import { HTML_LANG, ROUTES, localePath, otherLang, type Lang } from "@/lib/i18n";
import { jsonLdScript, organizationJsonLd, seriesJsonLd, videoJsonLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { WordChunks } from "../home/a/WordChunks";
import { SeekLink } from "../episode/SeekLink";
import { YouTubePlayer } from "../episode/YouTubePlayer";
import { EpisodeNav } from "../episodes/EpisodeNav";
import { ShortsGrid, publishedShorts } from "../episodes/ShortsGrid";
import { StickyRail } from "../episodes/StickyRail";
import { textLang } from "../episodes/lang";
import { RevealWords } from "../motion/RevealWords";
import { Rich } from "../inner/Rich";
import { LangRuns } from "../text/LangRuns";
import { ChapterTitle } from "../text/ChapterText";
import styles from "../episodes/episodes.module.css";
import { ClosingCta } from "../sections/ClosingCta";
import { ArrowRight, Play } from "../ui/Icons";
import { ButtonLink, Eyebrow, RollText, SmartLink } from "../ui/primitives";
import { SectionHeader } from "../ui/SectionHeader";
import { YieldTheme } from "../chrome/YieldTheme";

/** yield-episodes.json fields still waiting for the fact-check read "PENDING-FACTCHECK". */
const isPending = (text: string) => text.startsWith("PENDING");
const pad = (n: number) => String(n).padStart(2, "0");

export function episodeStaticParams() {
  return getEpisodes().map((ep) => ({ slug: ep.slug }));
}

export function episodeMetadata(lang: Lang, slug: string): Metadata {
  const ep = getEpisodeBySlug(slug);
  if (!ep) return {};
  const c = episodesCopy[lang].episode;
  const label = episodeLabel(ep);
  const guest = { label, name: ep.guest.name[lang], role: ep.guest.role[lang], org: ep.guest.org[lang] };
  const seo = ep.seoDescription[lang];
  /* The English <title> may use the short company name ("Corning") to stay under about 60 characters. */
  const titleParts = { ...guest, orgShort: ep.guest.orgShort?.en };
  const description = isPending(seo)
    ? c.metaDescriptionFallback({
        ...guest,
        titleEn: ep.title.en,
        headline: episodeHeadline(ep),
        runtime: formatRuntime(ep.duration, lang),
        chapters: ep.chapters.length,
      })
    : seo;
  return pageMetadata({
    section: "yield",
    lang,
    path: ROUTES.episode(ep.slug),
    title: c.metaTitle(titleParts),
    description,
    image: { url: episodeShareImage(ep), width: 1280, height: 720, alt: c.shareImageAlt(guest) },
    type: "video.episode",
  });
}

/**
 * One episode. Reference: the News article (category, big title, full-width
 * 16:9 media, sticky left rail beside the text) and the product page
 * (ruled sections, bordered spec cells, PREVIOUS / NEXT pair).
 *
 * Motion (episodes.module.css and src/app/motion.css):
 * - On load: the eyebrow fades up, the title's words rise out of their masks,
 *   the English title and the guest block follow; the player opens from an
 *   inset frame while its picture settles. Transform and clip-path only on the
 *   title and the picture, so they paint at once.
 * - On scroll: the header lifts and dims as it leaves (fx-hero-out), the
 *   player's picture drifts and zooms a little as it leaves, and a hairline
 *   under the header fills as the page is read (fx-progress). Each section's
 *   rule draws in and its title rises word by word; the takeaways fade up with
 *   their numbers rising out of a mask; the chapter rows come in from the left
 *   one after another; each quote's rule draws down while its words rise; the
 *   side rail's blocks follow one another.
 * - On hover / keyboard focus: a chapter row fills with a sand tint while its
 *   arrow slides through; the play button is pulled a little toward the
 *   pointer (data-magnetic); a "Play" label follows the pointer over the
 *   player.
 */
export function EpisodePage({ lang, slug }: { lang: Lang; slug: string }) {
  const ep = getEpisodeBySlug(slug);
  if (!ep) notFound();

  const c = episodesCopy[lang].episode;
  const common = commonCopy[lang];
  const other = otherLang(lang);
  const label = episodeLabel(ep);
  const name = ep.guest.name[lang];
  const runtime = formatRuntime(ep.duration, lang);
  const thumb = episodeThumbnail(ep);
  /* Quotes appear only once the guest has approved them (guest.approved in yield-episodes.json). The private
     preview build shows them anyway, marked as a draft, so the owner can see how the section will look. */
  const quotesDraft = !ep.guest.approved;
  const quotes = ep.guest.approved || IS_ARTIFACT_PREVIEW ? (ep.quotes ?? []) : [];
  const sources = ep.sources ?? [];
  const hasShorts = publishedShorts(ep.shorts).length > 0;
  const eyebrow = [label, ep.publishedAt ? formatDate(ep.publishedAt, lang) : null, runtime].filter(
    (item): item is string => Boolean(item),
  );

  return (
    <>
      <YieldTheme />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(organizationJsonLd(lang), seriesJsonLd(lang), videoJsonLd(ep, lang)),
        }}
      />

      {/* Reading progress: a hairline under the header (only where it can follow the scroll). */}
      <div aria-hidden="true" className={styles.progress}>
        <span className="fx-progress block h-full bg-espresso" />
      </div>

      <header className="y-container pt-10 pb-10 sm:pt-14 md:pt-20 md:pb-14">
        <div className={cn("fx-hero-out grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-x-[var(--gutter)]", styles.heroOut)}>
          <div className={cn(styles.headIn, "flex flex-col gap-6 lg:col-span-8")}>
            <Eyebrow items={eyebrow} className="text-muted-ink" />
            {/* The title in the page's language, then the other one (the 繁中 one is what YouTube shows). */}
            <h1
              lang={HTML_LANG[lang]}
              className={cn(
                styles.headTitle,
                "y-h1",
                lang === "zh"
                  ? "y-zh max-w-[24ch] text-[clamp(2rem,1.2rem+3vw,3.75rem)] leading-[1.16] tracking-[-0.01em] break-keep"
                  : "max-w-[26ch] text-[clamp(1.875rem,1.2rem+2.4vw,3.25rem)] leading-[1.1] text-pretty",
              )}
            >
              <RevealWords text={lang === "zh" ? episodeHeadline(ep) : ep.title.en} />
            </h1>
            <p
              lang={HTML_LANG[other]}
              className={cn("y-lead max-w-[46rem] text-muted-ink", lang === "en" && "y-zh break-keep")}
            >
              {lang === "zh" ? <Rich text={ep.title.en} /> : <WordChunks text={episodeHeadline(ep)} />}
            </p>
          </div>
          <div
            className={cn(
              styles.headInLate,
              "flex flex-col gap-5 border-t border-espresso pt-5 md:flex-row md:items-end md:justify-between md:gap-8 lg:col-span-4 lg:flex-col lg:items-stretch lg:justify-start lg:gap-7",
            )}
          >
            <div className="flex flex-col gap-2.5">
              <p className="y-label text-muted-ink">{c.guest}</p>
              <p className="font-display text-[1.5rem] leading-tight font-bold tracking-[-0.02em]">
                <span lang={HTML_LANG[lang]}>{name}</span>{" "}
                <span lang={HTML_LANG[other]} className="text-muted-ink">
                  {ep.guest.name[other]}
                </span>
              </p>
              <p className="text-[0.9375rem] leading-snug">
                <span className="block">{ep.guest.role[lang]}</span>
                <span className="block text-muted-ink">{ep.guest.org[lang]}</span>
              </p>
            </div>
            {/* From md the full-width player's own play control sits at or below the fold, so the
                first screen gets one too (bottom-right, like the reference's hero CTA). It starts
                the player below and scrolls to it; without JavaScript it opens YouTube. */}
            <SeekLink
              youtubeId={ep.youtubeId}
              t={0}
              href={youtubeWatchUrl(ep.youtubeId)}
              linkOutOnly={IS_ARTIFACT_PREVIEW}
              data-magnetic="0.2"
              className="y-wipe group hidden min-h-14 shrink-0 items-center justify-between gap-4 rounded-[4px] bg-espresso py-2 pr-2.5 pl-5 text-cream [--wipe:var(--color-espresso-soft)] focus-visible:outline-espresso md:flex md:w-72 lg:w-auto"
            >
              <RollText className="font-display text-[1.0625rem] font-semibold">{c.play}</RollText>
              <span className="flex items-center gap-3">
                <span className="y-label text-muted-cream">{runtime}</span>
                <span
                  aria-hidden="true"
                  className="grid size-10 place-items-center rounded-full bg-cream text-espresso transition-transform duration-500 group-hover:scale-105"
                >
                  <Play size={16} />
                </span>
              </span>
            </SeekLink>
          </div>
        </div>
      </header>

      <div className="y-container">
        <div className={styles.player}>
          <YouTubePlayer
            youtubeId={ep.youtubeId}
            title={c.playerTitle({ label, name })}
            thumbnail={{ ...thumb, alt: c.thumbAlt({ label, name }) }}
            playLabel={c.play}
            runtimeLabel={`${label} · ${runtime}`}
            watchUrl={youtubeWatchUrl(ep.youtubeId)}
            embedBase={youtubeEmbedUrl(ep.youtubeId, 0)}
            linkOutOnly={IS_ARTIFACT_PREVIEW}
            cursorLabel={common.cursor.play}
            pictureClassName={styles.drift}
          />
        </div>
      </div>

      <div className="y-container pt-16 pb-24 md:pt-24 md:pb-32 lg:pt-28">
        <div className="grid gap-16 lg:grid-cols-12 lg:gap-x-[var(--gutter)]">
          {/* From lg the rail is the left column, so it comes first in reading and focus order too.
              Below lg it is drawn after the main column instead (the second aside, at the end). */}
          <aside aria-labelledby="episode-about" className="hidden lg:col-span-4 lg:col-start-1 lg:row-start-1 lg:block">
            <StickyRail>
              <div data-reveal="" data-reveal-fx="stagger" className="flex flex-col gap-8">
                <EpisodeAbout ep={ep} lang={lang} headingId="episode-about" />
              </div>
            </StickyRail>
          </aside>

          <div className="flex min-w-0 flex-col gap-16 md:gap-20 lg:col-span-7 lg:col-start-6 lg:row-start-1">
            <section aria-labelledby="episode-summary">
              <SectionTitle id="episode-summary">{c.sections.summary}</SectionTitle>
              <p data-reveal="" className="y-lead mt-6 max-w-[42rem] md:mt-8 md:max-w-[46.75rem] md:pl-[4.75rem]">
                <Rich text={ep.summary[lang]} lang={lang} />
              </p>
            </section>

            {ep.takeaways.length ? (
              <section aria-labelledby="episode-takeaways">
                <SectionTitle id="episode-takeaways">{c.sections.takeaways}</SectionTitle>
                <ol className="mt-4 md:mt-6">
                  {ep.takeaways.map((item, i) => (
                    <li
                      key={`${item.t}-${i}`}
                      data-reveal=""
                      className={cn(
                        styles.takeaway,
                        "grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-4 border-b border-line py-6 md:grid-cols-[3.25rem_minmax(0,1fr)] md:gap-x-6 md:py-8",
                      )}
                    >
                      {/* With a mouse the number trails the scroll a little and settles a
                          beat after its text (motion/dom/depth.ts), never more than 16px:
                          it stays in its own column, inside the row. */}
                      <span
                        aria-hidden="true"
                        data-lag="0.12"
                        data-lag-max="16"
                        className="font-display text-[1.75rem] leading-none font-bold tracking-[-0.04em] text-muted-ink tabular-nums md:text-[2.25rem]"
                      >
                        <span className={styles.numMask}>
                          <span className={styles.num}>{pad(i + 1)}</span>
                        </span>
                      </span>
                      <div className="flex min-w-0 flex-col items-start gap-3">
                        <p className="text-[1.0625rem] leading-relaxed md:text-[1.1875rem]">
                          <Rich text={item[lang]} lang={lang} />
                        </p>
                        <SeekLink
                          youtubeId={ep.youtubeId}
                          t={item.t}
                          href={youtubeWatchUrl(ep.youtubeId, item.t)}
                          linkOutOnly={IS_ARTIFACT_PREVIEW}
                          className="y-label -my-1.5 inline-flex min-h-11 items-center gap-2.5 text-espresso"
                        >
                          <Play size={14} className="shrink-0" />
                          <RollText>{c.watchAt(formatTimestamp(item.t))}</RollText>
                        </SeekLink>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            ) : null}

            {ep.chapters.length ? (
              <section aria-labelledby="episode-chapters">
                <SectionTitle id="episode-chapters">{c.sections.chapters}</SectionTitle>
                <p data-reveal="" className="mt-5 max-w-[36rem] text-muted-ink md:pl-[4.75rem]">
                  {c.chaptersIntro}
                </p>
                {/* The rows come in from the left, one after another. */}
                <ol
                  data-reveal=""
                  data-reveal-fx="stagger"
                  style={{ "--stagger-x": "-2.5rem", "--stagger-y": "0px" } as CSSProperties}
                  className="mt-6 border-t border-line md:mt-8"
                >
                  {ep.chapters.map((chapter) => {
                    const time = formatTimestamp(chapter.t);
                    return (
                      <li key={chapter.t} className="border-b border-line">
                        <SeekLink
                          youtubeId={ep.youtubeId}
                          t={chapter.t}
                          href={youtubeWatchUrl(ep.youtubeId, chapter.t)}
                          linkOutOnly={IS_ARTIFACT_PREVIEW}
                          className={cn(
                            styles.chapterRow,
                            "group grid min-h-16 grid-cols-[2.75rem_minmax(0,1fr)_auto] items-center gap-x-4 py-4 md:grid-cols-[3.25rem_minmax(0,1fr)_auto] md:gap-x-6",
                          )}
                        >
                          {/* The link's name starts with what it does ("Watch from 06:37 …") and still
                              contains the visible time and titles, each with its own language. */}
                          <span className="sr-only">{c.watchFromPrefix}</span>
                          <span className="font-display text-[0.9375rem] font-semibold text-muted-ink tabular-nums transition-colors duration-300 group-hover:text-espresso">
                            {time}
                          </span>
                          <span className="flex min-w-0 flex-col gap-0.5">
                            <ChapterTitle text={chapter[lang]} textLang={lang} className="leading-snug font-medium" />
                            <ChapterTitle text={chapter[other]} textLang={other} className="text-sm leading-snug text-muted-ink" />
                          </span>
                          <span
                            aria-hidden="true"
                            className={cn(
                              styles.rowArrow,
                              "grid size-9 place-items-center rounded-[4px] border border-line-strong/60 text-espresso group-hover:border-espresso group-hover:bg-espresso group-hover:text-cream group-focus-visible:border-espresso group-focus-visible:bg-espresso group-focus-visible:text-cream",
                            )}
                          >
                            <ArrowRight size={16} className={styles.arrowOut} />
                            <ArrowRight size={16} className={styles.arrowIn} />
                          </span>
                        </SeekLink>
                      </li>
                    );
                  })}
                </ol>
              </section>
            ) : null}

            {quotes.length ? (
              <section aria-labelledby="episode-quotes">
                <SectionTitle id="episode-quotes">{c.sections.quotes}</SectionTitle>
                {quotesDraft ? (
                  <p className="mt-5 md:pl-[4.75rem]">
                    <span className="y-label inline-flex rounded-[3px] border border-dashed border-line-strong px-2.5 py-1.5 text-espresso">
                      {c.quotesDraft}
                    </span>
                  </p>
                ) : null}
                <div className="mt-8 flex flex-col gap-12">
                  {quotes.map((quote, i) => {
                    // Different versions: the words on this page are subtitle text (for the guests so
                    // far, the English is a translation of Mandarin), so the other version and the
                    // source are shown with them. The same text in both: the guest's own words.
                    const subtitled = quote.en.trim() !== quote.zh.trim();
                    return (
                      <figure
                        key={`${quote.t}-${i}`}
                        data-reveal=""
                        data-reveal-fx="mask"
                        className={cn(styles.quote, "relative border-l border-transparent pl-6 md:ml-[4.75rem] md:pl-8")}
                      >
                        {/* The rule on the left draws down as the words rise. */}
                        <span aria-hidden="true" className={cn(styles.quoteRule, "absolute inset-y-0 -left-px w-px bg-espresso")} />
                        <blockquote>
                          <p
                            lang={textLang(quote[lang])}
                            className="font-display text-[clamp(1.375rem,1.1rem+0.8vw,1.875rem)] leading-snug font-bold tracking-[-0.02em]"
                          >
                            <RevealWords text={quote[lang]} />
                          </p>
                          {subtitled ? (
                            <p
                              lang={textLang(quote[other])}
                              className={cn(styles.quoteMeta, "mt-3 text-[0.9375rem] leading-relaxed text-muted-ink")}
                            >
                              {quote[other]}
                            </p>
                          ) : null}
                        </blockquote>
                        <figcaption
                          className={cn(
                            styles.quoteMeta,
                            "mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted-ink",
                          )}
                        >
                          <span>
                            {name}
                            {subtitled ? ` · ${c.quoteSource}` : null}
                          </span>
                          <SeekLink
                            youtubeId={ep.youtubeId}
                            t={quote.t}
                            href={youtubeWatchUrl(ep.youtubeId, quote.t)}
                            linkOutOnly={IS_ARTIFACT_PREVIEW}
                            className="y-label inline-flex min-h-11 items-center gap-2 text-espresso"
                          >
                            <Play size={14} className="shrink-0" />
                            <RollText>{c.watchAt(formatTimestamp(quote.t))}</RollText>
                          </SeekLink>
                        </figcaption>
                      </figure>
                    );
                  })}
                </div>
              </section>
            ) : null}

            {sources.length ? (
              <section aria-labelledby="episode-sources" data-reveal="" className="border-t border-line pt-5">
                <h2 id="episode-sources" className="y-label text-muted-ink">
                  {c.sections.sources}
                </h2>
                {/* Each entry is a 44px-tall row, so a one-line link is still a full-size target. */}
                <ul className="mt-2 flex max-w-[42rem] flex-col text-sm leading-relaxed text-muted-ink">
                  {sources.map((source, i) => (
                    <li key={i}>
                      {source.url ? (
                        <SmartLink
                          href={source.url}
                          newTabLabel={common.opensInNewTab}
                          className="inline-flex min-h-11 items-center py-1.5 underline decoration-line-strong underline-offset-4 transition-colors hover:text-espresso hover:decoration-espresso"
                        >
                          {source.label[lang]}
                        </SmartLink>
                      ) : (
                        <span className="inline-flex min-h-11 items-center py-1.5">{source.label[lang]}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <aside
              aria-labelledby="episode-about-end"
              data-reveal=""
              data-reveal-fx="stagger"
              className="flex flex-col gap-8 lg:hidden"
            >
              <EpisodeAbout ep={ep} lang={lang} headingId="episode-about-end" />
            </aside>
          </div>
        </div>
      </div>

      {hasShorts ? (
        // overflow-x-clip: a Short still sliding in from the right never widens the page (clip, not
        // hidden: no scroll container, so nothing scroll-linked inside is cut off from the page)
        <section
          aria-labelledby="episode-shorts"
          className="overflow-x-clip border-t border-line pt-[var(--section-y)] pb-20 md:pb-28"
        >
          <div className="y-container">
            <SectionHeader
              id="episode-shorts"
              eyebrow={[label, c.shorts.eyebrow]}
              title={c.shorts.title}
              aside={
                <ButtonLink href={site.links.youtubeShorts} variant="outline" arrow="out" newTabLabel={common.opensInNewTab}>
                  {c.shorts.cta}
                </ButtonLink>
              }
            />
            <ShortsGrid episode={ep} lang={lang} label={`${label} · ${c.shorts.eyebrow}`} className="mt-12 md:mt-16" />
          </div>
        </section>
      ) : null}

      <EpisodeNav ep={ep} lang={lang} />

      <ClosingCta lang={lang} variant="default" />
    </>
  );
}

/**
 * Section heading under a dark rule (reference: the product page's sections). Item numbers and times hang in the
 * gutter below it. As it scrolls in, the rule draws itself from the left and the words rise out of their masks.
 */
function SectionTitle({ id, children }: { id: string; children: string }) {
  return (
    <div className="relative border-t border-transparent pt-5">
      <span aria-hidden="true" data-reveal="" data-reveal-fx="line" className="absolute inset-x-0 -top-px h-px bg-espresso" />
      <h2
        id={id}
        data-reveal=""
        data-reveal-fx="mask"
        className="font-display text-[clamp(1.625rem,1.2rem+1.2vw,2.25rem)] leading-[1.1] font-bold tracking-[-0.03em]"
      >
        <RevealWords text={children} />
      </h2>
    </div>
  );
}

/**
 * "About this episode": facts, topic links, the YouTube link and the
 * disclaimer. Rendered twice: in the sticky left rail from lg, and after
 * the main column below lg (only one is displayed at a time).
 */
function EpisodeAbout({ ep, lang, headingId }: { ep: Episode; lang: Lang; headingId: string }) {
  const c = episodesCopy[lang].episode.aside;
  const common = commonCopy[lang];
  const other = otherLang(lang);
  /**
   * The episode's own published disclaimer when it has one; otherwise the
   * standard line, then its note (e.g. the guest's own-views line) if any.
   */
  const disclaimer = (l: Lang) => {
    if (ep.disclaimer) return ep.disclaimer[l];
    const note = ep.disclaimerNote?.[l];
    if (!note) return common.disclaimer[l];
    return l === "zh" ? `${common.disclaimer[l]}${note}` : `${common.disclaimer[l]} ${note}`;
  };

  return (
    <>
      <h2 id={headingId} className="y-label border-t border-espresso pt-5 text-muted-ink">
        {c.label}
      </h2>
      <EpisodeFacts ep={ep} lang={lang} />

      {ep.topics.length ? (
        <div className="flex flex-col gap-3">
          <h3 className="y-label text-muted-ink">{c.topics}</h3>
          <ul className="flex flex-wrap gap-2">
            {ep.topics.map((key) => (
              <li key={key}>
                <Link
                  href={`${localePath(lang, ROUTES.episodes)}?topic=${key}`}
                  aria-label={c.topicLink(TOPICS[key].label[lang])}
                  className="inline-flex min-h-11 items-center rounded-[4px] border border-line-strong/70 px-3.5 text-sm font-medium transition-colors duration-300 hover:border-espresso hover:bg-espresso hover:text-cream"
                >
                  {TOPICS[key].label[lang]}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <ButtonLink
        href={youtubeWatchUrl(ep.youtubeId)}
        variant="outline"
        arrow="out"
        newTabLabel={common.opensInNewTab}
        className="w-full md:w-auto md:self-start lg:w-full lg:self-stretch"
      >
        {c.watchOnYouTube}
      </ButtonLink>

      <div className="rounded-[4px] bg-sand p-5">
        <h3 className="y-label text-muted-ink">{c.disclaimer}</h3>
        <p lang={HTML_LANG[lang]} className="mt-3 text-sm leading-relaxed">
          {disclaimer(lang)}
        </p>
        <p lang={HTML_LANG[other]} className="mt-2 text-sm leading-relaxed text-muted-ink">
          {disclaimer(other)}
        </p>
      </div>
    </>
  );
}

/** A chapter title in one language: 繁中 wraps only between words and never leaves one character alone. */
/** Bordered fact cells (reference: the product page's spec chips): tiny label over the value. */
function EpisodeFacts({ ep, lang }: { ep: Episode; lang: Lang }) {
  const c = episodesCopy[lang].episode.aside;
  const facts: { label: string; value: ReactNode }[] = [
    { label: c.runtime, value: ep.duration },
    ...(ep.chapters.length ? [{ label: c.chapters, value: String(ep.chapters.length) }] : []),
    ...(ep.publishedAt ? [{ label: c.published, value: <DateValue iso={ep.publishedAt} lang={lang} /> }] : []),
    ...(ep.recordedAt ? [{ label: c.recorded, value: <DateValue iso={ep.recordedAt} lang={lang} /> }] : []),
    { label: c.subtitles, value: <LangRuns text={c.subtitlesValue} lang={lang} /> },
  ];
  return (
    <dl className="grid grid-cols-2 border-t border-l border-line md:grid-cols-3 lg:grid-cols-2">
      {facts.map((fact, i) => (
        <div
          key={fact.label}
          className={cn(
            "flex min-w-0 flex-col gap-1.5 border-r border-b border-line px-4 py-3.5",
            facts.length % 2 === 1 && i === facts.length - 1 && "col-span-2",
          )}
        >
          <dt className="y-label text-[0.6875rem] text-muted-ink">{fact.label}</dt>
          <dd className="font-display text-[1.0625rem] font-semibold tabular-nums">{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A date that only breaks between year and month-day ("2026 年 / 10 月 26 日"), never before "日". */
function DateValue({ iso, lang }: { iso: string; lang: Lang }) {
  const text = formatDate(iso, lang);
  const cut = lang === "zh" ? text.indexOf("年") + 1 : 0;
  if (cut <= 0) return <span className="whitespace-nowrap">{text}</span>;
  return (
    <>
      <span className="whitespace-nowrap">{text.slice(0, cut)}</span>{" "}
      <span className="whitespace-nowrap">{text.slice(cut).trim()}</span>
    </>
  );
}
