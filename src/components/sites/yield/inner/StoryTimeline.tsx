"use client";

import { useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Eyebrow } from "../ui/primitives";
import { useScrollProgress } from "../ui/useScrollProgress";
import styles from "./inner.module.css";
import { ClauseLines } from "./ClauseLines";
import { Rich } from "./Rich";

export interface TimelineMilestone {
  key: string;
  /** small label on the ruler: "2026", "28 Sep 2026", "Next" */
  tick: string;
  /** giant counter text: "2026", "EP 1" */
  big: string;
  title: string;
  /** set when the title is in the other language (guest names) */
  titleLang?: string;
  text: string;
}

const pad = (n: number) => String(n).padStart(2, "0");
const subscribeNoop = () => () => {};
/* pinned only where the screen is tall enough for it (the same height as StackedCards) */
const TALL = "(min-height: 42rem)";
const subscribeTall = (onChange: () => void) => {
  const media = window.matchMedia(TALL);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};
/* Tailwind's lg: where the pinned scene shows and the list turns sr-only */
const WIDE = "(min-width: 64rem)";
const subscribeWide = (onChange: () => void) => {
  const media = window.matchMedia(WIDE);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};

/**
 * The reference's pinned story timeline (About: "Our story"): a ruler with
 * one stop per milestone that fills as you scroll, the current milestone
 * bottom-left and a giant rolling counter bottom-right.
 * Pinned only from `lg` up with motion allowed, once hydrated. Everywhere
 * else (prerendered HTML without JavaScript, small screens, reduced motion,
 * screen readers) it is a plain ordered list of the same milestones.
 * All data arrives as plain props from the server component; `lang` (the
 * page language) keeps number ranges on one line and tags other-language runs.
 *
 * Motion: the title's words rise out of masks (`titleWords`, rendered on the
 * server by MaskWords); in the list, each milestone's date, counter and text
 * come in from the left one after another as it scrolls in.
 * While the timeline is pinned (from lg up), the list is for screen readers
 * only (lg:sr-only: a 1×1 px box that clips everything in it), so no item in
 * it could ever be seen by RevealObserver; they are marked "done" instead of
 * waiting for it, and none is left hidden if the screen changes size. Below
 * lg the list is what shows, and its items come in as they scroll in.
 */
export function StoryTimeline({
  id,
  eyebrow,
  title,
  titleWords,
  milestones,
  lang,
}: {
  id: string;
  eyebrow: string;
  title: string;
  /** the title split into masked words (MaskWords), from the server; plain text otherwise */
  titleWords?: ReactNode;
  milestones: TimelineMilestone[];
  lang?: Lang;
}) {
  const n = milestones.length;
  const { ref, step, reduced } = useScrollProgress<HTMLDivElement>(n);
  // false in the prerendered HTML and during hydration, so without JavaScript every milestone shows
  const ready = useSyncExternalStore(subscribeNoop, () => true, () => false);
  const tall = useSyncExternalStore(subscribeTall, () => window.matchMedia(TALL).matches, () => false);
  const pinned = ready && tall && !reduced && n > 1;
  const wide = useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE).matches, () => false);
  const listHidden = pinned && wide;

  return (
    <section aria-labelledby={id} className="relative">
      <div
        ref={ref}
        // tlTrack: the same height before React runs (inner.module.css), so a reload lands where it was
        className={cn(n > 1 && styles.tlTrack, pinned && "lg:h-[calc(var(--n)*62svh_+_100svh)]")}
        style={{ "--n": n, "--step": step } as CSSProperties}
      >
        <div
          className={cn(
            "y-container flex flex-col py-[var(--section-y)]",
            pinned && "lg:sticky lg:top-[var(--header-h)] lg:h-[calc(100svh_-_var(--header-h))] lg:pt-12 lg:pb-10",
          )}
        >
          <div className="flex flex-col gap-5">
            <Eyebrow items={[eyebrow]} className="text-muted-ink" />
            <h2 id={id} className="y-h2 max-w-[16ch]" data-reveal data-reveal-fx={titleWords ? "mask" : undefined}>
              {titleWords ?? <ClauseLines text={title} lang={lang} />}
            </h2>
          </div>

          {pinned ? (
            <div aria-hidden="true" className="hidden min-h-0 flex-1 flex-col justify-end gap-[clamp(2rem,6svh,4.5rem)] lg:flex">
              {/* ruler */}
              <div className="relative pt-8">
                {milestones.map((m, i) => {
                  const pct = n > 1 ? (i / (n - 1)) * 100 : 0;
                  const shift = i === 0 ? "0" : i === n - 1 ? "-100%" : "-50%";
                  return (
                    <span
                      key={m.key}
                      className={cn(
                        "y-label absolute top-0 whitespace-nowrap transition-colors duration-500",
                        i <= step ? "text-espresso" : "text-muted-ink",
                      )}
                      style={{ left: `${pct}%`, transform: `translateX(${shift})` }}
                    >
                      {m.tick}
                    </span>
                  );
                })}
                <div className="relative h-px bg-line-strong/60">
                  <div className={cn(styles.tlFill, "absolute inset-0 bg-espresso")} />
                  {milestones.map((m, i) => (
                    <span
                      key={m.key}
                      data-done={i <= step}
                      className={cn(
                        styles.tlDot,
                        "absolute top-1/2 size-2.5 -translate-y-1/2 rounded-full border border-espresso bg-cream",
                      )}
                      style={{ left: `calc(${n > 1 ? (i / (n - 1)) * 100 : 0}% - ${i === 0 ? 0 : i === n - 1 ? 10 : 5}px)` }}
                    />
                  ))}
                </div>
              </div>

              {/* current milestone + counter */}
              <div className="flex items-end justify-between gap-12">
                <div className="grid max-w-[36rem] flex-1">
                  {milestones.map((m, i) => (
                    <div
                      key={m.key}
                      data-active={i === step}
                      className={cn(styles.tlItem, "col-start-1 row-start-1 flex flex-col gap-4 self-end")}
                    >
                      <p className="y-label text-muted-ink">
                        {pad(i + 1)} / {pad(n)} · {m.tick}
                      </p>
                      <p
                        lang={m.titleLang}
                        className="font-display text-[clamp(1.75rem,1.1rem+1.3vw,2.625rem)] leading-[1.05] font-bold tracking-[-0.03em]"
                      >
                        <ClauseLines text={m.title} lang={lang} />
                      </p>
                      <p className="y-lead text-muted-ink">
                        <Rich text={m.text} lang={lang} />
                      </p>
                    </div>
                  ))}
                </div>
                <div className={cn(styles.tlCounter, "y-num shrink-0 text-[clamp(6rem,2rem+9vw,12.5rem)]")}>
                  <div className={styles.tlCounterTrack}>
                    {milestones.map((m) => (
                      <span key={m.key}>{m.big}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          <ol className={cn("mt-12 flex flex-col border-t border-line md:mt-16", pinned && "lg:sr-only")}>
            {milestones.map((m, i) => (
              <li
                key={m.key}
                className={cn(
                  styles.fromLeft,
                  "grid gap-3 border-b border-line py-7 md:grid-cols-12 md:gap-x-[var(--gutter)] md:py-9",
                )}
                data-reveal={listHidden ? "done" : ""}
                data-reveal-fx="stagger"
                style={{ "--reveal-delay": `${Math.min(i, 4) * 70}ms` } as CSSProperties}
              >
                <p className="y-label pt-1 text-muted-ink md:col-span-3">{m.tick}</p>
                <p aria-hidden="true" className="y-num text-[clamp(2.75rem,2rem+2vw,3.5rem)] md:col-span-3">
                  {m.big}
                </p>
                <div className="flex flex-col gap-2 md:col-span-6">
                  <h3 lang={m.titleLang} className="y-h3">
                    <ClauseLines text={m.title} lang={lang} />
                  </h3>
                  <p className="text-[1.0625rem] leading-relaxed text-muted-ink">
                    <Rich text={m.text} lang={lang} />
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
