"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { PT_REVEAL_EVENT } from "../motion/dom/transition";

/** Longest a first screen of reveals waits for the page transition's sheet to lift. */
const SHEET_WAIT = 2500;

/**
 * Fades elements marked `data-reveal` up into view as they scroll in.
 * Server HTML stays fully visible (no-JS and crawlers see everything);
 * only elements that start below the fold are hidden, then revealed.
 * Skipped entirely under prefers-reduced-motion.
 * Keyboard focus inside a hidden or fading block shows it at once.
 * Stagger: give siblings `style={{ "--reveal-delay": "120ms" }}`.
 *
 * Under the page transition's sheet (<html data-pt> "cover", "hold" or
 * "arrive"), the new page's first screen is not shown at once but held back
 * and revealed as the sheet lifts (the "tyea:pt-reveal" event).
 */
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    // "pending" is picked up again: when this effect re-runs (React Strict Mode
    // runs it twice in dev, Fast Refresh, a route change that keeps part of the
    // DOM), the previous cleanup disconnected the observer that was watching
    // those elements, and they would otherwise stay invisible.
    const elements = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]")).filter(
      (el) => el.dataset.reveal === "" || el.dataset.reveal === "true" || el.dataset.reveal === "pending",
    );
    const viewportH = window.innerHeight;
    const sheet = document.documentElement.dataset.pt;
    const underSheet = sheet === "cover" || sheet === "hold" || sheet === "arrive";
    // The first screen, kept for the moment the sheet lifts.
    const held: HTMLElement[] = [];
    // Measure every element first and only then change any of them: a write to
    // data-reveal between two reads makes the browser redo style and layout for
    // the next read, once per element (tens of times on a long page, during
    // load). The pending styles only move, fade or clip, so they would not have
    // changed what the later reads measure anyway.
    const tops = elements.map((el) => (el.dataset.reveal === "pending" ? 0 : el.getBoundingClientRect().top));
    for (const [i, el] of elements.entries()) {
      if (el.dataset.reveal === "pending") continue;
      const inView = tops[i] < viewportH * 0.92;
      if (inView && underSheet) {
        el.dataset.reveal = "pending";
        held.push(el);
      } else el.dataset.reveal = inView ? "done" : "pending";
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          el.dataset.reveal = "in";
          observer.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.01 },
    );
    for (const el of elements) {
      if (el.dataset.reveal === "pending" && !held.includes(el)) observer.observe(el);
    }

    let sheetTimer = 0;
    const onSheetLift = () => {
      window.clearTimeout(sheetTimer);
      window.removeEventListener(PT_REVEAL_EVENT, onSheetLift);
      for (const el of held) if (el.dataset.reveal === "pending") el.dataset.reveal = "in";
      held.length = 0;
    };
    if (held.length) {
      window.addEventListener(PT_REVEAL_EVENT, onSheetLift);
      sheetTimer = window.setTimeout(onSheetLift, SHEET_WAIT);
    }

    // Keyboard focus must never sit on something invisible. Tab can bring a
    // block only to the bottom edge, where the observer above doesn't fire,
    // or focus it mid-fade: show every block around the focused element at
    // once ("done" has no transition).
    const onFocusIn = (e: FocusEvent) => {
      let el = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-reveal]") : null;
      while (el) {
        if (el.dataset.reveal === "pending" || el.dataset.reveal === "in") {
          el.dataset.reveal = "done";
          observer.unobserve(el);
        }
        el = el.parentElement?.closest<HTMLElement>("[data-reveal]") ?? null;
      }
    };
    document.addEventListener("focusin", onFocusIn);

    return () => {
      observer.disconnect();
      document.removeEventListener("focusin", onFocusIn);
      // Anything still held stays "pending" and is picked up by the next run.
      window.clearTimeout(sheetTimer);
      window.removeEventListener(PT_REVEAL_EVENT, onSheetLift);
    };
  }, [pathname]);

  return null;
}
