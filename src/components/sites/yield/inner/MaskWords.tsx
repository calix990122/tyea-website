import { Fragment, type CSSProperties, type ReactNode } from "react";
import { HAN } from "@/lib/cjk";
import type { Lang } from "@/lib/i18n";
import { wordChunks } from "../home/a/statement";
import { LangRuns } from "../text/LangRuns";
import { Spoken } from "../text/Spoken";
import { ClauseLines } from "./ClauseLines";
import { Rich, segment } from "./Rich";

const SPACE = /^\s+$/u;
const CLAUSE_MARK = /[，、：；。？！]/;

/**
 * A heading whose words rise out of their own masks when it scrolls in
 * (reference: the masked headline reveal). Put it inside an element with
 * `data-reveal data-reveal-fx="mask"` (src/app/motion.css); the block itself
 * never fades, and without JavaScript or with reduced motion the words just
 * show.
 *
 * Like motion/RevealWords, plus what ClauseLines and Rich do for the inner
 * pages' copy, so a heading breaks where it did before:
 * - 繁中 splits into words (wordChunks) and each clause (up to and including
 *   ，、：；。？！) stays together on a line when there is room;
 * - a run in the other language keeps its lang attribute ("繁中" on an
 *   English page);
 * - a number with its unit or a range ("15–20 分鐘", "13–20") rises as one
 *   word that never breaks.
 * `chars` splits the text into letters instead, for a display word that is
 * hidden from assistive tech (YIELD); Space Grotesk's spacing is the same
 * either way. The letters follow each other a little more slowly than words.
 * For headings and short figures: every word is a box of its own, which
 * costs layout and compositing work, so a long paragraph keeps a plain
 * reveal.
 *
 * Text with Chinese in it is read from one hidden copy (text/Spoken): its
 * word boxes have no spaces between them, which assistive tech would
 * otherwise read as separate words.
 *
 * Server components only (wordChunks uses Node's ICU data). `lang` is the
 * page language.
 */
export function MaskWords({ text, lang, chars = false }: { text: string; lang?: Lang; chars?: boolean }) {
  let index = 0;
  const masked = (key: string, content: ReactNode, nowrap = false) => (
    <span key={key} className="fx-w">
      <span
        className={nowrap ? "fx-wi whitespace-nowrap" : "fx-wi"}
        style={{ "--wi": chars ? index++ * 1.6 : index++ } as CSSProperties}
      >
        {content}
      </span>
    </span>
  );

  if (chars) {
    return Array.from(text, (ch, i) => (SPACE.test(ch) ? <Fragment key={i}>{ch}</Fragment> : masked(String(i), ch)));
  }

  const words = (run: string, key: string) =>
    (HAN.test(run) ? wordChunks(run) : run.split(/(\s+)/u)).map((piece, i) =>
      piece === "" ? null : SPACE.test(piece) ? (
        <Fragment key={`${key}.${i}`}>{piece}</Fragment>
      ) : (
        masked(`${key}.${i}`, piece)
      ),
    );
  const clause = (part: string, c: number) =>
    segment(part, lang).map((seg, s) =>
      seg.keep ? (
        masked(`${c}.${s}`, lang ? <LangRuns text={seg.text} lang={lang} /> : seg.text, true)
      ) : seg.lang ? (
        <span key={`${c}.${s}`} lang={seg.lang}>
          {words(seg.text, `${c}.${s}`)}
        </span>
      ) : (
        <Fragment key={`${c}.${s}`}>{words(seg.text, `${c}.${s}`)}</Fragment>
      ),
    );

  // Same clause split as ClauseLines: English has none of these marks.
  const clauses = text.split(/(?<=[，、：；。？！])/).filter(Boolean);
  const boxes =
    clauses.length < 2
      ? clause(text, 0)
      : clauses.map((part, c) => (
          <span key={c} className="inline-block">
            {clause(part, c)}
          </span>
        ));
  return HAN.test(text) ? <Spoken text={<Rich text={text} lang={lang} />}>{boxes}</Spoken> : boxes;
}

/**
 * A title for ui/SectionHeader, which makes a plain-string title rise word
 * by word (motion/RevealWords). A title that needs more than that (a 繁中
 * clause to keep together, a run in the other language, a number with its
 * unit) gets ClauseLines instead and fades up, so it breaks and reads as
 * before.
 */
export function headerTitle(text: string, lang: Lang): ReactNode {
  const parts = segment(text, lang);
  const plain = parts.length === 1 && !parts[0].lang && !parts[0].keep && !CLAUSE_MARK.test(text);
  return plain ? text : <ClauseLines text={text} lang={lang} />;
}
