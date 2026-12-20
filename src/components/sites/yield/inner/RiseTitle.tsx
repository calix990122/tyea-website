import type { CSSProperties, ReactNode } from "react";
import { HAN } from "@/lib/cjk";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Spoken } from "../text/Spoken";
import styles from "./inner.module.css";
import { Rich } from "./Rich";

/**
 * A headline whose lines rise out of a mask on load (reference: the inner
 * page heroes). CSS only, so it runs before hydration; reduced motion shows
 * the lines in place. One entry in `lines` per visual line. A 繁中 title is
 * read from one hidden copy (text/Spoken): between its line blocks a screen
 * reader would otherwise hear a break inside the sentence (為什麼 有 TYEA).
 */
export function RiseTitle({
  id,
  lines,
  lang,
  as: Tag = "h1",
  className,
  lineClassName,
  delay = 0,
}: {
  id?: string;
  lines: string[];
  lang: Lang;
  as?: "h1" | "h2";
  className?: string;
  lineClassName?: string;
  /** ms before the first line starts */
  delay?: number;
}) {
  // Keep a word space in the text content between English lines, and between
  // Latin and Chinese across a line break (成為 / YIELD 的來賓).
  const space = (i: number) =>
    i > 0 && (lang === "en" || /[A-Za-z0-9]$/.test(lines[i - 1]) || /^[A-Za-z0-9]/.test(lines[i])) ? " " : "";
  const masks = lines.map((line, i) => (
    <span key={i} className={styles.mask}>
      {space(i) || null}
      <span className={cn(styles.rise, lineClassName)} style={{ "--i": i, "--d": `${delay}ms` } as CSSProperties}>
        {line}
      </span>
    </span>
  ));
  const han = lines.some((line) => HAN.test(line));
  return (
    <Tag id={id} className={className}>
      {han ? (
        <Spoken text={<Rich text={lines.map((line, i) => space(i) + line).join("")} lang={lang} />} block>
          {masks}
        </Spoken>
      ) : (
        masks
      )}
    </Tag>
  );
}

/** Fades a block up on load (hero eyebrows, intros, CTA cards). */
export function FadeUp({
  children,
  delay = 300,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <div className={cn(styles.fadeUp, className)} style={{ "--d": `${delay}ms` } as CSSProperties}>
      {children}
    </div>
  );
}
