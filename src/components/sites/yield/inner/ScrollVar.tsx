"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { trackScroll } from "../ui/scrollFrame";
import { usePrefersReducedMotion } from "../ui/useScrollProgress";

/**
 * Writes `--p` (0 → 1) on its wrapper as the page scrolls; CSS reads the
 * number (hero parallax, drifting rows) and nothing re-renders.
 *
 * - `range="leave"` (default): 0 while the wrapper's top is at or below the
 *   top of the viewport, 1 once it has moved up by its own height. For a
 *   wrapper that starts at the top of the page (a hero).
 * - `range="view"`: 0 at the top of the page, or when the wrapper comes up
 *   from the bottom edge if it starts below the fold; 1 once its bottom has
 *   gone over the top. For a part of a hero that is taller than the screen,
 *   so the part moves while it is on screen, not after it has left.
 *
 * Reduced motion and no-JS leave it unset, so the CSS fallback (0) shows the
 * resting layout.
 */
export function ScrollVar({
  className,
  range = "leave",
  children,
}: {
  className?: string;
  range?: "leave" | "view";
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced) {
      el.style.removeProperty("--p");
      return;
    }
    let written = "";
    return trackScroll(el, () => {
      const rect = el.getBoundingClientRect();
      let p = 0;
      if (range === "view") {
        const scrolled = window.scrollY;
        const top = rect.top + scrolled;
        const start = Math.max(0, top - window.innerHeight);
        const span = top + rect.height - start;
        p = span > 0 ? (scrolled - start) / span : 0;
      } else if (rect.height > 0) {
        p = -rect.top / rect.height;
      }
      const value = Math.min(1, Math.max(0, p)).toFixed(4);
      // clamped at either end it stays the same: nothing to restyle
      if (value === written) return;
      return () => el.style.setProperty("--p", (written = value));
    });
  }, [reduced, range]);

  return (
    <div ref={ref} className={className} data-scroll-var={range === "view" ? "view" : undefined}>
      {children}
    </div>
  );
}
