import { commonCopy } from "@/content/copy/common";
import { episodesCopy } from "@/content/copy/episodes";
import { episodeLabel, shortThumbnail, youtubeShortUrl, type Episode, type Short } from "@/lib/episodes";
import { HTML_LANG, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Rich } from "../inner/Rich";
import { ZhText } from "../text/ZhText";
import { ArrowUpRight } from "../ui/Icons";
import card from "./card.module.css";

/**
 * A Short's title in one language. 繁中 wraps only between words and never leaves one character alone on
 * the last line; English goes through Rich, so a Chinese run inside it ("…然後呢？") is tagged as Chinese.
 */
function ShortTitle({
  short,
  titleLang,
  pageLang,
  className,
  underline = false,
}: {
  short: Short;
  titleLang: Lang;
  pageLang: Lang;
  className: string;
  /** Draw the card's hover / focus underline under this title (an inline span, so it follows every line). */
  underline?: boolean;
}) {
  const text = titleLang === "zh" ? <ZhText text={short.title.zh} /> : <Rich text={short.title.en} lang="en" />;
  const body = underline ? <span className="fx-underline">{text}</span> : text;
  if (titleLang === "zh") {
    return (
      <span lang={HTML_LANG.zh} className={cn(className, "break-keep text-pretty")}>
        {body}
      </span>
    );
  }
  return (
    <span lang={pageLang === "en" ? undefined : HTML_LANG.en} className={cn(className, "text-pretty")}>
      {body}
    </span>
  );
}

/**
 * 9:16 card for a YouTube Short (opens YouTube in a new tab).
 *
 * Motion, on hover (src/app/motion.css and card.module.css): the cover zooms
 * a little and leans toward the pointer with a soft glare (data-tilt), the
 * title's underline draws in, the ↗ square slides in, and a "Play" label
 * follows the pointer (data-cursor; the YIELD page's Shorts rail uses the same
 * word around the card). Keyboard focus shows the zoom, underline and square.
 * No entrance of its own: the grid or rail around it brings it in.
 */
export function ShortCard({
  short,
  episode,
  lang,
  tone = "light",
  className,
}: {
  short: Short & { youtubeId: string };
  episode: Pick<Episode, "number">;
  lang: Lang;
  tone?: "light" | "dark";
  className?: string;
}) {
  const img = shortThumbnail(short.youtubeId);
  const c = episodesCopy[lang].episode.card;
  return (
    <a
      href={youtubeShortUrl(short.youtubeId)}
      target="_blank"
      rel="noopener noreferrer"
      data-cursor={commonCopy[lang].cursor.play}
      data-cursor-tone={tone === "dark" ? "light" : undefined}
      className={cn("group relative flex h-full flex-col gap-4", card.short, className)}
    >
      <span data-tilt="4" className="relative block aspect-[9/16] overflow-hidden rounded-[4px] bg-sand">
        <span className={cn("fx-zoom block size-full", card.zoom)}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-optimised file */}
          <img
            src={img.src}
            width={img.width}
            height={img.height}
            alt=""
            loading="lazy"
            decoding="async"
            className="size-full object-cover"
          />
        </span>
        <span aria-hidden="true" className="fx-glare absolute inset-0" />
        <span
          aria-hidden="true"
          className={cn(
            card.chip,
            "absolute right-3 bottom-3 grid size-10 place-items-center rounded-[4px] bg-cream text-espresso opacity-0 transition-opacity duration-500 group-hover:opacity-100",
          )}
        >
          <ArrowUpRight size={18} className={card.chipArrowUp} />
        </span>
      </span>
      <span className="flex flex-col gap-1.5">
        <span className={cn("y-label", tone === "dark" ? "text-muted-cream" : "text-muted-ink")}>
          {episodeLabel(episode)} · {c.short}
        </span>
        <ShortTitle
          short={short}
          titleLang={lang}
          pageLang={lang}
          underline
          className="font-display text-[1.0625rem] leading-snug font-bold"
        />
        {lang === "zh" ? (
          <ShortTitle
            short={short}
            titleLang="en"
            pageLang={lang}
            className={cn("text-sm leading-snug", tone === "dark" ? "text-muted-cream" : "text-muted-ink")}
          />
        ) : null}
      </span>
      <span className="sr-only">{c.opensOnYouTube}</span>
    </a>
  );
}
