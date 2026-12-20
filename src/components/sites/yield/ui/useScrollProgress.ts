"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { trackScroll } from "./scrollFrame";

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReduced(callback: () => void) {
  const media = window.matchMedia(REDUCED_QUERY);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

/** True when the visitor asked the OS for less motion (false during prerender). */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false,
  );
}

/**
 * Scroll progress (0 → 1) of a tall "pinned" section: 0 when its top reaches
 * the top of the viewport, 1 when its bottom reaches the bottom.
 * Writes `--progress` on the element every frame (no React re-render) and
 * returns a coarse step index (0 … steps-1) for things that must re-render.
 * Under prefers-reduced-motion `reduced` is true: render the static layout.
 *
 * `to` writes the number on another element (`prop`, default `--progress`)
 * while the section itself is still the one measured: for a scene whose
 * subtree is large, since a custom property that inherits and changes in
 * every frame restyles every element below it (ProcessDialScene writes it on
 * the dial's ring, which no other element inherits from).
 */
export function useScrollProgress<T extends HTMLElement>(
  steps = 1,
  to?: { target: RefObject<Element | null>; prop: string },
): { ref: RefObject<T | null>; step: number; reduced: boolean } {
  const ref = useRef<T | null>(null);
  const [step, setStep] = useState(0);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced) {
      el.style.setProperty("--progress", "1");
      return;
    }
    let lastStep = -1;
    let written = "";
    let writtenOn: Element | null = null;
    return trackScroll(el, () => {
      const rect = el.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      const raw = travel > 0 ? -rect.top / travel : rect.top < 0 ? 1 : 0;
      const progress = Math.min(1, Math.max(0, raw));
      const value = progress.toFixed(4);
      const next = Math.min(steps - 1, Math.floor(progress * steps));
      const on = to?.target.current ?? el;
      const prop = on === el || !to ? "--progress" : to.prop;
      // clamped at either end it stays the same: nothing to restyle
      if (value === written && on === writtenOn && next === lastStep) return;
      return () => {
        if (value !== written || on !== writtenOn) {
          (on as HTMLElement).style.setProperty(prop, value);
          written = value;
          writtenOn = on;
        }
        if (next !== lastStep) {
          lastStep = next;
          setStep(next);
        }
      };
    });
  }, [steps, reduced, to]);

  return { ref, step: reduced ? steps - 1 : step, reduced };
}
