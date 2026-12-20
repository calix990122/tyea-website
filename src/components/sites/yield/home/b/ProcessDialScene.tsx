"use client";

import Link from "next/link";
import { Fragment, useEffect, useMemo, useRef, useSyncExternalStore, type CSSProperties } from "react";
import type { ProcessStep } from "@/content/copy/home-b";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Plus } from "../../ui/Icons";
import { RollText } from "../../ui/primitives";
import { useScrollProgress } from "../../ui/useScrollProgress";
import { Rich } from "../../inner/Rich";
import { LangRuns } from "../../text/LangRuns";
import styles from "./ProcessDial.module.css";

const subscribeNoop = () => () => {};
const pad = (n: number, length = 2) => String(n).padStart(length, "0");
const TICKS = 120;

/** "45–60 min · Riverside · Zoom": lines may break between items, never inside one (e.g. 繁中). */
function MetaItems({ items, lang }: { items: string[]; lang: Lang }) {
  return items.map((item, i) => (
    <Fragment key={item}>
      <span className="whitespace-nowrap">
        <LangRuns text={item} lang={lang} />
        {i < items.length - 1 ? " ·" : null}
      </span>
      {i < items.length - 1 ? " " : null}
    </Fragment>
  ));
}

/**
 * Reference: the pinned "Tablets / Hard Capsules …" scene (home vp-10 to vp-13).
 * A step list on the left with the active step dark, a tick dial in the
 * centre that turns with scroll around a big step number, and "0n / 05"
 * plus the description on the right.
 *
 * The server HTML (and phones, tablets, reduced motion, no JavaScript) gets
 * a plain ruled list of all steps. The pinned scene only takes over from
 * `lg` up once JavaScript runs and motion is allowed.
 */
export function ProcessDialScene({
  lang,
  steps,
  stepLabel,
  listJoiner,
  more,
}: {
  lang: Lang;
  steps: ProcessStep[];
  stepLabel: string;
  /** Joins the meta items read out to screen readers: ", " or "、". */
  listJoiner: string;
  more: { label: string; href: string };
}) {
  // false during prerender and hydration, true once running in the browser
  const ready = useSyncExternalStore(subscribeNoop, () => true, () => false);
  // The ring takes the progress itself (ProcessDial.module.css): written on the
  // whole track, every element below it would be restyled in every frame.
  const ringRef = useRef<SVGSVGElement | null>(null);
  const toRing = useMemo(() => ({ target: ringRef, prop: "--yb-dial" }), []);
  const { ref, step, reduced } = useScrollProgress<HTMLDivElement>(steps.length, toRing);
  const pinned = ready && !reduced;
  const total = pad(steps.length);

  // The scene mounts after the first scroll measurement; measure once more.
  useEffect(() => {
    if (pinned) window.dispatchEvent(new Event("scroll"));
  }, [pinned]);

  return (
    // .scene: the pinned scene's height before React runs too (ProcessDial.module.css), so a reload lands where it was
    <div className={styles.scene}>
      <div className={cn("y-container mt-12 pb-[var(--section-y)] md:mt-16", pinned && "lg:hidden")}>
        <ol>
          {steps.map((s, i) => (
            <li
              key={s.title}
              /* The top rule is drawn by styles.step (it draws in as the step fades up); the border stays as a transparent spacer. */
              className={cn(
                "grid gap-x-[var(--gutter)] gap-y-3 border-t border-transparent py-7 last:border-b last:border-b-line md:grid-cols-12 md:py-9",
                styles.step,
              )}
              data-reveal
              style={{ "--reveal-delay": `${i * 70}ms` } as CSSProperties}
            >
              <span className="y-label text-muted-ink md:col-span-1 md:pt-2.5">{pad(i + 1, 3)}</span>
              <h3 className="y-h3 md:col-span-3">{s.title}</h3>
              <p className="max-w-[36rem] text-[1.0625rem] leading-relaxed md:col-span-5">
                <Rich text={s.body} lang={lang} />
              </p>
              <p className="y-label text-muted-ink md:col-span-3 md:pt-2.5">
                <MetaItems items={s.meta} lang={lang} />
              </p>
            </li>
          ))}
        </ol>
        <Link href={more.href} className="group mt-6 flex min-h-11 w-fit items-center gap-3 text-[0.9375rem] font-medium">
          <Plus size={18} className="shrink-0 transition-transform duration-500 group-hover:rotate-90" />
          <RollText>{more.label}</RollText>
        </Link>
      </div>

      <div ref={ref} className={cn("relative hidden h-[420svh]", pinned && "lg:block", styles.track)}>
        {pinned ? (
          <div
            className="sticky top-0 h-svh overflow-hidden"
            style={{ "--step": step } as CSSProperties}
          >
            <div className="y-container grid h-full grid-cols-12 items-center gap-x-[var(--gutter)] pt-[var(--header-h)]">
              <div className="col-span-3 flex flex-col gap-8">
                <ol className="flex flex-col gap-2">
                  {steps.map((s, i) => {
                    const active = i === step;
                    return (
                      <li
                        key={s.title}
                        aria-current={active ? "step" : undefined}
                        className={cn("flex items-center gap-4", styles.enter)}
                        style={{ "--k": i } as CSSProperties}
                      >
                        <span
                          className={cn(
                            "y-label w-9 shrink-0 transition-colors duration-500",
                            active ? "text-espresso" : "text-muted-ink",
                          )}
                        >
                          {pad(i + 1, 3)}
                        </span>
                        <span aria-hidden="true" className="h-3 w-px shrink-0 bg-line-strong" />
                        <h3
                          className={cn(
                            "font-display text-[clamp(1.25rem,0.9rem+0.7vw,1.5rem)] leading-tight tracking-[-0.02em] transition-colors duration-500",
                            active ? "text-espresso" : "text-espresso/55",
                          )}
                        >
                          {s.title}
                        </h3>
                        <p className="sr-only">
                          <span>
                            <Rich text={s.body} lang={lang} />
                          </span>{" "}
                          <span>
                            {s.meta.map((item, j) => (
                              <Fragment key={item}>
                                {j > 0 ? listJoiner : null}
                                <LangRuns text={item} lang={lang} />
                              </Fragment>
                            ))}
                          </span>
                        </p>
                      </li>
                    );
                  })}
                </ol>
                <Link href={more.href} className="group flex min-h-11 w-fit items-center gap-[1.35rem] text-[0.9375rem] font-medium">
                  <span className="grid w-9 place-items-start">
                    <Plus size={18} className="transition-transform duration-500 group-hover:rotate-90" />
                  </span>
                  <RollText>{more.label}</RollText>
                </Link>
              </div>

              <div className="col-span-6 grid place-items-center" aria-hidden="true">
                <div className={styles.dial}>
                  <svg ref={ringRef} viewBox="0 0 200 200" className={styles.ring} focusable="false">
                    {Array.from({ length: TICKS }, (_, i) => {
                      const major = i % (TICKS / 5) === 0;
                      return (
                        <line
                          key={i}
                          x1="100"
                          y1="1"
                          x2="100"
                          y2={major ? 12 : 6.5}
                          strokeWidth={major ? 0.9 : 0.55}
                          transform={`rotate(${(i * 360) / TICKS} 100 100)`}
                        />
                      );
                    })}
                  </svg>
                  <span className={styles.pointer} />
                  <div className={styles.center}>
                    <span className="y-label text-muted-ink">{stepLabel}</span>
                    <span className={styles.digits}>
                      <span className={styles.digitTrack}>
                        {steps.map((s, i) => (
                          <span key={s.title}>{pad(i + 1)}</span>
                        ))}
                      </span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="col-span-3 flex flex-col gap-4" aria-hidden="true">
                <p className="y-label">
                  <span>{pad(step + 1)}</span>
                  <span className="text-muted-ink"> / {total}</span>
                </p>
                <div className="grid">
                  {steps.map((s, i) => (
                    <div key={s.title} className={styles.panel} data-active={i === step}>
                      <p className="max-w-[24rem] text-[1.0625rem] leading-relaxed">
                        <Rich text={s.body} lang={lang} />
                      </p>
                      <p className="y-label mt-4 text-muted-ink">
                        <MetaItems items={s.meta} lang={lang} />
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
