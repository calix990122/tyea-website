import type { ReactNode } from "react";

/**
 * Text that is shown in boxes (words rising out of their masks, clauses kept
 * together as inline blocks) but read as it is written. Chrome puts a space
 * between inline-block boxes when it works out an accessible name, and
 * 繁中 has no spaces of its own, so a heading split into word boxes was read,
 * shown in braille and offered to voice control word by word (念 對 科系).
 *
 * Assistive tech gets the whole text once, in a visually hidden copy; the
 * boxes are hidden from it. The copy can't be selected, so copying the
 * heading doesn't give the text twice. Sighted visitors see no difference.
 * `text` may carry lang runs (inner/Rich, text/LangRuns).
 */
export function Spoken({ text, children, block = false }: { text: ReactNode; children: ReactNode; block?: boolean }) {
  return (
    <>
      <span className="sr-only select-none">{text}</span>
      {/* block: the boxes are blocks themselves (one line each). */}
      <span aria-hidden="true" className={block ? "block" : undefined}>
        {children}
      </span>
    </>
  );
}
