import { Fragment } from "react";
import { wordChunks } from "./statement";

const SPACE = /^\s+$/u;
/* A piece with a space or a dash in it is a number with its unit or a range ("16 歲", "45–60 分鐘"). */
const NUMBER_PIECE = /\s|\d[–-]\d/u;

/**
 * 繁中 text that wraps only between words (聊理財, not 聊理｜財): a <wbr>
 * goes between the words from `wordChunks`, and the element around it needs
 * `word-break: keep-all` (Tailwind `break-keep`) so the browser stops
 * breaking between any two characters. A number and its unit, or a range,
 * sits in a no-wrap span, so the space or dash inside it can't break either.
 *
 * The <wbr> is hidden from assistive tech: Chrome counts a visible one as a
 * space between words when it works out a link's or heading's name.
 *
 * Server components only: the words are worked out once with Node's ICU data,
 * so a browser with different data can't change the markup.
 */
export function WordChunks({ text }: { text: string }) {
  const chunks = wordChunks(text);
  return (
    <>
      {chunks.map((chunk, i) => (
        <Fragment key={i}>
          {i > 0 && !SPACE.test(chunk) && !SPACE.test(chunks[i - 1]) ? <wbr aria-hidden="true" /> : null}
          {!SPACE.test(chunk) && NUMBER_PIECE.test(chunk) ? <span className="whitespace-nowrap">{chunk}</span> : chunk}
        </Fragment>
      ))}
    </>
  );
}
