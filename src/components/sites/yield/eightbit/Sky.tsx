import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import styles from "./eightbit.module.css";
import { PX, PixelArt, SPARKLE } from "./PixelArt";

/*
 * Where the twinkling sparkles sit and when they blink. Phones and wider
 * screens get their own sets ("sm" below 768px, "md" from 768px), placed in the
 * gaps around the text and the coin rather than on top of them. Wide-screen
 * tops are a share of the hero; phone tops are rem from the hero's top edge,
 * because there the text, not the screen height, sets where the gaps are.
 * The one beside "What if…?" rides with that line instead (PixelHero).
 */
const SPARKLES: { at: "sm" | "md"; left: string; top: string; d: string; tone: "w" | "l" | "g" }[] = [
  { at: "md", left: "22%", top: "15%", d: "1.4s", tone: "l" },
  { at: "md", left: "47%", top: "16%", d: "0.6s", tone: "w" },
  { at: "md", left: "66%", top: "14%", d: "2.1s", tone: "g" },
  { at: "md", left: "88%", top: "22%", d: "1s", tone: "w" },
  { at: "md", left: "93%", top: "48%", d: "2.6s", tone: "l" },
  { at: "md", left: "60%", top: "40%", d: "0.3s", tone: "w" },
  { at: "sm", left: "74%", top: "5.25rem", d: "2.1s", tone: "g" },
];

/**
 * The night sky of 8.bit.money's videos, behind the hero: navy dithered into
 * night in 4px pixels, a field of small stars and a few sparkles that blink.
 * Decorative (aria-hidden); the sparkles stop with the Pause button.
 */
export function Sky() {
  return (
    <div aria-hidden="true" className={styles.sky}>
      {/* Like a game's far background, the sky glides a little slower than
          the page (with a mouse: motion/dom/depth.ts), behind the coin and the
          city. The sparkles stay with the page, in the gaps they were placed in. */}
      <div className={styles.skyDepth} data-speed="0.9">
        <span className={cn(styles.band, styles.bandTop)} />
        <span className={cn(styles.band, styles.band75)} />
        <span className={cn(styles.band, styles.band50)} />
        <span className={cn(styles.band, styles.band25)} />
        <span className={styles.stars} />
      </div>
      {SPARKLES.map((s) => (
        <PixelArt
          key={`${s.at}-${s.left}-${s.top}`}
          rows={SPARKLE}
          palette={{ w: s.tone === "w" ? PX.w : s.tone === "l" ? PX.l : PX.g }}
          className={cn(styles.sparkle, s.at === "md" ? styles.sparkleMd : styles.sparkleSm, styles.twinkle, styles.loop)}
          style={{ left: s.left, top: s.top, "--d": s.d } as CSSProperties}
        />
      ))}
    </div>
  );
}
