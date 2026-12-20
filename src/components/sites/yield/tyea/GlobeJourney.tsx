"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type RefObject } from "react";
import { createPortal, flushSync } from "react-dom";
import type { tyeaCopy } from "@/content/copy/tyea";
import type { JourneyPlace } from "@/lib/globe-places";
import { HTML_LANG, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { approachGlobe, releaseGlobe, type Approach } from "../motion/dom/approach";
import { GLOBE_OPEN_EVENT, type GlobeOpenDetail } from "../motion/dom/globe";
import type { Journey } from "../motion/dom/journey";
import { ArrowRight, ArrowUpRight, Close, Play } from "../ui/Icons";
import s from "./journey.module.css";

export type JourneyWords = (typeof tyeaCopy)["en"]["hero"]["journey"];

/** From a pin's press until the clouds cover the screen and the view takes over under them (ms). */
const COVER = 680;

/** The clouds the flight passes through: where each starts (% of the screen), its size and delay. */
const CLOUDS: { x: number; y: number; s: number; d: number }[] = [
  { x: 22, y: 30, s: 52, d: 0 },
  { x: 74, y: 24, s: 46, d: 70 },
  { x: 48, y: 62, s: 60, d: 130 },
  { x: 12, y: 74, s: 40, d: 190 },
  { x: 86, y: 70, s: 50, d: 250 },
  { x: 58, y: 14, s: 38, d: 310 },
  { x: 34, y: 46, s: 56, d: 370 },
  { x: 66, y: 50, s: 44, d: 430 },
  { x: 50, y: 86, s: 48, d: 490 },
  { x: 8, y: 40, s: 42, d: 550 },
  { x: 92, y: 36, s: 40, d: 610 },
  { x: 42, y: 22, s: 50, d: 670 },
  { x: 28, y: 88, s: 44, d: 730 },
];

const noSubscribe = () => () => {};

const fill = (text: string, values: Record<string, string>) => text.replace(/\{(\w+)\}/g, (_, k) => values[k] ?? "");

/**
 * The close-up view of a place in TYEA's videos, opened from a pin on the
 * home globe (motion/dom/globe.ts fires GLOBE_OPEN_EVENT on the globe's
 * root, `host`). As the hero's globe glides to the middle (approach.ts),
 * clouds sweep in from both sides of the screen; under them a modal dialog
 * over the whole screen takes over, and they part to the sides on the
 * canvas globe (motion/dom/journey.ts) flying into the place; it settles
 * on the left (on top, on phones); the panel on the right lists the moments
 * that mention the place. A YIELD moment plays from its second (a
 * youtube-nocookie player, loaded only on Play), an 8.bit.money one links to
 * its reel. Other places can be chosen from the panel, or by their pins.
 *
 * Escape or the close button pulls back to the page and gives focus back to
 * the pin. While it is open, <html data-journey> rests the hero's globe and
 * the page doesn't scroll. Reduced motion: no flight, clouds or slides.
 */
export function GlobeJourney({
  host,
  places,
  words,
  lang,
}: {
  host: RefObject<HTMLElement | null>;
  places: JourneyPlace[];
  words: JourneyWords;
  lang: Lang;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const journey = useRef<Journey | null>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const player = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  // the hero's globe, glided to the middle before the dive (motion/dom/approach.ts)
  const approach = useRef<Approach | null>(null);
  // from a pin's press until the hero is back as it was
  const busy = useRef(false);
  const [placeId, setPlaceId] = useState<string | null>(null);
  const [momentKey, setMomentKey] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  // the clouds' cover over the glide, until the dive starts under them
  const coverTimer = useRef(0);
  const [phase, setPhase] = useState<"closed" | "gather" | "fly" | "hop" | "open" | "closing">("closed");
  const [glided, setGlided] = useState(false);

  const mounted = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
  const place = places.find((p) => p.id === placeId) ?? null;
  const moment = place?.moments.find((m) => m.key === momentKey) ?? place?.moments[0] ?? null;

  const settle = useCallback((next: "fly" | "hop") => {
    window.clearTimeout(timer.current);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setPhase("open");
      return;
    }
    setPhase(next);
    timer.current = window.setTimeout(() => setPhase("open"), next === "fly" ? 1500 : 900);
  }, []);

  const select = useCallback(
    (id: string) => {
      panel.current?.scrollTo({ top: 0 });
      setPlaceId(id);
      setMomentKey(null);
      setPlaying(false);
      journey.current?.flyTo(id);
      settle("hop");
    },
    [settle],
  );

  const finish = useCallback(() => {
    window.clearTimeout(timer.current);
    window.clearTimeout(coverTimer.current);
    journey.current?.destroy();
    journey.current = null;
    if (dialog.current?.open) dialog.current.close();
    delete document.documentElement.dataset.journey;
    const lenis = (window as unknown as { __tyeaLenis?: { start(): void } }).__tyeaLenis;
    const trip = approach.current;
    approach.current = null;
    if (trip) {
      void trip.back().then(() => {
        lenis?.start();
        busy.current = false;
      });
    } else {
      lenis?.start();
      busy.current = false;
    }
    setPhase("closed");
    setPlaceId(null);
    setPlaying(false);
  }, []);

  const close = async () => {
    if (phase === "closing" || phase === "closed") return;
    setPhase("closing");
    setPlaying(false);
    await journey.current?.close();
    finish();
    const back = returnTo.current;
    // (the hero is still gliding back: the page must not scroll to it)
    if (back?.isConnected && !back.hidden) back.focus({ preventScroll: true });
    else host.current?.querySelector<HTMLElement>("[data-globe-stage]")?.focus({ preventScroll: true });
  };

  // the canvas's pin clicks reach the latest `select`
  const selectRef = useRef(select);
  useEffect(() => {
    selectRef.current = select;
  }, [select]);

  // a pin on the hero's globe opens it
  useEffect(() => {
    const root = host.current;
    if (!root) return;
    const onOpen = (e: Event) => {
      const d = (e as CustomEvent<GlobeOpenDetail>).detail;
      const dlg = dialog.current;
      const cv = canvas.current;
      if (!dlg || !cv || dlg.open || busy.current) return;
      busy.current = true;
      returnTo.current = d.from;
      (window as unknown as { __tyeaLenis?: { stop(): void } }).__tyeaLenis?.stop();

      // render the panel first, so showModal can put focus in it
      // (already in its "fly" place, so it doesn't flash in and slide away)
      const fillPanel = () => {
        setPlaceId(d.id);
        setMomentKey(null);
        setPlaying(false);
        settle("fly");
      };

      const dive = (from: { cx: number; cy: number; r: number }) => {
        flushSync(fillPanel);
        if (!dlg.open) dlg.showModal();
        // the panel scrolls, so the browser would focus the panel itself; and
        // the panel is still off to the side: focusing must not scroll to it
        closeButton.current?.focus({ preventScroll: true });
        document.documentElement.dataset.journey = "";
        import("../motion/dom/journey")
          .then(({ startJourney }) => {
            if (!dlg.open) return;
            journey.current?.destroy();
            journey.current = startJourney({
              canvas: cv,
              host: dlg,
              pins: places.map((p) => ({ id: p.id, lat: p.lat, lon: p.lon, name: p.name })),
              from: { ...from, lon: d.lon, lat: d.lat },
              to: d.id,
              onSelect: (id) => selectRef.current(id),
            });
          })
          .catch(() => {});
      };

      // The globe glides to the middle of the screen and the words slide
      // away to the left while clouds gather from both sides over it (the
      // view is open but see-through, "gather"); once they cover the screen
      // the dive starts under them, from where the globe is heading, and they
      // part to the sides. No pause between the two. Not under reduced motion.
      const globe = root.closest<HTMLElement>("[data-hero-globe]");
      const stage = root.querySelector<HTMLElement>("[data-globe-stage]");
      const text = root.closest("[data-globe-scope]")?.querySelector<HTMLElement>("[data-hero-text]") ?? null;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced || !globe || !stage || typeof globe.animate !== "function") {
        flushSync(() => setGlided(false));
        dive({ cx: d.cx, cy: d.cy, r: d.r });
        return;
      }
      // as little as possible on the press itself, so the glide and the
      // clouds start at once: the panel and the view are made under the clouds
      const a = approachGlobe(globe, stage, text);
      approach.current = a;
      flushSync(() => {
        setGlided(true);
        setPhase("gather");
      });
      dlg.showModal();
      void import("../motion/dom/journey").catch(() => {});
      coverTimer.current = window.setTimeout(() => {
        if (dlg.open) dive({ cx: a.cx, cy: a.cy, r: d.r * a.scale });
      }, COVER);
    };
    root.addEventListener(GLOBE_OPEN_EVENT, onOpen);
    return () => root.removeEventListener(GLOBE_OPEN_EVENT, onOpen);
  }, [host, places, settle]);

  // load the view's code and fine map while the browser is idle, or as soon
  // as the pointer comes over the globe, so it is ready when a pin is pressed
  useEffect(() => {
    let loaded = false;
    const load = () => {
      if (loaded) return;
      loaded = true;
      void import("../motion/dom/journey").catch(() => {});
    };
    const root = host.current;
    root?.addEventListener("pointerover", load, { once: true, passive: true });
    root?.addEventListener("focusin", load, { once: true });
    const idle = typeof window.requestIdleCallback === "function";
    const id = idle ? window.requestIdleCallback(load, { timeout: 3000 }) : window.setTimeout(load, 2500);
    return () => {
      root?.removeEventListener("pointerover", load);
      root?.removeEventListener("focusin", load);
      if (idle) window.cancelIdleCallback(id);
      else window.clearTimeout(id);
    };
  }, [host]);

  // leaving the page (or the component) with it open
  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      window.clearTimeout(coverTimer.current);
      journey.current?.destroy();
      releaseGlobe();
      if (document.documentElement.dataset.journey !== undefined) {
        delete document.documentElement.dataset.journey;
        (window as unknown as { __tyeaLenis?: { start(): void } }).__tyeaLenis?.start();
      }
    },
    [],
  );

  const count = place ? (place.moments.length === 1 ? words.one : fill(words.many, { n: String(place.moments.length) })) : "";
  const embed =
    moment?.youtubeId != null
      ? `https://www.youtube-nocookie.com/embed/${moment.youtubeId}?autoplay=1&rel=0&playsinline=1&start=${moment.t ?? 0}`
      : null;

  // rendered at the end of <body>: inside the hero it would share the
  // transforms of the words that slide away (motion/dom/approach.ts), and
  // the panel's own slide would be lost under them
  if (!mounted) return null;
  return createPortal(
    <dialog
      ref={dialog}
      className={s.dialog}
      data-journey-view=""
      data-phase={phase}
      data-glided={glided ? "" : undefined}
      aria-labelledby="journey-place"
      onCancel={(e) => {
        e.preventDefault();
        void close();
      }}
      // the browser can close it itself (a second Escape): tidy up all the same
      onClose={() => {
        if (journey.current || document.documentElement.dataset.journey !== undefined) finish();
      }}
    >
      <canvas ref={canvas} className={s.canvas} aria-hidden="true" data-cursor-tone="dark" />
      <div className={s.clouds} aria-hidden="true">
        <span className={s.fog} data-side="left" />
        <span className={s.fog} data-side="right" />
        {CLOUDS.map((c, i) => (
          <span
            key={i}
            className={s.cloud}
            style={
              {
                "--side": c.x < 50 ? -1 : 1,
                "--x": `${c.x}%`,
                "--y": `${c.y}%`,
                "--s": `${c.s}vmax`,
                "--d": `${c.d}ms`,
                "--tx": `${(c.x - 50) * 1.6}vw`,
                "--ty": `${(c.y - 50) * 1.6}vh`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      {place && moment && (
        <section ref={panel} className={s.panel} data-lenis-prevent="">
          <div className={s.top}>
            <p className="y-label text-muted-ink">{words.eyebrow}</p>
            <button ref={closeButton} type="button" className={s.close} onClick={() => void close()}>
              <span>{words.close}</span>
              <Close size={18} />
            </button>
          </div>

          <h2 id="journey-place" className={cn("y-h2", s.name)}>
            {place.name}
          </h2>
          <p className={cn(s.sub, "text-muted-ink")}>
            <span lang={HTML_LANG[lang === "en" ? "zh" : "en"]}>{place.otherName}</span>
            <span aria-hidden="true"> · </span>
            <span>{count}</span>
          </p>

          {/* the player: a picture with Play until pressed (nothing from YouTube loads before) */}
          <div ref={player} className={cn(s.player, moment.series === "8bit" && s.playerPx)}>
            {moment.series === "yield" && playing && embed ? (
              <iframe
                key={moment.key}
                src={embed}
                title={fill(words.playerTitle, { title: moment.title })}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            ) : (
              <>
                {moment.image && (
                  // eslint-disable-next-line @next/next/no-img-element -- static export, pre-optimised file
                  <img
                    key={moment.key}
                    src={moment.image.src}
                    srcSet={moment.image.srcSet}
                    sizes="(min-width: 1024px) 38vw, 92vw"
                    width={moment.image.width}
                    height={moment.image.height}
                    alt=""
                    decoding="async"
                  />
                )}
                {moment.series === "yield" ? (
                  <button type="button" className={s.play} onClick={() => setPlaying(true)}>
                    <span className={s.disc} aria-hidden="true">
                      <Play />
                    </span>
                    <span>{fill(words.play, { t: moment.stamp ?? "0:00" })}</span>
                  </button>
                ) : (
                  <a className={s.play} href={moment.href} target="_blank" rel="noopener noreferrer">
                    <span className={s.disc} aria-hidden="true">
                      <ArrowUpRight />
                    </span>
                    <span>{words.reel}</span>
                  </a>
                )}
              </>
            )}
          </div>

          <div className={s.now}>
            <p className="y-label text-muted-ink">
              {moment.label}
              {moment.stamp && (
                <>
                  <span aria-hidden="true"> · </span>
                  {words.at ? `${words.at} ${moment.stamp}` : moment.stamp}
                </>
              )}
            </p>
            <p className={s.line}>{moment.line}</p>
            <p className={cn(s.title, "text-muted-ink")} lang={HTML_LANG[moment.titleLang]}>
              {moment.title}
            </p>
            <div className={s.links}>
              {moment.series === "yield" ? (
                <>
                  <a href={moment.href} className={s.link} onClick={finish}>
                    {words.episodePage}
                    <ArrowRight className="size-4" />
                  </a>
                  {moment.watch && (
                    <a href={moment.watch} className={s.link} target="_blank" rel="noopener noreferrer">
                      {words.youtube}
                      <ArrowUpRight className="size-4" />
                    </a>
                  )}
                </>
              ) : (
                <a href={moment.href} className={s.link} target="_blank" rel="noopener noreferrer">
                  {words.reel}
                  <ArrowUpRight className="size-4" />
                </a>
              )}
            </div>
          </div>

          {place.moments.length > 1 && (
            <ol className={s.moments}>
              {place.moments.map((m) => (
                <li key={m.key}>
                  <button
                    type="button"
                    aria-pressed={m.key === moment.key}
                    className={s.moment}
                    onClick={() => {
                      setMomentKey(m.key);
                      setPlaying(false);
                      // the player changes above: bring it into view
                      const box = player.current?.getBoundingClientRect();
                      if (box && box.top < (panel.current?.getBoundingClientRect().top ?? 0)) {
                        const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                        player.current?.scrollIntoView({ block: "start", behavior: smooth ? "smooth" : "auto" });
                      }
                    }}
                  >
                    <span className="y-label">
                      {m.label}
                      {m.stamp && <span className="text-muted-ink"> · {m.stamp}</span>}
                    </span>
                    <span className={s.momentLine}>{m.line}</span>
                  </button>
                </li>
              ))}
            </ol>
          )}

          <nav aria-label={words.others} className={s.others}>
            <p className="y-label text-muted-ink">{words.others}</p>
            <ul>
              {places
                .filter((p) => p.id !== place.id)
                .map((p) => (
                  <li key={p.id}>
                    <button type="button" className={s.chip} onClick={() => select(p.id)}>
                      {p.name}
                    </button>
                  </li>
                ))}
            </ul>
          </nav>
        </section>
      )}
    </dialog>,
    document.body,
  );
}
