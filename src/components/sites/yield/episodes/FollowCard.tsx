import { commonCopy } from "@/content/copy/common";
import { episodesCopy } from "@/content/copy/episodes";
import type { Lang } from "@/lib/i18n";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import card from "../episode/card.module.css";
import { ArrowUpRight, YouTubeIcon } from "../ui/Icons";
import { LangRuns } from "../text/LangRuns";

/**
 * Fills the last cell of the episode grid when the count is odd. Same
 * footprint as an EpisodeCard (16:9 panel, meta line, h3, text); the whole
 * card links to the YouTube channel in a new tab.
 *
 * Motion, on hover: a soft cream light follows the pointer over the dark
 * panel (data-spotlight), the handle zooms a little, the title's underline
 * draws in and the ↗ square slides in; keyboard focus on the link shows the
 * same, bar the light. Like the episode cards, the panel is a second,
 * hidden link to the same place, laid over the title link's full-card cover,
 * so the light can follow the pointer there.
 */
export function FollowCard({ lang, className }: { lang: Lang; className?: string }) {
  const c = episodesCopy[lang].index.follow;
  return (
    <article className={cn("fx-hover group relative flex h-full flex-col gap-5", card.card, className)}>
      <div
        data-card-media=""
        data-spotlight=""
        className={cn(
          card.spot,
          "relative z-[1] grid aspect-video place-items-center overflow-clip rounded-[4px] bg-espresso text-cream",
        )}
      >
        {/* With a mouse, once the card is past the middle of the screen, the
            handle glides a little slower than the page, a far layer sinking in
            its frame (motion/dom/depth.ts) and never rising toward the label;
            on a box of its own (the zoom scales the one inside). */}
        <span aria-hidden="true" data-speed="0.96" data-speed-hold="" className="grid place-items-center">
          <span className={cn("fx-zoom flex flex-col items-center gap-4 [--icon-cutout:var(--color-espresso)]", card.zoom)}>
            <YouTubeIcon size={52} />
            <span className="font-display text-[clamp(1.625rem,1rem+2.2vw,3rem)] leading-none font-bold tracking-[-0.045em]">
              {site.handle}
            </span>
          </span>
        </span>
        <span className="y-label absolute top-3 left-3 rounded-[3px] bg-cream px-2.5 py-1.5 text-espresso">{c.label}</span>
        <span
          aria-hidden="true"
          className={cn(
            card.chip,
            "absolute top-3 right-3 grid size-10 place-items-center rounded-[4px] bg-cream text-espresso opacity-0 transition-opacity duration-500 group-hover:opacity-100",
          )}
        >
          <ArrowUpRight size={18} className={card.chipArrowUp} />
        </span>
        <a
          href={site.links.youtube}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={-1}
          aria-hidden="true"
          className="absolute inset-0 rounded-[4px]"
        />
      </div>

      <div className="flex flex-1 flex-col gap-3">
        <p className="y-label text-muted-ink">
          <LangRuns text={c.meta} lang={lang} />
        </p>
        <h3 className="y-h3">
          <a
            href={site.links.youtube}
            target="_blank"
            rel="noopener noreferrer"
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-espresso"
          >
            <span className={cn("fx-underline", card.title)}>{c.title}</span>
            <span className="sr-only"> {commonCopy[lang].opensInNewTab}</span>
          </a>
        </h3>
        <p className="max-w-[34rem] text-[0.9375rem] text-muted-ink">{c.body}</p>
      </div>
    </article>
  );
}
