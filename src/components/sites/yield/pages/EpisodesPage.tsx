import type { Metadata } from "next";
import Link from "next/link";
import { commonCopy } from "@/content/copy/common";
import { episodesCopy } from "@/content/copy/episodes";
import { TOPICS } from "@/content/topics";
import {
  TOPIC_KEYS,
  episodeHeadline,
  episodeLabel,
  getAllShorts,
  getComingSoonNumber,
  getEpisodes,
} from "@/lib/episodes";
import { HTML_LANG, ROUTES, localePath, type Lang } from "@/lib/i18n";
import { jsonLdScript, organizationJsonLd, seriesJsonLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { ComingSoonCard, EpisodeCard } from "../episode/EpisodeCard";
import { EpisodeIndex, type IndexFilter, type IndexItem } from "../episodes/EpisodeIndex";
import { FollowCard } from "../episodes/FollowCard";
import { ShortsGrid, publishedShorts } from "../episodes/ShortsGrid";
import styles from "../episodes/episodes.module.css";
import { WordChunks } from "../home/a/WordChunks";
import { Rich } from "../inner/Rich";
import { ClosingCta } from "../sections/ClosingCta";
import { ArrowRight } from "../ui/Icons";
import { PageHero } from "../ui/PageHero";
import { ButtonLink } from "../ui/primitives";
import { SectionHeader } from "../ui/SectionHeader";
import { YieldTheme } from "../chrome/YieldTheme";

export function episodesMetadata(lang: Lang): Metadata {
  const c = episodesCopy[lang].index;
  return pageMetadata({ section: "yield", lang, path: ROUTES.episodes, title: c.metaTitle, description: c.metaDescription });
}

/**
 * Episodes index. Reference: the News index ("All the News"): big h1 with
 * air under it, a full-width hairline, a sticky filter list on the left and
 * ruled entries on the right. Then every Short, grouped by episode, and the
 * closing band.
 *
 * Motion (episodes.module.css): on load the eyebrow fades up, the title's
 * words rise out of their masks, the intro follows and the hairline draws in;
 * scrolling on, the hero lifts and dims as it leaves (fx-hero-out). The list
 * (EpisodeIndex) and the Shorts (ShortsGrid) bring their cards in; each
 * episode's Shorts heading fades up and underlines on hover or focus.
 */
export function EpisodesPage({ lang }: { lang: Lang }) {
  const c = episodesCopy[lang].index;
  const episodes = getEpisodes();
  const upcoming = getComingSoonNumber();
  // Only Shorts that are on YouTube are listed or counted (the same count as the home page).
  const shortsTotal = getAllShorts().length;
  const shortGroups = episodes
    .map((ep) => ({ ep, count: publishedShorts(ep.shorts).length }))
    .filter((group) => group.count > 0);

  const filters: IndexFilter[] = TOPIC_KEYS.map((key) => ({
    key,
    label: TOPICS[key].label[lang],
    count: episodes.filter((ep) => ep.topics.includes(key)).length,
  })).filter((f) => f.count > 0);

  const items: IndexItem[] = episodes.map((ep, i) => ({
    id: ep.slug,
    topics: ep.topics,
    node: (
      <EpisodeCard
        ep={ep}
        lang={lang}
        sizes="(min-width: 1024px) 36vw, (min-width: 768px) 46vw, 92vw"
        priority={i === 0}
      />
    ),
  }));
  if (upcoming) items.push({ id: "coming-soon", topics: null, node: <ComingSoonCard number={upcoming} lang={lang} /> });
  if (items.length % 2 === 1) items.push({ id: "follow", topics: null, node: <FollowCard lang={lang} /> });

  return (
    <>
      <YieldTheme />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(organizationJsonLd(lang), seriesJsonLd(lang)) }}
      />

      <PageHero
        eyebrow={[c.eyebrow, c.episodeCount(episodes.length), ...(shortsTotal > 0 ? [c.shortCount(shortsTotal)] : [])]}
        title={c.title}
        intro={<Rich text={c.intro} lang={lang} />}
        className={cn(styles.heroIn, "pb-12 md:pb-20 lg:pb-32")}
        contentClassName={cn("fx-hero-out", styles.heroOut)}
      />

      <section aria-labelledby="episode-list-title">
        {/* The full-width hairline under the hero (lg; below lg the list draws its own). */}
        <span aria-hidden="true" className={cn(styles.heroRule, "hidden h-px bg-line lg:block")} />
        <h2 id="episode-list-title" className="sr-only">
          {c.listHeading}
        </h2>
        <EpisodeIndex lang={lang} filters={filters} items={items} total={episodes.length} />
      </section>

      {shortsTotal > 0 ? (
        // overflow-x-clip: a Short still sliding in from the right never widens the page (clip, not
        // hidden: no scroll container, so nothing scroll-linked inside is cut off from the page)
        <section id="shorts" aria-labelledby="episode-shorts-title" className="y-section overflow-x-clip">
          <div className="y-container">
            <SectionHeader
              id="episode-shorts-title"
              eyebrow={[c.shortCount(shortsTotal)]}
              title={c.shorts.title}
              intro={c.shorts.intro}
              aside={
                <ButtonLink
                  href={site.links.youtubeShorts}
                  variant="outline"
                  arrow="out"
                  newTabLabel={commonCopy[lang].opensInNewTab}
                >
                  {c.shorts.cta}
                </ButtonLink>
              }
            />
            <div className="mt-14 flex flex-col gap-16 md:mt-20 md:gap-24">
              {shortGroups.map(({ ep, count }) => {
                const groupId = `shorts-ep${ep.number}`;
                return (
                  <div key={ep.slug} role="group" aria-labelledby={groupId}>
                    <div
                      data-reveal=""
                      className="flex flex-col gap-3 border-t border-line pt-5 pb-8 sm:flex-row sm:items-start sm:justify-between sm:gap-10 md:pb-10"
                    >
                      <h3 id={groupId} className="max-w-[46rem]">
                        <Link href={localePath(lang, ROUTES.episode(ep.slug))} className="group/ep flex flex-col gap-2">
                          <span className="y-label text-muted-ink">{episodeLabel(ep)}</span>
                          <span className="font-display text-[clamp(1.125rem,1rem+0.4vw,1.3125rem)] leading-snug font-bold">
                            <span lang={HTML_LANG.zh} className="y-zh fx-underline break-keep">
                              <WordChunks text={episodeHeadline(ep)} />
                            </span>
                            <ArrowRight size={20} className="y-arrow ml-2 inline-block align-[-0.2em]" />
                          </span>
                          <span lang={HTML_LANG.en} className="text-[0.9375rem] leading-snug font-normal text-muted-ink">
                            <Rich text={ep.title.en} />
                          </span>
                        </Link>
                      </h3>
                      <p className="y-label shrink-0 text-muted-ink sm:pt-px">{c.shortCount(count)}</p>
                    </div>
                    <ShortsGrid episode={ep} lang={lang} label={`${episodeLabel(ep)} · ${c.shorts.railLabel}`} />
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      <ClosingCta lang={lang} variant="default" />
    </>
  );
}
