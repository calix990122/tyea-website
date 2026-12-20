import Link from "next/link";
import { localePath, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { LOGO_ORANGE, MARK, WORDMARK } from "./logoPaths";

/** TYEA's "tyea" wordmark as inline SVG: letters in the text colour, the three bars in orange. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${WORDMARK.w} ${WORDMARK.h}`}
      aria-hidden="true"
      focusable="false"
      className={cn("block h-auto overflow-visible", className)}
    >
      <path fill="currentColor" d={WORDMARK.ink} />
      <path fill={LOGO_ORANGE} d={WORDMARK.bars} />
    </svg>
  );
}

/** TYEA's "e" mark on its own (the logo's icon): the e in the text colour, the bars in orange. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${MARK.w} ${MARK.h}`}
      aria-hidden="true"
      focusable="false"
      className={cn("block h-auto overflow-visible", className)}
    >
      <path fill="currentColor" d={MARK.ink} />
      <path fill={LOGO_ORANGE} d={MARK.bars} />
    </svg>
  );
}

/**
 * TYEA's logo: the "tyea" wordmark, or the "e" mark alone (`mark`, the
 * header's top-left corner), (traced from the owner's artwork, see
 * logoPaths.ts) with the full name beside it. Black on light surfaces,
 * white on dark ones (`tone="dark"`); the bars stay orange on both. (The
 * YIELD logo belongs to YIELD and appears on YIELD's pages.)
 */
export function Logo({
  lang,
  tone = "light",
  size = "md",
  mark = false,
  className,
}: {
  lang: Lang;
  tone?: "light" | "dark";
  size?: "md" | "lg";
  mark?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={localePath(lang, "/")}
      // No prefetch: keeps every page from downloading the home page's payload.
      prefetch={false}
      className={cn("group inline-flex min-h-11 items-center gap-3 leading-none", className)}
      aria-label={lang === "zh" ? "TYEA Taiwan Youth Economics Academy 首頁" : "TYEA Taiwan Youth Economics Academy, home"}
    >
      {/* the wordmark's baseline sits a little above its box: the y's tail hangs below */}
      {mark ? (
        <Mark className={cn("shrink-0", size === "lg" ? "w-12" : "w-9")} />
      ) : (
        <Wordmark className={cn("shrink-0", size === "lg" ? "w-[6.5rem]" : "w-[3.75rem]")} />
      )}
      <span
        lang="en"
        className={cn(
          "border-l pl-3 font-sans font-medium tracking-[0.01em]",
          size === "lg" ? "text-sm leading-[1.25]" : "hidden text-[0.6875rem] leading-[1.2] min-[380px]:block",
          tone === "dark" ? "border-line-dark text-muted-cream" : "border-line-strong/50 text-muted-ink",
        )}
      >
        Taiwan Youth
        <br />
        Economics Academy
      </span>
    </Link>
  );
}
