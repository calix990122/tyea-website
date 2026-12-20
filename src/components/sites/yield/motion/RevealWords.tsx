import { Fragment, type CSSProperties } from "react";
import { wordChunks } from "../home/a/statement";
import { Spoken } from "../text/Spoken";

const HAN = /[㐀-鿿豈-﫿]/u;
const SPACE = /^\s+$/u;

/**
 * A heading's words, each in its own mask, for `data-reveal-fx="mask"` on
 * the element around it: when it scrolls in, the words rise one after the
 * other (reference: the masked headline reveal). English splits at spaces;
 * 繁中 splits into words (wordChunks), so a line still only breaks between
 * words. The text stays real, selectable text; without JavaScript, or with
 * reduced motion, it simply shows.
 *
 * 繁中 has no spaces between its word boxes, so assistive tech reads the
 * whole text from a hidden copy instead (text/Spoken). `spoken={false}` leaves
 * that to a caller that wraps several of these in one copy (a heading set
 * clause by clause or line by line).
 *
 * Server components only (wordChunks uses Node's ICU data).
 */
export function RevealWords({ text, spoken = true }: { text: string; spoken?: boolean }) {
  const han = HAN.test(text);
  const pieces = han ? wordChunks(text) : text.split(/(\s+)/u);
  let index = 0;
  const boxes = pieces.map((piece, i) =>
    piece === "" ? null : SPACE.test(piece) ? (
      <Fragment key={i}>{piece}</Fragment>
    ) : (
      <span key={i} className="fx-w">
        <span className="fx-wi" style={{ "--wi": index++ } as CSSProperties}>
          {piece}
        </span>
      </span>
    ),
  );
  return han && spoken ? <Spoken text={text}>{boxes}</Spoken> : <>{boxes}</>;
}
