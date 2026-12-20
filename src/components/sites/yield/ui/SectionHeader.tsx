import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { RevealWords } from "../motion/RevealWords";
import { Eyebrow } from "./primitives";

/*
 * Its own module, apart from ui/primitives: client components import from
 * primitives, and the word splitter behind RevealWords (Intl.Segmenter and
 * the 繁中 word rules) should stay on the server.
 */

/** Section heading block: eyebrow + h2 (+ optional intro), with an optional right-hand slot. */
export function SectionHeader({
  id,
  eyebrow,
  title,
  intro,
  aside,
  className,
  titleClassName,
}: {
  id?: string;
  eyebrow?: ReactNode[];
  title: ReactNode;
  intro?: ReactNode;
  aside?: ReactNode;
  className?: string;
  titleClassName?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-6 md:flex-row md:items-end md:justify-between", className)}>
      {/* data-lag: with a mouse, the heading trails the page's glide by a beat (motion/dom/depth.ts). */}
      <div className="flex max-w-[52rem] flex-col gap-5" data-lag="0.1">
        {eyebrow ? <Eyebrow items={eyebrow} className="text-muted-ink [.y-dark_&]:text-muted-cream" /> : null}
        {/* A plain-text title rises word by word (data-reveal-fx="mask"); anything else fades up. */}
        <h2
          id={id}
          className={cn("y-h2", titleClassName)}
          data-reveal
          data-reveal-fx={typeof title === "string" ? "mask" : undefined}
        >
          {typeof title === "string" ? <RevealWords text={title} /> : title}
        </h2>
        {intro ? <div className="y-lead max-w-[40rem] text-muted-ink [.y-dark_&]:text-muted-cream">{intro}</div> : null}
      </div>
      {aside ? <div className="flex shrink-0 items-center gap-4">{aside}</div> : null}
    </div>
  );
}
