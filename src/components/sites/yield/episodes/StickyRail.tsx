"use client";

import { useCallback, useState, useSyncExternalStore, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import styles from "./episodes.module.css";

/** Space kept free under the rail while it sticks (px). */
const BOTTOM_GAP = 16;

/** True when the whole rail, placed at its sticky offset, ends inside the window. */
function fitsInWindow(el: HTMLElement): boolean {
  const top = parseFloat(getComputedStyle(el).top) || 0;
  return top + el.offsetHeight + BOTTOM_GAP <= window.innerHeight;
}

const noSubscription = () => () => {};

/**
 * The episode page's side rail. From lg up it sticks under the header, but
 * only while all of it fits in the window. A rail taller than the space left
 * (a short window, a long disclaimer, enlarged text) scrolls with the page
 * instead, so its last lines are never cut off. Re-checked when the rail or
 * the window changes size. Without JavaScript it scrolls with the page.
 */
export function StickyRail({ className, children }: { className?: string; children: ReactNode }) {
  const [el, setEl] = useState<HTMLDivElement | null>(null);

  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!el) return noSubscription();
      const observer = new ResizeObserver(onChange);
      observer.observe(el);
      window.addEventListener("resize", onChange);
      return () => {
        observer.disconnect();
        window.removeEventListener("resize", onChange);
      };
    },
    [el],
  );
  const getSnapshot = useCallback(() => (el ? fitsInWindow(el) : false), [el]);
  const fits = useSyncExternalStore(subscribe, getSnapshot, () => false);

  return (
    <div ref={setEl} data-fits={fits ? "" : undefined} className={cn(styles.stickyRail, className)}>
      {children}
    </div>
  );
}
