"use client";

import { Fragment, useEffect, useMemo, useRef, type CSSProperties } from "react";
import { HAN, NUM_UNIT } from "@/lib/cjk";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { trackScroll } from "../ui/scrollFrame";
import { usePrefersReducedMotion } from "../ui/useScrollProgress";
import styles from "./inner.module.css";
import { segment } from "./Rich";

/*
 * CJK closing punctuation sticks to the character before it, opening
 * punctuation to the one after. Checked before HAN, which counts these marks
 * as Chinese too.
 */
const CLOSE = /[，。、；：？！」』）》〉]/;
const OPEN = /[「『（《〈]/;
/* matchAll copies a global regex, so this shared one is never advanced */
const NUM_UNITS = new RegExp(NUM_UNIT.source, "g");

interface Word {
  text: string;
  /** whitespace after the word, rendered outside its span so the line can still break there */
  space: string;
}

/**
 * Split text into the units that light up: an English word, one Han
 * character, or a number with its CJK unit ("22 歲", "15–20 分鐘"), each
 * with any punctuation that belongs to it. Each unit keeps the whitespace
 * that follows it separately. Deterministic, so server and client render the
 * same spans.
 */
function tokenize(text: string): { lead: string; words: Word[] } {
  const words: Word[] = [];
  let lead = "";
  let buf = "";
  let open = "";
  const push = (t: string) => {
    if (t) words.push({ text: t, space: "" });
  };
  const flush = () => {
    push(buf);
    buf = "";
  };
  const step = (ch: string) => {
    if (/\s/.test(ch)) {
      flush();
      if (words.length) words[words.length - 1].space += ch;
      else lead += ch;
    } else if (OPEN.test(ch)) {
      flush();
      open += ch;
    } else if (CLOSE.test(ch)) {
      const prev = words[words.length - 1];
      if (buf) buf += ch;
      else if (prev && !prev.space) prev.text += ch;
      else buf = ch;
    } else if (HAN.test(ch)) {
      flush();
      push(open + ch);
      open = "";
    } else {
      if (open) {
        buf = open + buf;
        open = "";
      }
      buf += ch;
    }
  };
  let last = 0;
  for (const m of text.matchAll(NUM_UNITS)) {
    const at = m.index ?? 0;
    for (const ch of text.slice(last, at)) step(ch);
    // The unit and the space before it join the word the number belongs to,
    // so "22 歲" and "15–20 分鐘" never split.
    if (open) {
      buf = open + buf;
      open = "";
    }
    buf += m[0];
    flush();
    last = at + m[0].length;
  }
  for (const ch of text.slice(last)) step(ch);
  flush();
  push(open);
  return { lead, words };
}

/**
 * A statement whose words light up as it scrolls through the viewport
 * (reference: the About "who we are" statement). LitText writes `--lit`
 * (0 → 1); each word's opacity is derived from it in CSS. Without
 * JavaScript, or with reduced motion, every word is fully lit.
 * Words never break inside ("13–20" and "22 歲" stay together). A word
 * that is not yet lit stays at 70% opacity (4.5:1 on cream and sand), or 55%
 * with `large` for text of 24px and up (3:1), so it always passes WCAG
 * contrast.
 */
export function LitText({
  text,
  className,
  as: Tag = "p",
  lang,
  pageLang,
  large = false,
}: {
  text: string;
  className?: string;
  as?: "p" | "blockquote" | "div";
  /** set when the text is in the other language than the page */
  lang?: string;
  /** the page language: tags runs in the other language with their own lang */
  pageLang?: Lang;
  /** the text is at least 24px at every size (WCAG large text) */
  large?: boolean;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const reduced = usePrefersReducedMotion();
  const runs = useMemo(() => {
    let i = 0;
    return segment(text, pageLang, { keep: false }).map((part) => {
      const { lead, words } = tokenize(part.text);
      return { lang: part.lang, lead, words: words.map((word) => ({ ...word, i: i++ })) };
    });
  }, [text, pageLang]);
  const count = runs.reduce((sum, run) => sum + run.words.length, 0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced) {
      el.style.setProperty("--lit", "1");
      return;
    }
    let written = "";
    return trackScroll(el, () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the top of the text enters at 90% of the viewport,
      // 1 when its bottom has reached 55% (just above the middle).
      const start = vh * 0.9;
      const end = vh * 0.55;
      const travel = start - end + rect.height;
      const p = travel > 0 ? (start - rect.top) / travel : 1;
      const value = Math.min(1, Math.max(0, p)).toFixed(4);
      // clamped at either end it stays the same: nothing to restyle
      if (value === written) return;
      return () => el.style.setProperty("--lit", (written = value));
    });
  }, [reduced]);

  return (
    <Tag
      ref={(node: HTMLElement | null) => {
        ref.current = node;
      }}
      lang={lang}
      className={cn(styles.lit, large && styles.litLarge, className)}
      style={{ "--n": count } as CSSProperties}
    >
      {runs.map((run, r) => {
        const words = (
          <>
            {run.lead}
            {run.words.map((word) => (
              <Fragment key={word.i}>
                <span className={styles.word} style={{ "--i": word.i } as CSSProperties}>
                  {word.text}
                </span>
                {word.space}
              </Fragment>
            ))}
          </>
        );
        return run.lang ? (
          <span key={r} lang={run.lang}>
            {words}
          </span>
        ) : (
          <Fragment key={r}>{words}</Fragment>
        );
      })}
    </Tag>
  );
}
