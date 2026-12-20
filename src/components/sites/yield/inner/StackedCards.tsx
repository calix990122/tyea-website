"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { trackScroll } from "../ui/scrollFrame";
import { usePrefersReducedMotion } from "../ui/useScrollProgress";
import styles from "./inner.module.css";

/* Same condition as `.stack` / `.stackItem` in inner.module.css. The height
   floor keeps every card shorter than the room under the header, so no part
   of a stuck card is ever out of reach. */
const STACKED = "(min-width: 64rem) and (min-height: 42rem)";

/**
 * The reference's stacked cards (Partners: "How we partner"): on large,
 * tall enough screens each <li> (give it `styles.stackItem` from
 * inner.module.css and a `--k` index) is sticky,
 * the next card slides over it, and the covered card shrinks and dims a
 * little. This leaf only measures and writes `--under` (0 → 1) on each <li>;
 * the cards themselves are server-rendered children. Smaller screens and
 * reduced motion get a plain list; without JavaScript the cards still
 * stack, just without the shrink.
 *
 * Keyboard focus is never left under a later card (WCAG 2.4.11): when focus
 * lands on a control that a later card covers (Shift+Tab back up the list),
 * the page scrolls to where that card sits before it sticks. Without
 * JavaScript the list has no `data-enhanced`, and CSS unsticks the cards
 * while keyboard focus is inside it instead.
 */
export function StackedCards({
  children,
  className,
  label,
}: {
  children: ReactNode;
  className?: string;
  label?: string;
}) {
  const ref = useRef<HTMLOListElement | null>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const list = ref.current;
    if (!list) return;
    // focus is handled here from now on (turns off the CSS-only fallback)
    list.setAttribute("data-enhanced", "");
    const items = () => Array.from(list.children) as HTMLElement[];
    const reset = () => items().forEach((el) => el.style.removeProperty("--under"));
    if (reduced) {
      reset();
      return () => list.removeAttribute("data-enhanced");
    }
    const media = window.matchMedia(STACKED);
    const stop = trackScroll(list, () => {
      const cards = items();
      if (!media.matches) return reset;
      const unders: string[] = [];
      for (let i = 0; i < cards.length; i++) {
        const next = cards[i + 1];
        if (!next) {
          unders.push("0");
          continue;
        }
        const top = cards[i].getBoundingClientRect().top;
        const height = cards[i].offsetHeight;
        const nextTop = next.getBoundingClientRect().top;
        const under = height > 0 ? Math.min(1, Math.max(0, (top + height - nextTop) / height)) : 0;
        unders.push(under.toFixed(4));
      }
      return () =>
        cards.forEach((card, i) => {
          if (card.style.getPropertyValue("--under") !== unders[i]) card.style.setProperty("--under", unders[i]);
        });
    });

    const reveal = (target: HTMLElement) => {
      if (!media.matches || !list.contains(target)) return;
      const cards = items();
      const k = cards.findIndex((card) => card.contains(target));
      if (k < 0) return;
      const box = target.getBoundingClientRect();
      const covered = cards.slice(k + 1).some((card) => {
        const r = card.getBoundingClientRect();
        return r.top < box.bottom && r.bottom > box.top && r.left < box.right && r.right > box.left;
      });
      if (!covered) return;
      // Where card k starts in the document when nothing is stuck: the list's
      // content top plus the cards (and gaps) before it.
      const style = getComputedStyle(list);
      const gap = parseFloat(style.rowGap) || 0;
      let natural =
        list.getBoundingClientRect().top +
        window.scrollY +
        (parseFloat(style.borderTopWidth) || 0) +
        (parseFloat(style.paddingTop) || 0);
      for (let j = 0; j < k; j++) natural += cards[j].offsetHeight + gap;
      const stuckAt = parseFloat(getComputedStyle(cards[k]).top) || 0;
      window.scrollTo({ top: Math.max(0, natural - stuckAt), behavior: "instant" });
    };
    // Runs after the browser's own scroll-into-view for the newly focused element.
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target;
      if (target instanceof HTMLElement) requestAnimationFrame(() => reveal(target));
    };

    list.addEventListener("focusin", onFocusIn);
    return () => {
      stop();
      list.removeEventListener("focusin", onFocusIn);
      list.removeAttribute("data-enhanced");
    };
  }, [reduced]);

  return (
    <ol ref={ref} aria-label={label} className={cn("flex flex-col", styles.stack, className)}>
      {children}
    </ol>
  );
}
