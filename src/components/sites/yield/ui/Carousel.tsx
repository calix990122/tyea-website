"use client";

import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { keepInRow } from "../episodes/keepInRow";
import { ArrowLeft, ArrowRight } from "./Icons";

/**
 * How far the track can scroll, from the slides' layout boxes. scrollWidth
 * alone also counts a slide that is moved with a transform (sliding in from
 * the right as the rail arrives), which made a row that fits look
 * scrollable until the next scroll or resize.
 */
function maxScroll(track: HTMLElement): number {
  const last = track.lastElementChild as HTMLElement | null;
  if (!last) return 0;
  const padEnd = parseFloat(getComputedStyle(track).paddingRight || "0") || 0;
  const contentEnd = Math.min(track.scrollWidth, last.offsetLeft + last.offsetWidth + padEnd);
  return Math.max(0, contentEnd - track.clientWidth);
}

/**
 * Native horizontal scroller with scroll-snap (the reference's portfolio and
 * news rails): Prev/Next buttons, arrow keys, a progress bar and an
 * "01 / 05" counter. Works as a plain swipeable list without JS.
 *
 * Motion: with a mouse the rail can be dragged: snapping pauses while
 * dragging, then it glides to the nearest slide (a quick flick goes on to the
 * next one), and the click that ends a drag never opens a card. Touch keeps
 * the browser's own swipe. The slides' entrance belongs to the rail that
 * uses the carousel (home/a/rail.module.css: .reveal / .slide / .clip).
 *
 * Children are the slides; set each slide's width with `itemClassName`.
 */
export function Carousel({
  label,
  children,
  itemClassName,
  prevLabel,
  nextLabel,
  showCounter = true,
  controlsPosition = "bottom",
  tone = "light",
  className,
}: {
  label: string;
  children: ReactNode;
  itemClassName?: string;
  prevLabel: string;
  nextLabel: string;
  showCounter?: boolean;
  controlsPosition?: "bottom" | "none";
  tone?: "light" | "dark";
  className?: string;
}) {
  const trackRef = useRef<HTMLUListElement>(null);
  const items = Children.toArray(children);
  const total = items.length;
  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(total > 1);
  // Starts true so the server HTML (and no-JS visitors) keep a focusable track.
  const [scrollable, setScrollable] = useState(true);
  // Mouse dragging: "dragging" while the button is down and moving, "settling"
  // while it glides to a slide (snapping stays off until then).
  const [drag, setDrag] = useState<"idle" | "dragging" | "settling">("idle");
  const dragRef = useRef<{ id: number; x: number; left: number; moved: boolean; lastX: number; lastT: number; v: number } | null>(null);
  const suppressClick = useRef(false);

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const max = maxScroll(track);
    const left = track.scrollLeft;
    setProgress(max > 0 ? left / max : 1);
    setCanPrev(left > 4);
    setCanNext(left < max - 4);
    setScrollable(max > 4);
    const slides = Array.from(track.children) as HTMLElement[];
    const start = track.getBoundingClientRect().left + parseFloat(getComputedStyle(track).paddingLeft || "0");
    let best = 0;
    let bestDist = Infinity;
    slides.forEach((slide, i) => {
      const dist = Math.abs(slide.getBoundingClientRect().left - start);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });
    // Only snap the counter to the last slide when the track can actually scroll.
    setIndex(max > 4 && left >= max - 4 ? slides.length - 1 : best);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    measure();
    let frame = 0;
    const onScroll = () => {
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          measure();
        });
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      track.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [measure]);

  const go = useCallback((dir: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const slide = track.children[0] as HTMLElement | undefined;
    const gap = parseFloat(getComputedStyle(track).columnGap || "0");
    const step = slide ? slide.getBoundingClientRect().width + gap : track.clientWidth * 0.8;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollBy({ left: dir * step, behavior: reduce ? "auto" : "smooth" });
  }, []);

  // After a drag: glide to the slide nearest to where a flick would carry the rail.
  const settle = useCallback((velocity: number) => {
    const track = trackRef.current;
    if (!track) return;
    const max = maxScroll(track);
    const padLeft = parseFloat(getComputedStyle(track).scrollPaddingLeft || "0") || 0;
    const projected = track.scrollLeft - velocity * 220;
    let target = track.scrollLeft;
    let bestDist = Infinity;
    for (const slide of Array.from(track.children) as HTMLElement[]) {
      const left = Math.min(Math.max(slide.offsetLeft - padLeft, 0), max);
      const dist = Math.abs(left - projected);
      if (dist < bestDist) {
        bestDist = dist;
        target = left;
      }
    }
    track.scrollTo({ left: target, behavior: "smooth" });
  }, []);

  // Snapping comes back once the glide has finished.
  useEffect(() => {
    if (drag !== "settling") return;
    const track = trackRef.current;
    const done = () => setDrag("idle");
    const timer = window.setTimeout(done, 700);
    track?.addEventListener("scrollend", done, { once: true });
    return () => {
      window.clearTimeout(timer);
      track?.removeEventListener("scrollend", done);
    };
  }, [drag]);

  const endDrag = (e: React.PointerEvent<HTMLUListElement>, cancelled: boolean) => {
    const d = dragRef.current;
    if (!d || e.pointerId !== d.id) return;
    dragRef.current = null;
    if (!d.moved) return;
    if (!cancelled) {
      // The click that follows this pointerup must not open the card under it.
      suppressClick.current = true;
      window.setTimeout(() => {
        suppressClick.current = false;
      }, 0);
    }
    setDrag("settling");
    settle(cancelled ? 0 : d.v);
  };

  const pad = (n: number) => String(n).padStart(2, "0");
  const dark = tone === "dark";
  // At either end a button is aria-disabled, not disabled: a disabled button
  // drops keyboard focus (to <body>) the moment the rail reaches its end under
  // it. It stays focusable, does nothing, and dims its border and icon rather
  // than itself (the same look as before), so a focus ring on it stays at full
  // strength. Only the text colour is animated, as before: the dimming is instant.
  const arrowButton = cn(
    "y-wipe grid size-11 place-items-center rounded-[4px] border transition-[color] duration-500 aria-disabled:cursor-default aria-disabled:[&>svg]:opacity-35",
    // The wipe also fills on keyboard focus, so the icon colour swaps on focus too
    // (but not on a disabled button, which has no wipe).
    dark
      ? "border-cream/40 text-cream hover:text-espresso focus-visible:text-espresso [--wipe:var(--color-cream)] aria-disabled:border-cream/14 aria-disabled:hover:text-cream aria-disabled:focus-visible:text-cream"
      : "border-espresso/30 text-espresso hover:text-cream focus-visible:text-cream [--wipe:var(--color-espresso)] aria-disabled:border-espresso/10 aria-disabled:hover:text-espresso aria-disabled:focus-visible:text-espresso",
  );

  return (
    <div className={cn("flex flex-col gap-6", className)}>
      <ul
        ref={trackRef}
        className="y-scroller focus-visible:outline-offset-[-2px]"
        aria-label={label}
        tabIndex={scrollable ? 0 : undefined}
        data-draggable={scrollable ? "" : undefined}
        data-drag={drag === "idle" ? undefined : drag}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" || e.button !== 0 || !scrollable) return;
          const now = performance.now();
          dragRef.current = { id: e.pointerId, x: e.clientX, left: e.currentTarget.scrollLeft, moved: false, lastX: e.clientX, lastT: now, v: 0 };
        }}
        onPointerMove={(e) => {
          const d = dragRef.current;
          if (!d || e.pointerId !== d.id) return;
          const dx = e.clientX - d.x;
          if (!d.moved) {
            if (Math.abs(dx) < 6) return;
            d.moved = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            setDrag("dragging");
          }
          e.currentTarget.scrollLeft = d.left - dx;
          const now = performance.now();
          const dt = Math.max(now - d.lastT, 1);
          d.v = 0.8 * ((e.clientX - d.lastX) / dt) + 0.2 * d.v;
          d.lastX = e.clientX;
          d.lastT = now;
        }}
        onPointerUp={(e) => endDrag(e, false)}
        onPointerCancel={(e) => endDrag(e, true)}
        onClickCapture={(e) => {
          if (!suppressClick.current) return;
          suppressClick.current = false;
          e.preventDefault();
          e.stopPropagation();
        }}
        // No native drag-and-drop ghost of a card's link or picture.
        onDragStart={(e) => e.preventDefault()}
        // A card that takes keyboard focus while partly off the track is
        // scrolled fully into view, at its snap position.
        onFocus={(e) => {
          const track = e.currentTarget;
          const target = e.target;
          if (target === track || !(target instanceof Node)) return;
          const slide = Array.from(track.children).find((li) => li.contains(target));
          if (slide) keepInRow(track, slide, "start");
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") {
            e.preventDefault();
            go(1);
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            go(-1);
          }
        }}
      >
        {items.map((item, i) => (
          <li key={i} className={cn("min-w-0", itemClassName)} aria-label={`${i + 1} / ${total}`}>
            {item}
          </li>
        ))}
      </ul>
      {controlsPosition === "bottom" && total > 1 ? (
        <div className="y-js-only y-container flex items-center gap-4 sm:gap-6">
          <div
            className={cn("relative h-px flex-1 overflow-hidden", dark ? "bg-line-dark" : "bg-line")}
            aria-hidden="true"
          >
            <div
              className={cn("absolute inset-y-0 left-0 w-full origin-left", dark ? "bg-cream" : "bg-espresso")}
              style={{ transform: `scaleX(${Math.max(0.08, progress)})` }}
            />
          </div>
          {showCounter ? (
            <p className="y-label tabular-nums" aria-live="polite">
              <span className="sr-only">{label} </span>
              {pad(index + 1)} / {pad(total)}
            </p>
          ) : null}
          <div className="flex gap-2">
            <button
              type="button"
              data-cursor-snap
              onClick={() => canPrev && go(-1)}
              aria-disabled={!canPrev}
              aria-label={prevLabel}
              className={arrowButton}
            >
              <ArrowLeft size={18} />
            </button>
            <button
              type="button"
              data-cursor-snap
              onClick={() => canNext && go(1)}
              aria-disabled={!canNext}
              aria-label={nextLabel}
              className={arrowButton}
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
