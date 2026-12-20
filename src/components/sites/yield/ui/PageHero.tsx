import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { RevealWords } from "../motion/RevealWords";
import { Eyebrow } from "./primitives";

/**
 * Top of an inner page (reference: the big top-left h1 of "All the News",
 * "Contact", "FAQs"): eyebrow, h1, intro, optional right-hand slot (e.g. CTA
 * cards) and optional full-width children under it.
 *
 * A plain-text title is set word by word, each word in its own mask
 * (motion/RevealWords), so the page can have its words rise on load (with a
 * class on the section; see episodes.module.css). Without that class, without
 * JavaScript or with reduced motion it is ordinary text. contentClassName goes
 * on the block around the eyebrow, title, intro and aside (e.g. fx-hero-out).
 */
export function PageHero({
  eyebrow,
  title,
  intro,
  aside,
  children,
  className,
  contentClassName,
  titleClassName,
}: {
  eyebrow?: ReactNode[];
  title: ReactNode;
  intro?: ReactNode;
  aside?: ReactNode;
  children?: ReactNode;
  className?: string;
  contentClassName?: string;
  titleClassName?: string;
}) {
  return (
    <section className={cn("y-container pt-10 pb-14 sm:pt-14 md:pt-20 md:pb-20", className)}>
      <div className={cn("grid gap-10 md:grid-cols-12 md:gap-x-[var(--gutter)]", contentClassName)}>
        <div className={cn("flex flex-col gap-6", aside ? "md:col-span-7" : "md:col-span-10")}>
          {eyebrow ? <Eyebrow items={eyebrow} className="text-muted-ink" /> : null}
          <h1 className={cn("y-h1", titleClassName)}>{typeof title === "string" ? <RevealWords text={title} /> : title}</h1>
          {intro ? <div className="y-lead max-w-[40rem] text-muted-ink">{intro}</div> : null}
        </div>
        {aside ? <div className="flex flex-col gap-[var(--gutter)] md:col-span-5 md:self-end">{aside}</div> : null}
      </div>
      {children}
    </section>
  );
}
