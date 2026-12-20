import { Fragment, type CSSProperties, type ReactNode } from "react";
import { homeACopy } from "@/content/copy/home-a";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { ScrollScene } from "./a/ScrollScene";
import { splitStatement, type StatementUnit } from "./a/statement";
import styles from "./a/why.module.css";

/* Part of the scroll (0 → 1) over which the words light up; the rest holds the finished scene. */
const WORDS_FROM = 0.04;
const WORDS_TO = 0.8;

const ARC = [styles.arc0, styles.arc1, styles.arc2];
const DOT = [styles.dot0, styles.dot1, styles.dot2];
const LABEL = [styles.lbl0, styles.lbl1, styles.lbl2];
const TRAILING_PUNCTUATION = /^(.*?)([，。、：；？！,.:;?!]*)$/u;

const vars = (values: Record<string, string>) => values as CSSProperties;
const pad = (k: number) => String(k + 1).padStart(2, "0");

/** Indices of the units that make up each word, in order. */
function groupWords(units: StatementUnit[]): number[][] {
  const words: number[][] = [];
  units.forEach((unit, i) => {
    const current = words[words.length - 1];
    if (current && units[current[0]].word === unit.word) current.push(i);
    else words.push([i]);
  });
  return words;
}

/**
 * "Why YIELD" (reference vp-01…06: a pinned scene where a thin circle draws,
 * a centred statement lights up word by word and three labelled points
 * appear in turn). Espresso surface, cream type, no accent colour.
 * Everything is server-rendered; the small ScrollScene client leaf only
 * writes the scroll progress that the CSS reads. The band opens from an
 * inset box as it arrives (fx-expand), so the page's storytelling moment
 * reads as one.
 */
export function WhyScene({ lang }: { lang: Lang }) {
  const c = homeACopy[lang].why;
  const { units, plain, keywordStart } = splitStatement(c.statement, lang === "zh");
  const words = groupWords(units);
  const step = (WORDS_TO - WORDS_FROM) / Math.max(units.length, 1);
  const fade = Math.max(step * 3, 0.02);
  const startOf = (i: number) => WORDS_FROM + step * i;
  /* Each point appears as its keyword finishes lighting up (evenly spaced if a keyword is missing). */
  const pointAt = c.nodes.map((_, k) => {
    const start = keywordStart[k];
    const at = start === undefined ? 0.35 + k * 0.15 : startOf(start) + fade;
    return Math.min(at, 0.9).toFixed(4);
  });

  /* One lighting unit (an English word, or a 繁中 character with its punctuation). */
  const renderUnit = (i: number) => {
    const unit = units[i];
    let content: ReactNode = unit.text;
    if (unit.node >= 0) {
      const [, core = unit.text, tail = ""] = TRAILING_PUNCTUATION.exec(unit.text) ?? [];
      content = (
        <>
          <span className={styles.kw}>{core}</span>
          {tail}
        </>
      );
    }
    return (
      <span key={i} className={styles.w} style={vars({ "--t": startOf(i).toFixed(4) })}>
        {content}
      </span>
    );
  };

  return (
    /* fx-expand: the espresso band arrives as a rounded inset box and opens to full width just
       before the scene pins (scroll-linked, CSS only; nothing focusable inside to clip).
       --expand-x: the side inset stays inside the stage's gutter padding, so the label at the
       left edge is never cut while the band opens. */
    <section
      aria-labelledby="why-yield-title"
      className="y-dark fx-expand [--expand-x:calc(var(--gutter)_-_0.25rem)]"
    >
      <ScrollScene className={styles.scene}>
        <div className={styles.stage}>
          <h2 id="why-yield-title" className={cn("y-label", styles.title)}>
            {c.title}
          </h2>
          <p className="sr-only">{plain}</p>

          <div className={styles.ringWrap} style={vars({ "--f": fade.toFixed(4) })}>
            <div aria-hidden="true" className={styles.ring}>
              {ARC.map((cls, k) => (
                <span key={`arc-${k}`} className={cn(styles.arc, cls)} />
              ))}
              {DOT.map((cls, k) => (
                <span key={`dot-${k}`} className={cn(styles.dot, cls)} style={vars({ "--n": pointAt[k] })} />
              ))}
              {c.nodes.map((label, k) => (
                <span
                  key={`label-${k}`}
                  className={cn("y-label", styles.lbl, LABEL[k])}
                  style={vars({ "--n": pointAt[k] })}
                >
                  <span className={styles.num}>{pad(k)}</span>
                  <span>{label}</span>
                </span>
              ))}
            </div>

            <ol aria-hidden="true" className={cn("y-label", styles.row)}>
              {c.nodes.map((label, k) => (
                <li key={label} style={vars({ "--n": pointAt[k] })}>
                  <span className={styles.num}>{pad(k)}</span>
                  <span>{label}</span>
                </li>
              ))}
            </ol>

            {/* 繁中 words wrap as a whole (styles.word); English words are single units already. */}
            <p aria-hidden="true" className={styles.statement}>
              {words.map((word) => (
                <Fragment key={word[0]}>
                  {word.length > 1 ? <span className={styles.word}>{word.map(renderUnit)}</span> : renderUnit(word[0])}
                  {units[word[word.length - 1]].space ? " " : null}
                </Fragment>
              ))}
            </p>
          </div>
        </div>
      </ScrollScene>
    </section>
  );
}
