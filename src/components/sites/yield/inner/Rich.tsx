import { Fragment, type ReactNode } from "react";
import { HAN_RUN, NUM_RANGE, NUM_UNIT } from "@/lib/cjk";
import { HTML_LANG, type Lang } from "@/lib/i18n";
import { LangRuns } from "../text/LangRuns";

/*
 * Text helpers for the inner pages. Plain functions and a server-safe
 * component, also used by the client leaves (LitText, StoryTimeline).
 *
 * - A number with its CJK unit ("16 歲", "45–60 分鐘", "2026 年"), a number
 *   range ("13–20", "5–6") and "EP n" never break across lines. Browsers may
 *   wrap after an en dash, which left "13–" at the end of a line, and at the
 *   space between a number and its unit. Rich also keeps a hyphenated
 *   English word whole ("16-year-olds", "Taiwan-based"): browsers wrap after
 *   a hyphen too ("16-" | "year-olds").
 * - Runs in the other language get their own lang attribute, so screen
 *   readers switch voice: Chinese text and marks inside English pages
 *   ("繁中"), and English phrases of two or more words inside 繁中 pages
 *   ("Taiwan Youth Economics Academy", "Calix Lu"). Single brand words
 *   (YIELD, YouTube) stay as they are.
 */

const KEEP = String.raw`${NUM_UNIT.source}|${NUM_RANGE.source}|\bEP \d+`;
const LATIN_RUN = String.raw`[A-Za-z][A-Za-z’'.&-]*(?:[  ]+[A-Za-z][A-Za-z’'.&-]*)+`;
/* Never matches: stands in for a kind of run that is not looked for. */
const NONE = "(?!)";

export interface Segment {
  text: string;
  /** set on a run in the other language than the page */
  lang?: string;
  /** set on a run that must not wrap */
  keep?: boolean;
}

/**
 * Splits text into plain runs, other-language runs (when `lang` is the page
 * language) and no-wrap runs. With `keep: false`, no-wrap runs are not looked
 * for, so numbers and their units stay plain text and a unit such as 歲 is
 * still found as a Chinese run on an English page.
 */
export function segment(text: string, lang?: Lang, { keep = true }: { keep?: boolean } = {}): Segment[] {
  const other = lang === "en" ? HAN_RUN.source : lang === "zh" ? LATIN_RUN : null;
  const re = new RegExp(`(${keep ? KEEP : NONE})|(${other ?? NONE})`, "g");
  const out: Segment[] = [];
  const plain = (s: string) => {
    if (!s) return;
    const prev = out[out.length - 1];
    if (prev && !prev.lang && !prev.keep) prev.text += s;
    else out.push({ text: s });
  };
  let last = 0;
  for (const m of text.matchAll(re)) {
    const at = m.index ?? 0;
    plain(text.slice(last, at));
    if (m[1] !== undefined) out.push({ text: m[1], keep: true });
    else out.push({ text: m[0], lang: lang === "en" ? HTML_LANG.zh : HTML_LANG.en });
    last = at + m[0].length;
  }
  plain(text.slice(last));
  return out;
}

/* A hyphenated English word. Only in Rich's output, not in segment(), which
   also decides how titles move (MaskWords' headerTitle). */
const HYPHENATED = /\b[A-Za-z0-9]+(?:-[A-Za-z]+)+\b/g;

/** Plain text with each hyphenated word in a no-wrap span (English pages and runs only). */
function keepWords(text: string, lang?: Lang): ReactNode {
  if (lang === "zh" || !text.includes("-")) return text;
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(HYPHENATED)) {
    const at = m.index ?? 0;
    if (at > last) out.push(text.slice(last, at));
    out.push(
      <span key={at} className="whitespace-nowrap">
        {m[0]}
      </span>,
    );
    last = at + m[0].length;
  }
  if (!out.length) return text;
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/**
 * Renders copy with numbers, units, ranges and hyphenated English words kept
 * on one line and other-language runs tagged. `lang` is the page language.
 */
export function Rich({ text, lang }: { text: string; lang?: Lang }) {
  const parts = segment(text, lang);
  if (parts.length === 1 && !parts[0].lang && !parts[0].keep) return keepWords(text, lang);
  return parts.map((part, i) =>
    part.lang ? (
      <span key={i} lang={part.lang}>
        {part.text}
      </span>
    ) : part.keep ? (
      <span key={i} className="whitespace-nowrap">
        {/* "16 歲" on an English page: the unit keeps its Chinese lang */}
        {lang ? <LangRuns text={part.text} lang={lang} /> : part.text}
      </span>
    ) : (
      <Fragment key={i}>{keepWords(part.text, lang)}</Fragment>
    ),
  );
}
