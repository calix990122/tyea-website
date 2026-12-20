/**
 * Splits the "Why YIELD" statement into the small units that light up one
 * after another (words in English, characters in 繁中) and finds the three
 * {keywords} that match the points on the circle. In 繁中 it also groups the
 * characters into words, so a line never breaks inside a word (幾乎, 投資).
 *
 * Pure and deterministic: it runs in server components only (Node's ICU
 * data), so the browser never re-splits the text (no hydration differences).
 */

import { NUM_RANGE, NUM_UNIT } from "@/lib/cjk";

export interface StatementUnit {
  text: string;
  /** Index of the circle point this unit belongs to (0-2), or -1. */
  node: number;
  /** A space follows this unit. */
  space: boolean;
  /** Units with the same index form one word: lines only break between words. */
  word: number;
}

export interface SplitStatement {
  units: StatementUnit[];
  /** The statement without the {braces}, for screen readers. */
  plain: string;
  /** Index (in `units`) of the first unit of each keyword, in order. */
  keywordStart: number[];
}

/* Closing punctuation stays with the character before it; opening punctuation joins the one after. */
const CLOSING = /^[，。、：；？！」』）》〉…,.:;?!)\]]$/u;
const OPENING = /^[「『（《〈([]$/u;
/* Characters that belong to a Latin "word" inside 繁中 text (YIELD, NT$10,000, 0.25mm). */
const LATIN = /^[\p{Script=Latin}\p{N}$%&'’.,\-–/+]$/u;
const SPACE = /^\s+$/u;
/* Taiwan words that ICU's dictionary splits in two. */
const KEEP_TOGETHER = new Set(["職涯", "雙語", "財課", "揭密", "沒教", "就能", "內嵌", "中文"]);
/*
 * One-character place words that ICU leaves on their own ("課堂|上", "信|裡",
 * "公開|前", "規劃|中") stay on the Chinese word before them, so a line never
 * starts with one. Not after 的: "聚餐的|前半小時".
 */
const LOCATIVE = /^[上下裡中內外前後間]$/u;
const HAN_CHAR = /^\p{Script=Han}$/u;
/* A number with its unit ("16 歲", "45–60 分鐘", "2026 年") or a range ("5–6"): a line never breaks inside it. */
const NUMBER = new RegExp(`${NUM_UNIT.source}|${NUM_RANGE.source}`, "g");

/*
 * Made on first use, not when the module loads: a browser without
 * Intl.Segmenter (Firefox before 125) then gets one piece per character
 * instead of an error. The site splits text on the server, where Node has it.
 */
let segmenter: Intl.Segmenter | null | undefined;
function segments(text: string): Iterable<{ segment: string }> {
  if (segmenter === undefined) {
    segmenter = typeof Intl.Segmenter === "function" ? new Intl.Segmenter("zh-Hant", { granularity: "word" }) : null;
  }
  return segmenter ? segmenter.segment(text) : Array.from(text, (segment) => ({ segment }));
}

/**
 * Splits 繁中 text into the pieces a line may break between: dictionary
 * words (ICU), with closing punctuation kept on the word before it and
 * opening punctuation on the word after it, so no line starts with "，" or
 * ends with "「". A number stays in one piece with its unit, and a range
 * with both its ends ("16 歲", "45–60 分鐘"), space or dash included; every
 * other space comes back as a piece of its own. Joining the pieces gives the
 * text back unchanged.
 */
export function wordChunks(text: string): string[] {
  const chunks: string[] = [];
  let glueNext = false;
  for (const { segment } of segments(text)) {
    const chars = Array.from(segment);
    const prev = chunks.length > 0 ? chunks[chunks.length - 1] : undefined;
    const last = prev === undefined ? "" : (Array.from(prev).pop() ?? "");
    const join =
      prev !== undefined &&
      !SPACE.test(segment) &&
      !SPACE.test(prev) &&
      (glueNext ||
        chars.every((ch) => CLOSING.test(ch)) ||
        KEEP_TOGETHER.has(last + (chars[0] ?? "")) ||
        (LOCATIVE.test(segment) && HAN_CHAR.test(last) && last !== "的"));
    if (join) chunks[chunks.length - 1] = prev + segment;
    else chunks.push(segment);
    glueNext = OPENING.test(chars[chars.length - 1] ?? "");
  }
  return keepNumbers(text, chunks);
}

/** Joins the pieces ICU cut a number and its unit, or a range, into: "16", " ", "歲" → "16 歲". */
function keepNumbers(text: string, chunks: string[]): string[] {
  const spans = Array.from(text.matchAll(NUMBER), (m) => [m.index ?? 0, (m.index ?? 0) + m[0].length]);
  if (spans.length === 0) return chunks;
  const out: string[] = [];
  let at = 0;
  for (const chunk of chunks) {
    const inside = spans.some(([start, end]) => at > start && at < end);
    if (inside && out.length > 0) out[out.length - 1] += chunk;
    else out.push(chunk);
    at += chunk.length;
  }
  return out;
}

export function splitStatement(source: string, cjk: boolean): SplitStatement {
  const parts: { text: string; node: number }[] = [];
  const re = /\{([^{}]+)\}/g;
  let keyword = 0;
  let last = 0;
  for (let m = re.exec(source); m; m = re.exec(source)) {
    if (m.index > last) parts.push({ text: source.slice(last, m.index), node: -1 });
    parts.push({ text: m[1], node: keyword });
    keyword += 1;
    last = m.index + m[0].length;
  }
  if (last < source.length) parts.push({ text: source.slice(last), node: -1 });

  const plain = source.replace(/[{}]/g, "");
  /* Offsets in `plain` where a 繁中 word starts. */
  const wordStarts = new Set<number>();
  if (cjk) {
    let at = 0;
    for (const chunk of wordChunks(plain)) {
      wordStarts.add(at);
      at += chunk.length;
    }
  }

  const units: StatementUnit[] = [];
  const keywordStart: number[] = [];
  let offset = 0;

  for (const part of parts) {
    Array.from(part.text).forEach((ch, i) => {
      const at = offset;
      offset += ch.length;
      const prev = units[units.length - 1];
      if (/\s/u.test(ch)) {
        if (prev) prev.space = true;
        return;
      }
      const startsKeyword = i === 0 && part.node >= 0;
      let attach = false;
      if (prev && !prev.space && !startsKeyword) {
        if (!cjk) {
          attach = true; // English: everything up to the next space is one word
        } else {
          const tail = Array.from(prev.text).pop() ?? "";
          attach = CLOSING.test(ch) || OPENING.test(tail) || (LATIN.test(ch) && LATIN.test(tail));
        }
      }
      if (attach && prev) {
        prev.text += ch;
      } else {
        /* English units are whole words already; 繁中 units join the word they belong to. */
        const newWord = !prev || !cjk || prev.space || prev.node !== part.node || wordStarts.has(at);
        units.push({ text: ch, node: part.node, space: false, word: prev ? prev.word + (newWord ? 1 : 0) : 0 });
        if (startsKeyword) keywordStart[part.node] = units.length - 1;
      }
    });
  }

  return { units, plain, keywordStart };
}
