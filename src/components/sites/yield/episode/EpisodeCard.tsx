import Link from "next/link";
import { commonCopy } from "@/content/copy/common";
import { episodesCopy } from "@/content/copy/episodes";
import { TOPICS } from "@/content/topics";
import {
  episodeHeadline,
  episodeLabel,
  episodeThumbnail,
  formatDate,
  formatRuntime,
  type Episode,
} from "@/lib/episodes";
import { HTML_LANG, ROUTES, localePath, type Lang } from "@/lib/i18n";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { WordChunks } from "../home/a/WordChunks";
import { joinZh } from "../inner/guestLine";
import { Rich } from "../inner/Rich";
import { ArrowRight } from "../ui/Icons";
import card from "./card.module.css";

/**
 * Episode card: 16:9 thumbnail with EP chip, date · runtime, the original
 * 繁中 title with the English working title underneath (both languages),
 * guest + role, topic tags. The whole card is one link (to the episode page).
 *
 * Motion, on hover (src/app/motion.css and card.module.css): the picture
 * zooms a little and leans toward the pointer with a soft glare (data-tilt),
 * the title's underline draws in, the arrow square slides in, and a "Watch"
 * label follows the pointer (data-cursor; the YIELD page's rails use the same
 * word around the card). Keyboard focus on the title link shows the zoom,
 * the underline and the arrow too. No entrance of its own: the list or rail
 * around the card brings it in (the episodes index opens the picture frame,
 * marked data-card-media).
 *
 * The picture links to the episode as well: a second way to the same page as
 * the title link, so it stays out of the tab order and hidden from screen
 * readers (the EP chip beside it still reads). It sits above the title link's
 * full-card cover, which lets the tilt follow the pointer over the picture.
 */
export function EpisodeCard({
  ep,
  lang,
  headingLevel = "h3",
  showTopics = true,
  className,
  sizes = "(min-width: 1024px) 40vw, 90vw",
  priority = false,
}: {
  ep: Episode;
  lang: Lang;
  headingLevel?: "h2" | "h3";
  showTopics?: boolean;
  className?: string;
  sizes?: string;
  /** The first card above the fold: load its image at once, at high priority (it is the page's largest paint). */
  priority?: boolean;
}) {
  const thumb = episodeThumbnail(ep);
  const Heading = headingLevel;
  const href = localePath(lang, ROUTES.episode(ep.slug));
  const meta = [ep.publishedAt ? formatDate(ep.publishedAt, lang) : null, formatRuntime(ep.duration, lang)]
    .filter(Boolean)
    .join(" · ");

  return (
    <article
      data-cursor={commonCopy[lang].cursor.watch}
      className={cn("fx-hover group relative flex h-full flex-col gap-5", card.card, className)}
    >
      <div data-card-media="" data-tilt="4" className="relative z-[1] aspect-video overflow-hidden rounded-[4px] bg-sand">
        <span className={cn("fx-zoom block size-full", card.zoom)}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-optimised file */}
          <img
            src={thumb.src}
            srcSet={thumb.srcSet}
            sizes={thumb.srcSet ? sizes : undefined}
            width={thumb.width}
            height={thumb.height}
            alt=""
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : undefined}
            decoding="async"
            className="size-full object-cover"
          />
        </span>
        <span aria-hidden="true" className="fx-glare absolute inset-0" />
        <span className="y-label absolute top-3 left-3 rounded-[3px] bg-cream px-2.5 py-1.5 text-espresso">
          {episodeLabel(ep)}
        </span>
        <span
          aria-hidden="true"
          className={cn(
            card.chip,
            "absolute top-3 right-3 grid size-10 place-items-center rounded-[4px] bg-espresso text-cream opacity-0 transition-opacity duration-500 group-hover:opacity-100",
          )}
        >
          <ArrowRight size={18} className={card.chipArrow} />
        </span>
        <Link href={href} tabIndex={-1} aria-hidden="true" className="absolute inset-0 rounded-[4px]" />
      </div>

      <div className="flex flex-1 flex-col gap-3">
        <p className="y-label text-muted-ink">{meta}</p>
        <Heading className="y-h3">
          <Link
            href={href}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-espresso"
          >
            {/* Never clamped: the original title always shows in full, wrapping only between words. */}
            <span lang={HTML_LANG.zh} className={cn("y-zh fx-underline break-keep", card.title)}>
              <WordChunks text={episodeHeadline(ep)} />
            </span>
          </Link>
        </Heading>
        <p lang={HTML_LANG.en} className="line-clamp-2 text-[0.9375rem] leading-snug text-muted-ink md:line-clamp-none">
          <Rich text={ep.title.en} />
        </p>
        <p className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-2 text-[0.9375rem]">
          <span className="font-semibold">
            {ep.guest.name[lang]}{" "}
            <span lang={lang === "zh" ? HTML_LANG.en : HTML_LANG.zh}>{ep.guest.name[lang === "zh" ? "en" : "zh"]}</span>
          </span>
          <span className="text-muted-ink">
            {lang === "zh" ? joinZh([ep.guest.org.zh, ep.guest.role.zh]) : `${ep.guest.role.en}, ${ep.guest.org.en}`}
          </span>
        </p>
        {showTopics && ep.topics.length ? (
          <ul className="flex flex-wrap gap-1.5" aria-label={lang === "zh" ? "主題" : "Topics"}>
            {ep.topics.map((key) => (
              <li key={key} className="rounded-[3px] bg-sand px-2 py-1 text-xs font-medium">
                {TOPICS[key].label[lang]}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </article>
  );
}

/** Placeholder card for the next episode. Never names an unannounced guest. */
export function ComingSoonCard({ number, lang, className }: { number: number; lang: Lang; className?: string }) {
  const c = episodesCopy[lang].episode;
  return (
    <article className={cn("flex h-full flex-col gap-5", className)}>
      <div
        data-card-media=""
        className="relative grid aspect-video place-items-center overflow-clip rounded-[4px] border border-dashed border-line-strong bg-sand"
      >
        {/* Decoration drawn as SVG text: automated contrast checks skip it (it is aria-hidden anyway).
            With a mouse, once the card is past the middle of the screen, it glides a little slower
            than the page, a far layer sinking in its frame (motion/dom/depth.ts); it never rises
            toward the chip. */}
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 640 360"
          data-speed="0.95"
          data-speed-hold=""
          className="pointer-events-none absolute inset-0 size-full text-espresso/15 select-none"
        >
          <text
            x="320"
            y="180"
            fill="currentColor"
            fontSize="120"
            textAnchor="middle"
            dominantBaseline="central"
            className="font-display font-bold tracking-[-0.05em]"
          >
            EP {number}
          </text>
        </svg>
        <span className="y-label absolute top-3 left-3 rounded-[3px] bg-cream px-2.5 py-1.5">{c.card.comingSoonChip}</span>
      </div>
      <div className="flex flex-col gap-3">
        <p className="y-label text-muted-ink">{c.card.nextEpisode}</p>
        <h3 className="y-h3">{c.nav.comingSoon(number)}</h3>
        <p className="text-[0.9375rem] text-muted-ink">{c.nav.comingSoonMeta(site.handle)}</p>
      </div>
    </article>
  );
}
