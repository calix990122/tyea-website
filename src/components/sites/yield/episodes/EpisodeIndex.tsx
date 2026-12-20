"use client";

import { useSearchParams } from "next/navigation";
import {
  Suspense,
  useEffect,
  useId,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type FocusEvent,
  type ReactNode,
} from "react";
import { episodesCopy } from "@/content/copy/episodes";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { keepInRow } from "./keepInRow";
import styles from "./episodes.module.css";

export interface IndexFilter {
  key: string;
  label: string;
  /** Number of published episodes tagged with this topic. */
  count: number;
}

export interface IndexItem {
  id: string;
  /** Topic keys of an episode card; null for cards shown only under "All episodes". */
  topics: string[] | null;
  /** The card, rendered on the server. */
  node: ReactNode;
}

const ALL = "all";
const PARAM = "topic";
const CHANGE_EVENT = "yield:topic-filter";

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

const readTopic = (): string | null => new URLSearchParams(window.location.search).get(PARAM);
const readTopicOnServer = (): string | null => null;

/** Keep the choice in the address (?topic=…) so a filtered list can be shared or linked to. */
function writeTopic(key: string) {
  const url = new URL(window.location.href);
  if (key === ALL) url.searchParams.delete(PARAM);
  else url.searchParams.set(PARAM, key);
  window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/**
 * Tells the filter when the address changes by any navigation: a link that
 * stays on this page but adds or drops ?topic (the footer's Episodes link),
 * Back and Forward. Next's router renders it again with each new address; the
 * filter itself reads the address (it must, to open filtered from a link), so
 * this only tells it to look again. useSearchParams makes everything up to the
 * closest Suspense boundary render in the browser only (the page is
 * prerendered), so it sits in a boundary of its own that renders nothing: the
 * list stays in the server HTML, whole, and hydrates in place.
 */
function FollowAddress() {
  const topic = useSearchParams().get(PARAM);
  useEffect(() => {
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, [topic]);
  return null;
}

/** In the phone chip row, bring a chip that takes focus fully into view. */
function revealFocusedChip(e: FocusEvent<HTMLDivElement>) {
  const target = e.target;
  if (target instanceof Element) keepInRow(e.currentTarget, target, "nearest");
}

/**
 * Episodes index body (reference: the News page). Left: a sticky topic list
 * with a dot on the active item (a chip row below lg). Right: a ruled
 * 2-column grid of cards. Without JavaScript every card shows and the topic
 * list is left out (it can't filter then). `/episodes/?topic=careers` opens
 * pre-filtered.
 *
 * Motion (episodes.module.css): on load the topic list comes in one item
 * after another and the first row of cards rises while their pictures open
 * from an inset frame; further down each card fades up as it scrolls in
 * (data-reveal) and its picture opens the same way; after a topic is picked
 * the cards come back in reading order.
 */
export function EpisodeIndex({
  lang,
  filters,
  items,
  total,
}: {
  lang: Lang;
  filters: IndexFilter[];
  items: IndexItem[];
  total: number;
}) {
  const c = episodesCopy[lang].index;
  const headingId = useId();
  const fromUrl = useSyncExternalStore(subscribe, readTopic, readTopicOnServer);
  const active = fromUrl && filters.some((f) => f.key === fromUrl) ? fromUrl : ALL;
  // Cards only animate in after a visitor picks a filter, never on first paint.
  const [picked, setPicked] = useState(false);

  const options: IndexFilter[] = [{ key: ALL, label: c.filterAll, count: total }, ...filters];
  const visible = active === ALL ? items : items.filter((item) => item.topics?.includes(active));
  const shownEpisodes = visible.filter((item) => item.topics !== null).length;
  const activeLabel = active === ALL ? null : (filters.find((f) => f.key === active)?.label ?? null);

  return (
    <div className="y-container lg:grid lg:grid-cols-12 lg:gap-x-[var(--gutter)]">
      <Suspense fallback={null}>
        <FollowAddress />
      </Suspense>
      <div className="lg:col-span-3">
        <div
          className={cn(
            styles.filters,
            "pb-8 md:pb-10 lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:pt-8 lg:pr-4 lg:pb-12",
          )}
        >
          <p id={headingId} className={cn(styles.filterIn, "y-label text-muted-ink")}>
            {c.filterHeading}
          </p>
          <div
            role="group"
            aria-labelledby={headingId}
            onFocus={revealFocusedChip}
            // py-1.5: room for the focus ring inside the scrolling chip row; scroll-px: a focused chip stops a gutter from the edge
            className="-mx-[var(--gutter)] mt-2.5 flex scroll-px-[var(--gutter)] gap-2 overflow-x-auto px-[var(--gutter)] py-1.5 [scrollbar-width:none] lg:mx-0 lg:mt-5 lg:flex-col lg:items-start lg:gap-0 lg:overflow-visible lg:px-0 lg:py-0"
          >
            {options.map((option, i) => {
              const pressed = option.key === active;
              return (
                <button
                  key={option.key}
                  type="button"
                  aria-pressed={pressed}
                  onClick={() => {
                    if (pressed) return;
                    setPicked(true);
                    writeTopic(option.key);
                  }}
                  style={{ "--fi": i + 1 } as CSSProperties}
                  className={cn(
                    styles.filter,
                    styles.filterIn,
                    // relative: keeps the visually hidden count inside the scrolling chip row
                    "relative inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-[4px] border px-4 text-sm font-medium whitespace-nowrap transition-colors duration-300",
                    "lg:rounded-none lg:border-0 lg:px-0 lg:text-[0.9375rem]",
                    pressed
                      ? "border-espresso bg-espresso text-cream lg:bg-transparent lg:text-espresso"
                      : "border-line-strong/70 text-espresso hover:border-espresso lg:text-muted-ink lg:hover:text-espresso",
                    // Windows high contrast: the picked topic is shown in the system highlight colours
                    // (a filled chip below lg, highlighted text with its dot from lg), not by background alone.
                    pressed &&
                      "forced-colors:border-[color:Highlight] forced-colors:bg-[color:Highlight] forced-colors:text-[color:HighlightText] forced-colors:forced-color-adjust-none forced-colors:focus-visible:outline-[color:CanvasText] lg:forced-colors:bg-transparent lg:forced-colors:text-[color:Highlight]",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      styles.dot,
                      "hidden size-1.5 shrink-0 rounded-full lg:block forced-colors:forced-color-adjust-none",
                      pressed ? "bg-terracotta forced-colors:bg-[color:Highlight]" : "bg-espresso/45 forced-colors:bg-[color:CanvasText]",
                    )}
                  />
                  <span className={styles.filterName}>
                    {option.label}
                    {/* Inactive counts keep the full label colour: muted ink at 70% fell to 3.1:1 on cream. */}
                    <sup
                      aria-hidden="true"
                      className={cn(
                        "ml-1 font-display text-[0.625rem] leading-none font-semibold tabular-nums",
                        pressed && "opacity-80",
                      )}
                    >
                      {option.count}
                    </sup>
                  </span>
                  <span className="sr-only">
                    {lang === "zh" ? `（${c.episodeCount(option.count)}）` : ` (${c.episodeCount(option.count)})`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="border-t border-line lg:col-span-9 lg:-mr-[var(--gutter)] lg:border-t-0 lg:border-l">
        <p className="sr-only" aria-live="polite">
          {c.showing(shownEpisodes, activeLabel)}
        </p>
        <ul key={active} className="grid md:grid-cols-2">
          {visible.map((item, i) => (
            <li
              key={item.id}
              data-reveal=""
              // .lead: the first row comes in on load (see episodes.module.css), not after a topic is picked
              className={cn(styles.cell, picked ? styles.enter : i < 2 && styles.lead)}
              style={
                {
                  "--reveal-delay": `${(i % 2) * 110}ms`,
                  "--enter-delay": `${Math.min(i, 5) * 80}ms`,
                  "--n": i,
                } as CSSProperties
              }
            >
              {item.node}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
