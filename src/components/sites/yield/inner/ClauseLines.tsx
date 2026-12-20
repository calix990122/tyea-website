import type { Lang } from "@/lib/i18n";
import { Spoken } from "../text/Spoken";
import { Rich } from "./Rich";

/**
 * Chinese headings break between characters anywhere, so a two-character
 * word such as 字幕 can end up split across lines. This keeps each clause
 * (text up to and including a full-width ，、：；。？！) together as one
 * inline-block, so lines break between clauses when there is room. A clause
 * longer than the line still wraps inside itself (for breaks between words
 * only, use home/a/WordChunks). English text has none of these marks and
 * passes through as one run.
 * Inside each clause, numbers stay with their units, ranges stay on one line
 * and, when `lang` (the page language) is given, other-language runs get
 * their lang attribute.
 * Assistive tech reads the whole text from one hidden copy (text/Spoken):
 * the clause blocks would otherwise put a space after each clause.
 */
export function ClauseLines({ text, lang }: { text: string; lang?: Lang }) {
  const parts = text.split(/(?<=[，、：；。？！])/).filter(Boolean);
  if (parts.length < 2) return <Rich text={text} lang={lang} />;
  return (
    <Spoken text={<Rich text={text} lang={lang} />}>
      {parts.map((part, i) => (
        <span key={i} className="inline-block">
          <Rich text={part} lang={lang} />
        </span>
      ))}
    </Spoken>
  );
}
