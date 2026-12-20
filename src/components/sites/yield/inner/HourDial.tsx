import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import styles from "./inner.module.css";

/*
 * "What your hour becomes", drawn as a clock face (reference: the Partners
 * hero globe). Outer ring: the 45–60 minute recording. Bold inner arc: the
 * 15–20 minute episode. Dots: the 5–6 Shorts. Decorative: the same facts
 * are written out in the page text, so the drawing is aria-hidden.
 * Espresso lines on sand; no terracotta (the hero CTA card is the accent).
 *
 * Motion: on load the ticks turn into place, the arcs draw and the dots pop
 * in. On scroll (inside the hero's .heroScene) the drawing turns back a
 * little as the hero leaves, like a bezel, while its label stays upright;
 * the page lets the whole dial lag behind (.dialLag). CSS only.
 */

const C = 200;

function polar(r: number, minute: number): [number, number] {
  const a = ((minute / 60) * 360 - 90) * (Math.PI / 180);
  return [C + r * Math.cos(a), C + r * Math.sin(a)];
}

function arc(r: number, from: number, to: number): string {
  const [x0, y0] = polar(r, from);
  const [x1, y1] = polar(r, to);
  const large = to - from > 30 ? 1 : 0;
  return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}

const delay = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

export function HourDial({ center, className }: { center: string; className?: string }) {
  return (
    <div aria-hidden="true" className={cn(styles.dial, "relative aspect-square", className)}>
      <svg viewBox="0 0 400 400" className={cn(styles.dialTurn, "size-full overflow-visible")}>
        <g className={styles.dialTicks}>
          {Array.from({ length: 60 }, (_, i) => {
            const major = i % 5 === 0;
            const [x0, y0] = polar(major ? 172 : 179, i);
            const [x1, y1] = polar(188, i);
            return (
              <line
                key={i}
                x1={x0.toFixed(2)}
                y1={y0.toFixed(2)}
                x2={x1.toFixed(2)}
                y2={y1.toFixed(2)}
                className={major ? styles.dialTickMajor : styles.dialTick}
              />
            );
          })}
        </g>

        <circle cx={C} cy={C} r={158} className={styles.dialRing} />
        <circle cx={C} cy={C} r={124} className={styles.dialRing} />
        <circle cx={C} cy={C} r={92} className={styles.dialRing} />

        {/* recording: 45 minutes certain, up to 60 */}
        <path d={arc(158, 0, 45)} pathLength={1} className={styles.dialArc} style={delay(0.45)} />
        <path d={arc(158, 45, 60)} className={styles.dialArcThin} style={delay(2)} />

        {/* episode: 15 minutes certain, up to 20 */}
        <path d={arc(124, 0, 15)} pathLength={1} className={cn(styles.dialArc, styles.dialBold)} style={delay(1.1)} />
        <path d={arc(124, 15, 20)} className={cn(styles.dialArcThin, styles.dialBold)} style={delay(2.1)} />

        {/* Shorts: 5 certain, a sixth sometimes */}
        {Array.from({ length: 6 }, (_, i) => {
          const [x, y] = polar(92, i * 10);
          return (
            <circle
              key={i}
              cx={x.toFixed(2)}
              cy={y.toFixed(2)}
              r={6}
              className={i < 5 ? styles.dialDot : styles.dialDotHollow}
              style={delay(1.5 + i * 0.09)}
            />
          );
        })}
      </svg>
      <p className={cn(styles.dialPin, "y-label inset-0 justify-center text-center")} style={delay(1.9)}>
        {center}
      </p>
    </div>
  );
}

/** Key for the dial: one row per ring, drawn in the same line styles. Labels never wrap ("45–60" stays whole). */
export function DialLegend({
  labels,
  className,
}: {
  labels: { recording: string; episode: string; shorts: string };
  className?: string;
}) {
  return (
    <ul aria-hidden="true" className={cn("flex flex-col gap-3 text-espresso", className)}>
      <li className="flex items-center gap-3">
        <svg width="40" height="10" viewBox="0 0 40 10" className="shrink-0">
          <line x1="0" y1="5" x2="27" y2="5" stroke="currentColor" strokeWidth="2.5" />
          <line x1="30" y1="5" x2="40" y2="5" stroke="currentColor" strokeWidth="2.5" strokeDasharray="2 3" strokeOpacity="0.55" />
        </svg>
        <span className="y-label whitespace-nowrap">{labels.recording}</span>
      </li>
      <li className="flex items-center gap-3">
        <svg width="40" height="10" viewBox="0 0 40 10" className="shrink-0">
          <line x1="0" y1="5" x2="27" y2="5" stroke="currentColor" strokeWidth="7" />
          <line x1="30" y1="5" x2="40" y2="5" stroke="currentColor" strokeWidth="7" strokeDasharray="2 3" strokeOpacity="0.55" />
        </svg>
        <span className="y-label whitespace-nowrap">{labels.episode}</span>
      </li>
      <li className="flex items-center gap-3">
        <svg width="40" height="10" viewBox="0 0 40 10" className="shrink-0">
          <circle cx="5" cy="5" r="4" fill="currentColor" />
          <circle cx="20" cy="5" r="4" fill="currentColor" />
          <circle cx="35" cy="5" r="3.5" fill="none" stroke="currentColor" strokeWidth="1.25" />
        </svg>
        <span className="y-label whitespace-nowrap">{labels.shorts}</span>
      </li>
    </ul>
  );
}
