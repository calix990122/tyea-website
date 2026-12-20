"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import styles from "./eightbit.module.css";
import { PX, PixelArt } from "./PixelArt";

const PAUSE = ["gg.gg", "gg.gg", "gg.gg", "gg.gg", "gg.gg"];
const PLAY = ["g....", "ggg..", "ggggg", "ggg..", "g...."];

/**
 * Pauses the page's looping background animation (twinkling stars, the
 * floating coin, blinking windows): WCAG 2.2.2 asks for a way to stop
 * anything that moves on its own for more than five seconds. It sets
 * data-paused on the page, which the CSS reads. Hidden without JavaScript
 * (nothing loops then) and under reduced motion (nothing moves).
 */
export function MotionToggle({ labels }: { labels: { pause: string; play: string; what: string; space: boolean } }) {
  const [paused, setPaused] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const page = ref.current?.closest<HTMLElement>("[data-theme]");
    if (!page) return;
    page.dataset.paused = paused ? "true" : "false";
  }, [paused]);

  return (
    <button
      ref={ref}
      type="button"
      data-cursor-snap
      onClick={() => setPaused((p) => !p)}
      className={cn("y-js-only", styles.pauseButton)}
    >
      <PixelArt rows={paused ? PLAY : PAUSE} palette={{ g: PX.s }} size="0.75rem" />
      {/* The name in one piece ("Pause animation"): the visible word plus a
          hidden rest would be read with a gap in 繁中. */}
      <span aria-hidden="true">{paused ? labels.play : labels.pause}</span>
      <span className="sr-only">
        {paused ? labels.play : labels.pause}
        {labels.space ? " " : ""}
        {labels.what}
      </span>
    </button>
  );
}
