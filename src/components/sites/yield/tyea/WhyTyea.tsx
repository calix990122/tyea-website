import { Fragment, type CSSProperties } from "react";
import { tyeaCopy } from "@/content/copy/tyea";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { wordChunks } from "../home/a/statement";
import { Rich } from "../inner/Rich";
import motion from "./tyea.module.css";

const SPACE = /^\s+$/u;

/**
 * The statement, one span per word, for the words to light up as it is read
 * (tyea.module.css, CSS only: no client JavaScript and no scroll listener).
 * English splits at spaces; 繁中 splits into words (wordChunks) with a <wbr>
 * between them and `break-keep`, so a line still only breaks between words,
 * as WordChunks does. Server components only (wordChunks uses Node's ICU data).
 */
function LitStatement({ text, lang, className }: { text: string; lang: Lang; className?: string }) {
  const zh = lang === "zh";
  const pieces = (zh ? wordChunks(text) : text.split(/(\s+)/u)).filter((piece) => piece !== "");
  const count = pieces.filter((piece) => !SPACE.test(piece)).length;
  let index = 0;
  return (
    <p className={cn(motion.lit, className, zh && "break-keep")} style={{ "--n": count } as CSSProperties}>
      {pieces.map((piece, k) => {
        if (SPACE.test(piece)) return <Fragment key={k}>{piece}</Fragment>;
        const i = index++;
        const breakBefore = zh && k > 0 && !SPACE.test(pieces[k - 1]);
        return (
          <Fragment key={k}>
            {breakBefore ? <wbr aria-hidden="true" /> : null}
            <span className={motion.word} style={{ "--i": i } as CSSProperties}>
              {piece}
            </span>
          </Fragment>
        );
      })}
    </p>
  );
}

/**
 * "Why TYEA": the problem in one statement and two sentences (the brief's
 * wording). Motion: the statement's words light up one after another as it
 * scrolls through the screen (the section's one strong move, like the
 * reference's About statement); the hairline above draws itself in, the
 * label slides in from the side and the paragraph fades up.
 */
export function WhyTyea({ lang }: { lang: Lang }) {
  const c = tyeaCopy[lang].why;
  return (
    <section aria-labelledby="why-title" className="y-section relative border-t border-transparent">
      {/* The section's top rule, drawn from the left as it comes into view. */}
      <span aria-hidden="true" className="absolute inset-x-0 -top-px h-px bg-line" data-reveal data-reveal-fx="line" />
      <div className="y-container grid gap-6 md:grid-cols-12 md:gap-x-[var(--gutter)]">
        <h2 id="why-title" className="y-label text-muted-ink md:col-span-4" data-reveal data-reveal-fx="left">
          {c.eyebrow}
        </h2>
        <div className="flex flex-col gap-6 md:col-span-8">
          <LitStatement text={c.statement} lang={lang} className="y-h2 text-pretty lg:text-balance" />
          <p className="y-lead max-w-[42rem] text-muted-ink" data-reveal style={{ "--reveal-delay": "120ms" } as CSSProperties}>
            <Rich text={c.body} lang={lang} />
          </p>
        </div>
      </div>
    </section>
  );
}
