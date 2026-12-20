import { Fragment, type ReactNode } from "react";
import { HAN, HAN_RUN } from "@/lib/cjk";
import { HTML_LANG, type Lang } from "@/lib/i18n";

const HAN_RUNS = new RegExp(`(${HAN_RUN.source})`);

/**
 * Copy text in the page language that may hold Chinese ("EN + 繁中
 * subtitles"). On English pages each run of Chinese characters and marks is
 * wrapped in lang="zh-Hant-TW", so screen readers switch voice for it
 * (WCAG 3.1.2). 繁中 pages get the text unchanged. Safe in server and client
 * components.
 */
export function LangRuns({ text, lang }: { text: string; lang: Lang }): ReactNode {
  if (lang !== "en" || !HAN.test(text)) return text;
  // split() with a capture group puts the Chinese runs at the odd indexes.
  return text.split(HAN_RUNS).map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} lang={HTML_LANG.zh}>
        {part}
      </span>
    ) : part ? (
      <Fragment key={i}>{part}</Fragment>
    ) : null,
  );
}
