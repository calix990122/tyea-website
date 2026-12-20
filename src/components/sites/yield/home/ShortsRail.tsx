import type { CSSProperties } from "react";
import { commonCopy } from "@/content/copy/common";
import { fill, homeBCopy } from "@/content/copy/home-b";
import { getAllShorts } from "@/lib/episodes";
import type { Lang } from "@/lib/i18n";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { ShortCard } from "../episode/ShortCard";
import { Carousel } from "../ui/Carousel";
import { ButtonLink } from "../ui/primitives";
import { SectionHeader } from "../ui/SectionHeader";
import rail from "./a/rail.module.css";

/*
 * Reference: "Latest News" (desktop-sec-news): h2 at left, a link beside it,
 * a full-bleed row of cards running off the right edge, a progress line and
 * square prev/next buttons. Every Short with a YouTube id, newest episode first.
 *
 * Motion: the title rises word by word (SectionHeader); as the row arrives
 * its cards slide in from the right one after another (a/rail.module.css);
 * a "Play" label follows the pointer over a card.
 *
 * The not-investment-advice line under the rail is required: EP 2's
 * first-paycheck Short sits in it (docs/research/yield/EPISODE-FACTCHECK.md).
 */
export function ShortsRail({ lang }: { lang: Lang }) {
  const c = homeBCopy[lang].shorts;
  const shorts = getAllShorts();
  const play = commonCopy[lang].cursor.play;
  if (!shorts.length) return null;

  return (
    <section aria-labelledby="home-shorts-title" className="py-[var(--section-y)]">
      <div className="y-container">
        <SectionHeader
          id="home-shorts-title"
          eyebrow={[c.eyebrow[0], fill(c.eyebrow[1], { count: shorts.length })]}
          title={c.title}
          intro={c.intro}
          aside={
            <ButtonLink
              href={site.links.youtubeShorts}
              variant="outline"
              arrow="out"
              newTabLabel={commonCopy[lang].opensInNewTab}
            >
              {c.allLink}
            </ButtonLink>
          }
        />
      </div>
      <div data-reveal className={rail.reveal}>
        <Carousel
          label={c.carouselLabel}
          prevLabel={c.prev}
          nextLabel={c.next}
          className="mt-10 md:mt-14"
          itemClassName={cn(
            "relative w-[58vw] sm:w-[36vw] md:w-[28vw] lg:w-[21vw] xl:w-[17.5vw] 2xl:w-[min(16vw,18rem)]",
            rail.clip,
          )}
        >
          {shorts.map(({ short, episode }, i) => (
            <div
              key={short.youtubeId}
              className={cn("h-full", rail.slide)}
              style={{ "--i": i } as CSSProperties}
              data-cursor={play}
            >
              <ShortCard short={short} episode={episode} lang={lang} />
            </div>
          ))}
        </Carousel>
      </div>
      <div className="y-container">
        <p className="mt-5 max-w-[40rem] text-sm leading-relaxed text-muted-ink md:mt-8" data-reveal>
          {commonCopy[lang].disclaimer[lang]}
        </p>
      </div>
    </section>
  );
}
