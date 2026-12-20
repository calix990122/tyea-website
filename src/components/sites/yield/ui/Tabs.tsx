"use client";

import { useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import styles from "./tabs.module.css";

/**
 * Accessible tabs (WAI-ARIA tabs pattern, arrow keys + Home/End).
 * Before hydration every panel renders stacked under its own heading,
 * so content is never hidden if JavaScript does not run.
 *
 * Motion (tabs.module.css): the selected tab's fill is one shape that slides
 * to the tab you pick, and the new panel fades up. Both only once someone
 * has picked a tab, never on load, and not with reduced motion.
 */
const subscribeNoop = () => () => {};

export function Tabs({
  label,
  tabs,
  className,
}: {
  label: string;
  tabs: { id: string; label: string; content: ReactNode }[];
  className?: string;
}) {
  const baseId = useId();
  // false during prerender + hydration, true once running in the browser
  const ready = useSyncExternalStore(subscribeNoop, () => true, () => false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Puts the fill under the selected tab before the browser paints, and keeps
  // it there when a tab changes size (web fonts arriving, a resized window).
  // Written straight to the list's style: no re-render for a measurement.
  useLayoutEffect(() => {
    const list = listRef.current;
    const tab = tabRefs.current[active];
    if (!ready || !list || !tab) return;
    const place = () => {
      list.style.setProperty("--ind-x", `${tab.offsetLeft}px`);
      list.style.setProperty("--ind-y", `${tab.offsetTop}px`);
      list.style.setProperty("--ind-w", `${tab.offsetWidth}px`);
      list.style.setProperty("--ind-h", `${tab.offsetHeight}px`);
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(list);
    for (const el of tabRefs.current) if (el) observer.observe(el);
    return () => observer.disconnect();
  }, [ready, active]);

  const pick = (i: number) => {
    rootRef.current?.setAttribute("data-anim", "");
    setActive(i);
  };

  const focusTab = (i: number) => {
    const next = (i + tabs.length) % tabs.length;
    pick(next);
    tabRefs.current[next]?.focus();
  };

  if (!ready) {
    return (
      <div className={cn("flex flex-col gap-10", className)}>
        {tabs.map((tab) => (
          <section key={tab.id} aria-label={tab.label}>
            <h3 className="y-label mb-4">{tab.label}</h3>
            {tab.content}
          </section>
        ))}
      </div>
    );
  }

  return (
    <div ref={rootRef} className={cn("flex flex-col gap-8", className)}>
      <div
        ref={listRef}
        role="tablist"
        aria-label={label}
        // The block padding (cancelled by the negative margin) and the md side
        // padding leave room for focus rings, which overflow-x would clip.
        // contain:inline-size keeps the row's full width out of the parent's
        // min-content size, so a row wider than the screen (EN home FAQ at
        // 320px) scrolls instead of widening the page. relative: the sliding
        // fill is placed against this row and scrolls with it.
        className="relative -mx-[var(--gutter)] -my-1.5 flex gap-2 overflow-x-auto px-[var(--gutter)] py-1.5 [contain:inline-size] [scrollbar-width:none] md:-mx-1.5 md:px-1.5"
      >
        <span aria-hidden="true" className={styles.indicator} />
        {tabs.map((tab, i) => {
          const selected = i === active;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => pick(i)}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") {
                  e.preventDefault();
                  focusTab(i + 1);
                } else if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  focusTab(i - 1);
                } else if (e.key === "Home") {
                  e.preventDefault();
                  focusTab(0);
                } else if (e.key === "End") {
                  e.preventDefault();
                  focusTab(tabs.length - 1);
                }
              }}
              // relative: paints the label above the sliding fill. The selected
              // tab's own background stays clear so the fill shows through.
              // Forced colours (Windows High Contrast) hide the fill, so the
              // selected tab takes the system Highlight pair instead. Without
              // forced-color-adjust: none the label would be repainted over it; that
              // also leaves the focus ring unforced, so it gets a system colour too.
              className={cn(
                "y-label relative min-h-11 shrink-0 rounded-[4px] border px-4 whitespace-nowrap transition-colors duration-300",
                selected
                  ? "border-espresso text-cream forced-colors:border-[color:Highlight] forced-colors:bg-[color:Highlight] forced-colors:text-[color:HighlightText] forced-colors:forced-color-adjust-none forced-colors:focus-visible:outline-[color:CanvasText]"
                  : "border-line-strong/60 text-espresso hover:border-espresso",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      {tabs.map((tab, i) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`${baseId}-panel-${tab.id}`}
          aria-labelledby={`${baseId}-tab-${tab.id}`}
          hidden={i !== active}
          tabIndex={0}
          className={cn(styles.panel, "focus-visible:outline-offset-8")}
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}
