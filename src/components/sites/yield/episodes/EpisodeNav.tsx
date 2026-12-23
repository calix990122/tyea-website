import type { CSSProperties, ReactNode } from "react";
import { commonCopy } from "@/content/copy/common";
import { episodesCopy } from "@/content/copy/episodes";
import {
  episodeLabel,
  getAdjacentEpisodes,
  getComingSoonNumber,
  type Episode,
} from "@/lib/episodes";
import { HTML_LANG, ROUTES, localePath, type Lang } from "@/lib/i18n";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { EpisodeHeadline } from "../episode/EpisodeHeadline";
import { Rich } from "../inner/Rich";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "../ui/Icons";
import { SmartLink } from "../ui/primitives";
import styles from "./episodes.module.css";

/**
 * Previous / next at the foot of an episode (reference: the product page's
 * bordered PREVIOUS / NEXT pair; text stays left-aligned here because the
 * titles run to two or three lines). Light card back, dark card forward. With
 * no older episode the light card goes to the index; with no newer one the
 * dark card says what is coming and links to the channel. No terracotta.
 *
 * Motion: the rule above the heading draws itself in, the two cards open from
 * an inset frame one after the other as they scroll into view; on hover or
 * keyboard focus the card fills (y-wipe) and its arrow travels a little.
 * A card that leads to another episode shows the round "Watch" label.
 */
export function EpisodeNav({ ep, lang }: { ep: Episode; lang: Lang }) {
  const c = episodesCopy[lang].episode.nav;
  const newTab = commonCopy[lang].opensInNewTab;
  const watch = commonCopy[lang].cursor.watch;
  const { prev, next } = getAdjacentEpisodes(ep);
  const upcoming = getComingSoonNumber();
  const headingId = "episode-nav";

  return (
    <nav aria-labelledby={headingId} className="y-container pb-[var(--section-y)]">
      <div className="relative border-t border-transparent pt-5">
        <span aria-hidden="true" data-reveal="" data-reveal-fx="line" className="absolute inset-x-0 -top-px h-px bg-line" />
        <h2 id={headingId} className="y-label text-muted-ink">
          {c.heading}
        </h2>
      </div>
      <div className="mt-6 grid gap-[var(--gutter)] md:mt-8 md:grid-cols-2">
        {/* -m-px p-px: the frame opens to just outside the card, so the light card's 1px ring never pops in at the end. */}
        <div data-reveal="" data-reveal-fx="clip" data-lag="0.12" className="-m-px p-px">
          {prev ? (
            <NavCard
              href={localePath(lang, ROUTES.episode(prev.slug))}
              direction="back"
              tone="light"
              label={c.previous(episodeLabel(prev))}
              title={<EpisodeTitles ep={prev} lang={lang} />}
              cursorLabel={watch}
            />
          ) : (
            <NavCard
              href={localePath(lang, ROUTES.episodes)}
              direction="back"
              tone="light"
              label={c.all}
              title={<span className="block max-w-[26ch]">{c.allMeta}</span>}
            />
          )}
        </div>
        <div
          data-reveal=""
          data-reveal-fx="clip"
          data-lag="0.24"
          className="-m-px p-px"
          style={{ "--reveal-delay": "120ms" } as CSSProperties}
        >
          {next ? (
            <NavCard
              href={localePath(lang, ROUTES.episode(next.slug))}
              direction="forward"
              tone="dark"
              label={c.next(episodeLabel(next))}
              title={<EpisodeTitles ep={next} lang={lang} />}
              cursorLabel={watch}
            />
          ) : upcoming ? (
            <NavCard
              href={site.links.youtube}
              direction="forward"
              tone="dark"
              label={c.comingSoon(upcoming)}
              title={<span className="block max-w-[38ch]">{c.comingSoonMeta(site.handle)}</span>}
              newTabLabel={newTab}
            />
          ) : (
            <NavCard
              href={localePath(lang, ROUTES.episodes)}
              direction="forward"
              tone="dark"
              label={c.all}
              title={<span className="block max-w-[26ch]">{c.allMeta}</span>}
            />
          )}
        </div>
      </div>
    </nav>
  );
}

/** The title in the page's language; 繁中 pages add the English title under it. */
function EpisodeTitles({ ep, lang }: { ep: Pick<Episode, "title">; lang: Lang }) {
  return (
    <>
      <EpisodeHeadline ep={ep} lang={lang} className="block" />
      {lang === "zh" ? (
        <span lang={HTML_LANG.en} className="mt-2 line-clamp-2 block font-sans text-sm leading-snug font-normal tracking-normal opacity-75">
          <Rich text={ep.title.en} />
        </span>
      ) : null}
    </>
  );
}

function NavCard({
  href,
  direction,
  tone,
  label,
  title,
  newTabLabel,
  cursorLabel,
}: {
  href: string;
  direction: "back" | "forward";
  tone: "light" | "dark";
  label: string;
  title: ReactNode;
  newTabLabel?: string;
  /** Round label that follows the pointer (decorative; the card says where it goes). */
  cursorLabel?: string;
}) {
  const external = /^https?:\/\//.test(href);
  const forward = direction === "forward";
  return (
    <SmartLink
      href={href}
      newTabLabel={newTabLabel}
      data-cursor={cursorLabel}
      data-cursor-tone={cursorLabel && tone === "dark" ? "light" : undefined}
      className={cn(
        "y-wipe group flex h-full min-h-[12rem] flex-col justify-between gap-10 rounded-[4px] p-5 sm:p-6 md:min-h-[14rem] md:p-7",
        tone === "dark"
          ? "bg-espresso text-cream [--wipe:var(--color-espresso-soft)]"
          : "bg-paper text-espresso ring-1 ring-line [--wipe:var(--color-sand)]",
      )}
    >
      <span className={cn("flex w-full items-center gap-3", forward && "justify-between")}>
        {forward ? null : <ArrowLeft size={22} className={cn(styles.arrowBack, "shrink-0")} />}
        <span className="y-label">{label}</span>
        {forward ? (
          external ? (
            <ArrowUpRight size={22} className={cn(styles.arrowOutward, "shrink-0")} />
          ) : (
            <ArrowRight size={22} className={cn(styles.arrowFwd, "shrink-0")} />
          )
        ) : null}
      </span>
      <span className="block font-display text-[clamp(1.1875rem,1rem+0.7vw,1.625rem)] leading-[1.3] font-bold tracking-[-0.01em] text-pretty">
        {title}
      </span>
    </SmartLink>
  );
}
