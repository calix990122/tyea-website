import { Fragment } from "react";
import { WordChunks } from "../home/a/WordChunks";
import { segment } from "../inner/Rich";

/**
 * 繁中 text that wraps only between words (WordChunks), where an English
 * phrase inside it ("How are you? I'm fine…") still gets lang="en" and a
 * number keeps its unit. Put it inside an element with lang zh-Hant-TW and
 * `break-keep` (add `text-pretty` for titles). Server components only.
 */
export function ZhText({ text }: { text: string }) {
  return segment(text, "zh").map((part, i) =>
    part.lang ? (
      <span key={i} lang={part.lang}>
        {part.text}
      </span>
    ) : part.keep ? (
      <span key={i} className="whitespace-nowrap">
        {part.text}
      </span>
    ) : (
      <Fragment key={i}>
        <WordChunks text={part.text} />
      </Fragment>
    ),
  );
}
