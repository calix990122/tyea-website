import type { CSSProperties } from "react";
import { commonCopy } from "@/content/copy/common";
import { homeACopy } from "@/content/copy/home-a";
import { getComingSoonNumber, getEpisodes } from "@/lib/episodes";
import { ROUTES, localePath, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { ComingSoonCard, EpisodeCard } from "../episode/EpisodeCard";
import { RevealWords } from "../motion/RevealWords";
import { Spoken } from "../text/Spoken";
import { Carousel } from "../ui/Carousel";
import { ButtonLink, Eyebrow } from "../ui/primitives";
import styles from "./a/rail.module.css";

/** Stagger index for a slide (rail.module.css: +40ms each). */
const slide = (i: number) => ({ "--i": i }) as CSSProperties;

/** Splits "Real people, real money questions." after its comma: the reference's two-line rail title. */
function splitTitle(text: string): [string, string] | null {
  const cut = text.search(/[,，]/u);
  if (cut < 0) return null;
  return [text.slice(0, cut + 1), text.slice(cut + 1).trimStart()];
}

/**
 * The rail title, word by word out of masks (data-reveal-fx="mask"), one
 * visual line per half. The second line starts 90ms after the first. Between
 * the halves: a space in English, nothing in 繁中, as before. A 繁中 title is
 * read from one hidden copy (text/Spoken), without a pause between the halves.
 */
function RailTitle({ text, cjk }: { text: string; cjk: boolean }) {
  const lines = splitTitle(text);
  if (!lines) return <RevealWords text={text} />;
  const halves = (
    <>
      <span className="block">
        <RevealWords text={lines[0]} spoken={!cjk} />
      </span>
      {cjk ? null : " "}
      <span className="block" style={{ "--reveal-delay": "90ms" } as CSSProperties}>
        <RevealWords text={lines[1]} spoken={!cjk} />
      </span>
    </>
  );
  return cjk ? <Spoken text={text}>{halves}</Spoken> : halves;
}

/**
 * Episodes rail (reference vp-07 "Portfolio"): eyebrow, two-line title and
 * an "All episodes" button, then every published episode (newest first) and
 * the coming-soon card in a swipeable rail. Three across on desktop.
 * No accent colour in this section.
 *
 * Motion: the title rises word by word; as the rail arrives its cards slide
 * in from the right one after another (rail.module.css); a "Watch" label
 * follows the pointer over an episode card. The header is laid out like
 * SectionHeader, which only masks plain-string titles.
 */
export function EpisodesRail({ lang }: { lang: Lang }) {
  const c = homeACopy[lang].episodes;
  const episodes = getEpisodes();
  const comingSoon = getComingSoonNumber();
  const slides = episodes.length + (comingSoon === null ? 0 : 1);
  const href = localePath(lang, ROUTES.episodes);
  const watch = commonCopy[lang].cursor.watch;

  if (slides === 0) return null;

  return (
    <section aria-labelledby="home-episodes-title" className="y-section">
      <div className="y-container">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="flex max-w-[52rem] flex-col gap-5">
            <Eyebrow items={c.eyebrow} className="text-muted-ink" />
            <h2 id="home-episodes-title" className="y-h2" data-reveal data-reveal-fx="mask">
              <RailTitle text={c.title} cjk={lang === "zh"} />
            </h2>
          </div>
          <div className="hidden shrink-0 items-center gap-4 md:flex">
            <ButtonLink href={href} variant="outline" arrow="right" className="min-w-[13.5rem]">
              {c.allEpisodes}
            </ButtonLink>
          </div>
        </div>
      </div>

      <div data-reveal className={styles.reveal}>
        <Carousel
          label={c.carouselLabel}
          prevLabel={c.prev}
          nextLabel={c.next}
          itemClassName={cn(styles.item, styles.clip)}
          className={cn(styles.rail, slides <= 3 && styles.fits, "mt-10 md:mt-14")}
        >
          {episodes.map((ep, i) => (
            <div key={ep.slug} className={cn("h-full", styles.slide)} style={slide(i)} data-cursor={watch}>
              <EpisodeCard
                ep={ep}
                lang={lang}
                sizes="(min-width: 1024px) 31vw, (min-width: 640px) 56vw, 82vw"
              />
            </div>
          ))}
          {comingSoon === null ? null : (
            <div className={cn("h-full", styles.slide)} style={slide(episodes.length)}>
              <ComingSoonCard number={comingSoon} lang={lang} />
            </div>
          )}
        </Carousel>
      </div>

      <div className="y-container mt-8 md:hidden">
        <ButtonLink href={href} variant="outline" arrow="right" className="w-full">
          {c.allEpisodes}
        </ButtonLink>
      </div>
    </section>
  );
}
