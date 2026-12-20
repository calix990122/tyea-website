"use client";

import { useEffect, useRef } from "react";
import type { JourneyPlace } from "@/lib/globe-places";
import type { Lang } from "@/lib/i18n";
import { GlobeJourney, type JourneyWords } from "./GlobeJourney";
import "./globe.css";

export interface HeroGlobeWords {
  /** The globe's accessible name: what it shows and how to turn it. */
  label: string;
  /** The small label next to Taiwan's dot. */
  place: string;
  /** The pause button, while it turns. */
  pause: string;
  /** The same button, once stopped. */
  play: string;
  /** The word in the round cursor label over it (CursorFx). */
  cursor: string;
  /** A pin's name for screen readers: "{place}" is the place. */
  pin: string;
}

/**
 * The dotted globe in the TYEA home hero. The drawing, dragging and keys
 * are in motion/dom/globe.ts (framework-free); the layout is in globe.css.
 *
 * The server sends an empty box: without JavaScript there is no globe, and
 * the box takes no room ((scripting: enabled) in globe.css). Once the page
 * has hydrated and the browser is idle, the globe's code and map load on
 * their own (a separate chunk, outside the page's first download), and it
 * fades in. With a mouse it drifts a little slower than the page as it
 * scrolls (data-speed, motion/dom/depth.ts; see globe.css).
 *
 * The places TYEA's videos mention are pins on it (data-globe-places, from
 * src/content/globe-places.ts); a pin opens the close-up view of that
 * place with the videos beside it (GlobeJourney).
 */
export function HeroGlobe({
  words,
  places,
  journey,
  lang,
  className,
}: {
  words: HeroGlobeWords;
  places: JourneyPlace[];
  journey: JourneyWords;
  lang: Lang;
  className?: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const pins = JSON.stringify(
    places.map((p) => ({ id: p.id, lat: p.lat, lon: p.lon, name: p.name, label: words.pin.replace("{place}", p.name) })),
  );

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let gone = false;
    let stop: (() => void) | undefined;

    const start = () => {
      import("../motion/dom/globe")
        .then(({ startGlobe }) => {
          if (!gone) stop = startGlobe(el);
        })
        // Offline or a failed download: the hero reads the same without it.
        .catch(() => {});
    };

    const idle = typeof window.requestIdleCallback === "function";
    const handle = idle ? window.requestIdleCallback(start, { timeout: 2000 }) : window.setTimeout(start, 400);

    return () => {
      gone = true;
      if (idle) window.cancelIdleCallback(handle);
      else window.clearTimeout(handle);
      stop?.();
    };
  }, []);

  return (
    // A cream globe on the cream hero: the cursor stays espresso over it (a
    // canvas would otherwise count as a picture and turn the cursor cream).
    <div data-hero-globe="" data-cursor-tone="dark" className={className}>
      <div data-hero-globe-depth="" data-speed="0.88">
        <div
          ref={host}
          data-globe=""
          data-globe-label={words.label}
          data-globe-place={words.place}
          data-globe-pause={words.pause}
          data-globe-play={words.play}
          data-globe-cursor={words.cursor}
          data-globe-places={pins}
        />
      </div>
      <GlobeJourney host={host} places={places} words={journey} lang={lang} />
    </div>
  );
}
