import { commonCopy } from "@/content/copy/common";
import type { Episode, Short } from "@/lib/episodes";
import type { Lang } from "@/lib/i18n";
import { ShortCard } from "../episode/ShortCard";
import { FocusRail } from "./FocusRail";
import styles from "./episodes.module.css";

type PublishedShort = Short & { youtubeId: string };

/**
 * The Shorts of an episode that are on YouTube. A Short whose youtubeId is
 * still null isn't listed anywhere (same rule as getAllShorts()), so the
 * counts on the site and the cards always agree.
 */
export function publishedShorts(shorts: Short[]): PublishedShort[] {
  return shorts.filter((short): short is PublishedShort => short.youtubeId !== null);
}

/**
 * The Shorts cut from one episode: a swipe row on phones, a grid from md
 * (3 columns) and lg (6 columns), then the not-investment-advice line (some
 * Shorts are about money decisions, e.g. a first paycheck put into shares).
 *
 * Motion: from md the cards come in from the right as they scroll into view,
 * one column after the other (the delays are in episodes.module.css); in the
 * phone swipe row they are simply there. A card still on its way in sits past
 * the right edge of the page, so the full-width section around the grid has
 * overflow-x-clip (as on the episodes index and the episode page): without it
 * the page is briefly wider than the screen.
 */
export function ShortsGrid({
  episode,
  lang,
  label,
  className,
}: {
  episode: Pick<Episode, "number" | "shorts">;
  lang: Lang;
  /** Accessible name of the list, e.g. "EP 2 · Shorts". */
  label: string;
  className?: string;
}) {
  const shorts = publishedShorts(episode.shorts);
  if (!shorts.length) return null;
  return (
    <div className={className}>
      <FocusRail label={label} className={styles.shortsGrid}>
        {shorts.map((short) => (
          <li
            key={short.youtubeId}
            data-reveal=""
            data-reveal-fx="right"
            // relative: keeps the card's visually hidden text inside the scroller (else it widens the page)
            className="relative min-w-0"
          >
            <ShortCard short={short} episode={episode} lang={lang} />
          </li>
        ))}
      </FocusRail>
      <p className="mt-5 max-w-[40rem] text-sm leading-relaxed text-muted-ink md:mt-8">
        {commonCopy[lang].disclaimer[lang]}
      </p>
    </div>
  );
}
