import Link from "next/link";
import type { CSSProperties } from "react";
import { fill, homeBCopy } from "@/content/copy/home-b";
import { TOPICS } from "@/content/topics";
import { TOPIC_KEYS, episodeLabel, getEpisodes, type Episode, type TopicKey } from "@/lib/episodes";
import { HTML_LANG, ROUTES, localePath, otherLang, type Lang } from "@/lib/i18n";
import { commonCopy } from "@/content/copy/common";
import { contactHref, hasEmail } from "@/lib/site";
import { cn } from "@/lib/utils";
import { EpisodeHeadline } from "../episode/EpisodeHeadline";
import { Rich } from "../inner/Rich";
import { RevealWords } from "../motion/RevealWords";
import { ContactText } from "../ui/ContactText";
import { ArrowRight, ArrowUpRight, Plus } from "../ui/Icons";
import { ButtonLink, Eyebrow, SmartLink } from "../ui/primitives";
import styles from "./b/TopicsTable.module.css";

/*
 * Reference: the "Prescription Medicines" ruled table (home vp-09).
 * Big h2 left, a large count right, small column labels, one row per topic
 * with a "+" that opens the topic. Status comes from yield-episodes.json, so a new
 * episode that lists a topic flips it from "Planned" to "Covered" by itself.
 */

/* One column template for the labels, every row and the open panels, so the columns line up. */
const MD_COLUMNS = "md:grid-cols-[minmax(0,36fr)_minmax(0,25fr)_minmax(0,22fr)_minmax(0,17fr)_2.75rem] md:gap-x-6";
const ROW_GRID = cn("grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-4", MD_COLUMNS);

const revealDelay = (ms: number) => ({ "--reveal-delay": `${ms}ms` }) as CSSProperties;

export function TopicsTable({ lang }: { lang: Lang }) {
  const c = homeBCopy[lang].topics;
  const newTab = commonCopy[lang].opensInNewTab;
  // by email with the topic in the subject, or an Instagram message to @yield_tyea (lib/site.ts)
  const suggestHref = (topic: string) => contactHref(fill(c.suggestSubject, { topic }));
  const other = otherLang(lang);
  const episodes = getEpisodes();

  const rows: { key: TopicKey; episodes: Episode[] }[] = TOPIC_KEYS.map((key) => ({
    key,
    episodes: episodes.filter((ep) => ep.topics.includes(key)).sort((a, b) => a.number - b.number),
  }));
  const covered = rows.filter((row) => row.episodes.length > 0);
  const planned = rows.filter((row) => row.episodes.length === 0);
  const ordered = [...covered, ...planned];

  return (
    <section aria-labelledby="home-topics-title" className="py-[var(--section-y)]">
      <div className="y-container">
        <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between md:gap-8">
          <div className="flex flex-col gap-5">
            <Eyebrow items={c.eyebrow} className="text-muted-ink" />
            <h2 id="home-topics-title" className="y-h2 max-w-[11ch]" data-reveal data-reveal-fx="mask">
              <RevealWords text={c.title} />
            </h2>
          </div>
          <p className="flex items-end gap-4 md:pb-1.5" data-reveal style={revealDelay(120)}>
            <span className="y-num text-[clamp(3.5rem,2rem+3.6vw,4.5rem)]">{rows.length}</span>
            <span className="flex flex-col pb-1 text-[0.9375rem] leading-snug text-muted-ink">
              <span>{c.countLabel}</span>
              <span>{fill(c.countDetail, { covered: covered.length, planned: planned.length })}</span>
            </span>
          </p>
        </div>

        <div className="mt-12 md:mt-16">
          {/* Column labels are visual only; every row repeats them for screen readers. */}
          <div aria-hidden="true" className={cn(ROW_GRID, "hidden border-b border-line pb-4 text-muted-ink md:grid")}>
            <span className="y-label">{c.columns.topic}</span>
            <span className="y-label" lang={HTML_LANG[other]}>
              {c.columns.otherLang}
            </span>
            <span className="y-label">{c.columns.status}</span>
            <span className="y-label">{c.columns.episodes}</span>
          </div>

          <ul className="border-t border-line md:border-t-0">
            {ordered.map((row, i) => {
              const topic = TOPICS[row.key];
              const isCovered = row.episodes.length > 0;
              return (
                /* Rows come in from the side, one after another (reference: +0.04s each). */
                <li key={row.key} data-reveal data-reveal-fx="left" style={revealDelay(Math.min(i, 9) * 40)}>
                  <details name="home-topics" className="y-accordion group/row border-b border-line">
                    {/* Hover and keyboard focus: sand tint, name nudge, "+" fill (TopicsTable.module.css). */}
                    <summary
                      className={cn(ROW_GRID, styles.row, "min-h-16 items-center gap-y-2 py-3 md:min-h-[3.375rem] md:py-1.5")}
                    >
                      <span
                        className={cn(
                          "col-span-2 col-start-1 row-start-1 text-[1.0625rem] leading-snug md:col-span-1",
                          styles.name,
                        )}
                      >
                        {topic.label[lang]}
                      </span>
                      <span
                        lang={HTML_LANG[other]}
                        className={cn(
                          "hidden md:col-start-2 md:row-start-1 md:block",
                          other === "en" ? "y-label text-muted-ink" : "text-[0.9375rem] text-muted-ink",
                        )}
                      >
                        {topic.label[other]}
                      </span>
                      <span className="col-start-1 row-start-2 md:col-start-3 md:row-start-1">
                        <span className="sr-only">
                          {c.columns.status}
                          {c.labelSeparator}
                        </span>
                        <span
                          className={cn(
                            "inline-flex h-6 items-center rounded-[3px] px-2 text-[0.75rem] leading-none font-medium",
                            isCovered ? "border border-espresso" : "bg-sage",
                          )}
                        >
                          {isCovered ? c.covered : c.planned}
                        </span>
                      </span>
                      <span className="col-start-2 row-start-2 self-center md:col-start-4 md:row-start-1">
                        <span className="sr-only">
                          {c.columns.episodes}
                          {c.labelSeparator}
                        </span>
                        {isCovered ? (
                          <span className="y-label">{row.episodes.map((ep) => episodeLabel(ep)).join(" · ")}</span>
                        ) : (
                          <>
                            <span aria-hidden="true" className="y-label text-muted-ink">
                              —
                            </span>
                            <span className="sr-only">{c.none}</span>
                          </>
                        )}
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "col-start-3 row-span-2 row-start-1 grid size-10 place-items-center self-center justify-self-end rounded-[4px] transition-colors duration-300 group-hover/row:bg-espresso group-hover/row:text-cream md:col-start-5 md:row-span-1",
                          styles.plus,
                        )}
                      >
                        <Plus size={18} className="y-plus" />
                      </span>
                    </summary>

                    <div className={cn("grid gap-6 pt-1 pb-8", MD_COLUMNS)}>
                      <p className="max-w-[34rem] text-[1rem] leading-relaxed md:col-span-2">
                        <Rich text={topic.blurb[lang]} lang={lang} />
                      </p>
                      {isCovered ? (
                        <div className="flex flex-col md:col-span-3 md:col-start-3">
                          <p className="y-label mb-2 text-muted-ink">{c.watchLabel}</p>
                          <ul className="flex flex-col">
                            {row.episodes.map((ep) => (
                              <li key={ep.slug} className="border-t border-line last:border-b">
                                <Link
                                  href={localePath(lang, ROUTES.episode(ep.slug))}
                                  className="group/ep flex min-h-11 items-start justify-between gap-4 py-3"
                                >
                                  <span className="flex min-w-0 flex-col gap-1">
                                    <span className="y-label text-muted-ink">{episodeLabel(ep)}</span>
                                    <EpisodeHeadline
                                      ep={ep}
                                      lang={lang}
                                      className="font-display text-[1.0625rem] leading-snug font-bold decoration-1 underline-offset-4 group-hover/ep:underline"
                                    />
                                    {lang === "zh" ? (
                                      <span lang={HTML_LANG.en} className="text-sm leading-snug text-muted-ink">
                                        <Rich text={ep.title.en} />
                                      </span>
                                    ) : null}
                                  </span>
                                  <ArrowRight size={18} className="y-arrow mt-5 shrink-0" />
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-1 md:col-span-3 md:col-start-3">
                          <p className="text-[0.9375rem] text-muted-ink">
                            {c.noEpisode}
                            {lang === "en" ? " " : ""}
                            {c.suggestPrompt}
                          </p>
                          <SmartLink
                            href={suggestHref(topic.label[lang])}
                            newTabLabel={newTab}
                            className="group/ep inline-flex min-h-11 w-fit items-center gap-2 font-display text-[0.9375rem] font-semibold"
                          >
                            <span className="underline decoration-1 underline-offset-4">{c.suggestLink}</span>
                            {hasEmail ? <ArrowRight size={16} className="y-arrow" /> : <ArrowUpRight size={16} className="y-arrow" />}
                          </SmartLink>
                        </div>
                      )}
                    </div>
                  </details>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between" data-reveal>
          <p className="flex flex-wrap items-center gap-x-5">
            <span className="y-label text-muted-ink">{c.footerLabel}</span>
            <SmartLink
              href={contactHref(c.footerSubject)}
              newTabLabel={newTab}
              className="inline-flex min-h-11 items-center text-[0.9375rem] underline decoration-1 underline-offset-4 hover:decoration-2"
            >
              <ContactText lang={lang} />
            </SmartLink>
          </p>
          {/* Espresso focus ring: the solid button's default ring is its cream text colour, invisible on the cream page. */}
          <ButtonLink
            href={localePath(lang, ROUTES.episodes)}
            arrow="right"
            className="w-full focus-visible:outline-espresso sm:w-auto sm:min-w-[15rem]"
          >
            {c.cta}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
