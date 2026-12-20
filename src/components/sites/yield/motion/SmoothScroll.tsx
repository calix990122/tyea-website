"use client";

import Lenis from "lenis";
import { useEffect } from "react";

/**
 * Smooth wheel scrolling (Lenis), tuned for a weighted glide: each wheel
 * step sets a target and the page eases toward it with a long tail
 * (lerp 0.075: about a second to settle), instead of jumping a fixed
 * distance. It runs on the page's own scroll, so sticky sections, anchors,
 * keyboard scrolling and find-in-page all keep working; touch screens keep
 * their native scroll (and its own momentum). Off under
 * prefers-reduced-motion. Nested scrollers (the carousels) scroll natively;
 * the menu dialog is left alone, and Lenis stops by itself while the menu
 * holds the page still (autoToggle reads the root's overflow). Anchor links
 * (skip link, "Back to top") stay native so focus moves too.
 *
 * The instance is shared as window.__tyeaLenis: the page transition
 * (dom/transition.ts) resets and locks it while the sheet covers the page,
 * so a click never inherits a glide that was still under way.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.075,
      wheelMultiplier: 1,
      smoothWheel: true,
      syncTouch: false,
      autoToggle: true,
      allowNestedScroll: true,
      stopInertiaOnNavigate: true,
      prevent: (node) => node.id === "site-menu",
    });
    const shared = window as unknown as { __tyeaLenis?: Lenis };
    shared.__tyeaLenis = lenis;
    return () => {
      if (shared.__tyeaLenis === lenis) delete shared.__tyeaLenis;
      lenis.destroy();
    };
  }, []);

  return null;
}
