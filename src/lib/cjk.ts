/**
 * What the site counts as Chinese text, defined once for every component:
 * Han characters (CJK Unified Ideographs, Extension A, Compatibility
 * Ideographs), Bopomofo, CJK symbols and punctuation (、。「」《》) and
 * full-width forms (，：？！（）). Punctuation counts, so 「繁中」 is one
 * Chinese run and a mark gets the same lang in every component.
 *
 * Plain regular expressions: safe in server and client components.
 */

const CJK = String.raw`\u3000-\u303f\u3100-\u312f\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff00-\uffef`;

/** One Chinese character or mark. */
export const HAN = new RegExp(`[${CJK}]`);

/** A run of Chinese characters and marks. Not global: build a global or capturing copy from `HAN_RUN.source`. */
export const HAN_RUN = new RegExp(`[${CJK}]+`);

/**
 * A number or a range with the CJK unit after it, with or without a space in
 * between: "16 歲", "45–60 分鐘", "2026 年", "14.6 倍", "5–6 支". A line must
 * not break inside one.
 */
export const NUM_UNIT = /\d+(?:[.,]\d+)?(?:[–-]\d+(?:[.,]\d+)?)?\s?(?:分鐘|小時|歲|年|月|日|支|集|倍|億|萬)/;

/** A number range: "13–20", "5–6". Browsers may wrap after the dash, so a line must not break inside one either. */
export const NUM_RANGE = /\d+(?:[.,]\d+)?[–-]\d+(?:[.,]\d+)?/;
