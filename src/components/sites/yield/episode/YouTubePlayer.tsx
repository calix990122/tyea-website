"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Play } from "../ui/Icons";

export const SEEK_EVENT = "yield:seek";

export interface SeekDetail {
  youtubeId: string;
  t: number;
}

/** Ask the episode player on this page to jump to `t` seconds. Returns false if nothing handled it. */
export function requestSeek(detail: SeekDetail): boolean {
  const event = new CustomEvent<SeekDetail>(SEEK_EVENT, { detail, cancelable: true });
  window.dispatchEvent(event);
  return event.defaultPrevented;
}

const WARM_ORIGINS = ["https://www.youtube-nocookie.com", "https://www.google.com", "https://i.ytimg.com"];

/**
 * Click-to-play YouTube facade. Nothing from YouTube loads until the visitor
 * presses play; then a youtube-nocookie iframe replaces the thumbnail.
 * Without JavaScript (or in the artifact preview) it is a plain link to YouTube.
 *
 * Motion: on hover the picture zooms a little and the play disc grows, and a
 * round label (cursorLabel) follows the pointer over the picture; keyboard
 * focus shows the zoom too. pictureClassName goes on a wrapper around the
 * picture alone, for a scroll-linked move (the frame clips with
 * overflow: clip, so a scroll timeline inside it still follows the page).
 */
export function YouTubePlayer({
  youtubeId,
  title,
  thumbnail,
  playLabel,
  runtimeLabel,
  watchUrl,
  embedBase,
  linkOutOnly = false,
  cursorLabel,
  pictureClassName,
  className,
}: {
  youtubeId: string;
  title: string;
  thumbnail: { src: string; srcSet?: string; width: number; height: number; alt: string };
  playLabel: string;
  runtimeLabel: string;
  watchUrl: string;
  /** youtube-nocookie embed URL without the start parameter. */
  embedBase: string;
  linkOutOnly?: boolean;
  /** Word on the round label that follows the pointer over the picture ("Play"); decorative, the link says it too. */
  cursorLabel?: string;
  /** Class for a wrapper around the picture only (e.g. a scroll-linked drift). */
  pictureClassName?: string;
  className?: string;
}) {
  const [start, setStart] = useState<number | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const warmed = useRef(false);
  /** Set when play or a chapter link starts the player: focus then moves into it (WCAG 2.4.3). */
  const focusPlayer = useRef(false);

  const warm = useCallback(() => {
    if (warmed.current) return;
    warmed.current = true;
    for (const href of WARM_ORIGINS) {
      const link = document.createElement("link");
      link.rel = "preconnect";
      link.href = href;
      document.head.appendChild(link);
    }
  }, []);

  useEffect(() => {
    if (linkOutOnly) return;
    const onSeek = (e: Event) => {
      const { youtubeId: id, t } = (e as CustomEvent<SeekDetail>).detail;
      if (id !== youtubeId) return;
      e.preventDefault();
      const frame = iframeRef.current?.contentWindow;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      rootRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      if (frame) {
        frame.postMessage(JSON.stringify({ event: "command", func: "seekTo", args: [t, true] }), "*");
        frame.postMessage(JSON.stringify({ event: "command", func: "playVideo", args: [] }), "*");
        iframeRef.current?.focus({ preventScroll: true });
      } else {
        focusPlayer.current = true;
        setStart(t);
      }
    };
    window.addEventListener(SEEK_EVENT, onSeek);
    return () => window.removeEventListener(SEEK_EVENT, onSeek);
  }, [youtubeId, linkOutOnly]);

  const src = start === null ? null : embedBase.replace(/([?&])start=\d+/, `$1start=${Math.floor(start)}`);

  // The play link that had focus is gone once the iframe replaces it: put focus on the player instead.
  useEffect(() => {
    if (!src || !focusPlayer.current) return;
    focusPlayer.current = false;
    iframeRef.current?.focus({ preventScroll: true });
  }, [src]);

  return (
    <div ref={rootRef} className={cn("relative aspect-video overflow-clip rounded-[4px] bg-espresso", className)}>
      {src ? (
        <iframe
          ref={iframeRef}
          src={src}
          title={title}
          className="absolute inset-0 size-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <a
          href={watchUrl}
          target={linkOutOnly ? "_blank" : undefined}
          rel={linkOutOnly ? "noopener noreferrer" : undefined}
          onPointerEnter={warm}
          onFocus={warm}
          onClick={(e) => {
            if (linkOutOnly) return;
            // Ctrl/Cmd/Shift/Alt-click or a middle click: let the browser open YouTube as asked.
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            e.preventDefault();
            focusPlayer.current = true;
            setStart(0);
          }}
          data-cursor={cursorLabel}
          data-cursor-tone={cursorLabel ? "light" : undefined}
          // The root clips its overflow, so the focus ring is drawn inside, over the thumbnail.
          // An outline on the link itself would be painted under the picture and the
          // gradient (positioned children paint after it), so the ring is ::after, above
          // them: a cream band inside an espresso one, which reads on any frame; under
          // forced colours, two system colours that differ from each other.
          className="group absolute inset-0 block focus-visible:outline-none after:pointer-events-none after:absolute after:inset-1.5 after:z-[2] after:rounded-[3px] after:border-2 after:border-cream after:opacity-0 after:outline-2 after:outline-espresso after:content-[''] focus-visible:after:opacity-100 forced-colors:after:border-[Canvas] forced-colors:after:outline-[Highlight]"
        >
          <span className={cn("absolute inset-0 block", pictureClassName)}>
            <span className="fx-zoom block size-full [--zoom:1.03] group-focus-visible:scale-[1.03]">
              {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-optimised file */}
              <img
                src={thumbnail.src}
                srcSet={thumbnail.srcSet}
                sizes={thumbnail.srcSet ? "(min-width: 1280px) 1200px, 100vw" : undefined}
                width={thumbnail.width}
                height={thumbnail.height}
                alt={thumbnail.alt}
                fetchPriority="high"
                className="size-full object-cover"
              />
            </span>
          </span>
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-espresso/70 via-espresso/0 to-espresso/0"
          />
          <span className="absolute bottom-4 left-4 flex items-center gap-4 sm:bottom-6 sm:left-6">
            <span className="grid size-16 place-items-center rounded-full bg-cream text-espresso shadow-[0_10px_30px_rgba(59,42,32,0.35)] transition-[scale] duration-700 ease-[var(--ease-out-expo)] group-hover:scale-110 group-focus-visible:scale-110 sm:size-20">
              <Play size={28} />
            </span>
            {/* Solid-ish scrim: the label sits over light parts of some thumbnails (faces, headphones). */}
            <span className="flex flex-col rounded-[4px] bg-espresso/90 px-3 py-2 text-cream">
              <span className="font-display text-lg font-bold sm:text-xl">{playLabel}</span>
              <span className="y-label">{runtimeLabel}</span>
            </span>
          </span>
        </a>
      )}
    </div>
  );
}
