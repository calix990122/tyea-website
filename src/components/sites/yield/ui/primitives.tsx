import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ArrowRight, ArrowUpRight } from "./Icons";

/** Text that rolls up on hover (reference "fx-roll"). Parent link/button triggers it. */
export function RollText({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("y-roll", className)}>
      <span className="y-roll__a">{children}</span>
      <span className="y-roll__b" aria-hidden="true">
        {children}
      </span>
    </span>
  );
}

/** Small uppercase label, items joined with a middle dot ("EPISODES · YIELD"). */
export function Eyebrow({ items, className }: { items: ReactNode[]; className?: string }) {
  return (
    <p className={cn("y-label flex flex-wrap items-center gap-x-2 gap-y-1", className)}>
      {items.map((item, i) => (
        <span key={i} className="inline-flex items-center gap-2">
          <span>{item}</span>
          {i < items.length - 1 && (
            <span aria-hidden="true" className="opacity-50">
              ·
            </span>
          )}
        </span>
      ))}
    </p>
  );
}

const isExternal = (href: string) => /^(https?:)?\/\//.test(href) || href.startsWith("mailto:");

/**
 * Link that picks next/link for internal pages and a new-tab <a> for
 * external URLs (with a screen-reader note). mailto: opens in place.
 */
export function SmartLink({
  href,
  children,
  newTabLabel,
  ...props
}: Omit<ComponentProps<"a">, "href"> & { href: string; newTabLabel?: string }) {
  if (href.startsWith("mailto:")) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  }
  if (isExternal(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
        {children}
        {newTabLabel ? <span className="sr-only"> {newTabLabel}</span> : null}
      </a>
    );
  }
  return (
    <Link href={href} {...props}>
      {children}
    </Link>
  );
}

type ButtonVariant = "solid" | "outline" | "light" | "outline-light";

const buttonStyles: Record<ButtonVariant, string> = {
  solid: "bg-espresso text-cream [--wipe:var(--color-espresso-soft)]",
  outline: "border border-espresso text-espresso hover:text-cream focus-visible:text-cream [--wipe:var(--color-espresso)]",
  light: "bg-cream text-espresso [--wipe:var(--color-sand)]",
  "outline-light": "border border-cream/70 text-cream hover:text-espresso focus-visible:text-espresso [--wipe:var(--color-cream)]",
};

/**
 * Rectangular button-link with the reference's fill wipe. min-h 44px tap target.
 * `arrow`: "right" for internal, "out" for external, none by default.
 */
export function ButtonLink({
  href,
  children,
  variant = "solid",
  arrow,
  size = "md",
  className,
  newTabLabel,
  ...props
}: Omit<ComponentProps<"a">, "href"> & {
  href: string;
  variant?: ButtonVariant;
  arrow?: "right" | "out";
  size?: "sm" | "md";
  newTabLabel?: string;
}) {
  return (
    <SmartLink
      href={href}
      newTabLabel={newTabLabel}
      className={cn(
        "y-wipe inline-flex min-h-11 items-center justify-between gap-3 rounded-[4px] font-display font-semibold transition-colors duration-500",
        size === "sm" ? "px-4 text-sm" : "px-5 text-[0.9375rem]",
        buttonStyles[variant],
        className,
      )}
      {...props}
    >
      <RollText>{children}</RollText>
      {arrow === "right" && <ArrowRight className="y-arrow shrink-0" size={18} />}
      {arrow === "out" && <ArrowUpRight className="y-arrow shrink-0" size={18} />}
    </SmartLink>
  );
}

/**
 * The reference's big rectangular CTA card: label top-left, arrow bottom-right.
 * variant "accent" = terracotta (use at most ONE per screen; text stays
 * espresso and large for contrast), "dark" = espresso, "light" = paper.
 */
export function CardCta({
  href,
  label,
  meta,
  variant = "dark",
  className,
  newTabLabel,
}: {
  href: string;
  label: ReactNode;
  meta?: ReactNode;
  variant?: "accent" | "dark" | "light";
  className?: string;
  newTabLabel?: string;
}) {
  const styles = {
    // Hover/focus wipes to espresso with cream text: stays inside the palette
    // and keeps the label at 13:1.
    accent:
      "bg-terracotta text-espresso transition-colors duration-500 hover:text-cream focus-visible:text-cream [--wipe:var(--color-espresso)]",
    dark: "bg-espresso text-cream [--wipe:var(--color-espresso-soft)]",
    light: "bg-paper text-espresso ring-1 ring-line [--wipe:var(--color-sand)]",
  }[variant];
  return (
    <SmartLink
      href={href}
      newTabLabel={newTabLabel}
      className={cn(
        "y-wipe group flex min-h-[7.5rem] flex-col justify-between gap-6 rounded-[4px] p-4 sm:p-5",
        styles,
        className,
      )}
    >
      <span className="flex flex-col gap-1">
        <span className="font-display text-[1.25rem] leading-tight font-bold tracking-[-0.01em]">{label}</span>
        {meta ? (
          <span
            className={cn(
              // On terracotta only large bold text meets WCAG AA (4.4:1), so the meta line stays >= 19px bold there.
              variant === "accent" ? "text-[1.1875rem] leading-snug font-bold" : "text-sm font-medium opacity-90",
            )}
          >
            {meta}
          </span>
        ) : null}
      </span>
      <span className="flex justify-end">
        {/* The arrow leans toward the pointer (motion/CursorFx); the 44px box keeps the card's layout. */}
        <span data-magnetic="0.3" className="-m-[11px] grid size-11 place-items-center">
          {isExternal(href) && !href.startsWith("mailto:") ? (
            <ArrowUpRight className="y-arrow" size={22} />
          ) : (
            <ArrowRight className="y-arrow" size={22} />
          )}
        </span>
      </span>
    </SmartLink>
  );
}
