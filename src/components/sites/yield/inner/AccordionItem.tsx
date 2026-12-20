import type { ReactNode } from "react";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Plus } from "../ui/Icons";
import { ClauseLines } from "./ClauseLines";
import styles from "./inner.module.css";

/**
 * One row of the reference's accordion lists ("How we work", FAQs): a large
 * title with a "+" that turns into "×", the open title dims, and the body
 * slides open (native <details>, so it works without JavaScript).
 * Works on cream and inside `.y-dark` sections.
 *
 * Motion: the "+" box fills and turns a quarter turn under the pointer
 * (reference: the team card's "+"), and the same while its question has
 * keyboard focus. Rows come in one after another when the list around them
 * carries data-reveal-fx="stagger".
 */
export function AccordionItem({
  title,
  children,
  name,
  id,
  headingLevel: Heading = "h3",
  defaultOpen = false,
  className,
  lang,
}: {
  title: ReactNode;
  children: ReactNode;
  /** Same name on sibling items = only one open at a time. */
  name?: string;
  id?: string;
  headingLevel?: "h2" | "h3";
  defaultOpen?: boolean;
  className?: string;
  /** Page language: tags other-language runs in a string title. */
  lang?: Lang;
}) {
  return (
    <details
      id={id}
      name={name}
      open={defaultOpen || undefined}
      className={cn("y-accordion group border-b border-line [.y-dark_&]:border-line-dark", styles.plusItem, className)}
    >
      <summary className="flex min-h-11 items-start justify-between gap-6 py-5 md:py-6">
        <Heading className="font-display text-[1.25rem] leading-[1.2] font-bold tracking-[-0.015em] transition-colors duration-500 group-open:text-muted-ink md:text-[1.5rem] [.y-dark_&]:group-open:text-muted-cream">
          {typeof title === "string" ? <ClauseLines text={title} lang={lang} /> : title}
        </Heading>
        <span
          aria-hidden="true"
          className={cn(
            styles.plusBox,
            "mt-0.5 grid size-8 shrink-0 place-items-center rounded-[4px] border border-line-strong transition-colors duration-500 group-hover:bg-espresso group-hover:text-cream group-has-[summary:focus-visible]:bg-espresso group-has-[summary:focus-visible]:text-cream [.y-dark_&]:border-line-dark [.y-dark_&]:group-hover:bg-cream [.y-dark_&]:group-hover:text-espresso [.y-dark_&]:group-has-[summary:focus-visible]:bg-cream [.y-dark_&]:group-has-[summary:focus-visible]:text-espresso",
          )}
        >
          <Plus className="y-plus" size={18} />
        </span>
      </summary>
      <div className="max-w-[44rem] pr-4 pb-7 text-[1.0625rem] leading-relaxed text-muted-ink md:pr-14 [.y-dark_&]:text-muted-cream">
        {children}
      </div>
    </details>
  );
}
