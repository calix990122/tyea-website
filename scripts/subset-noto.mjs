#!/usr/bin/env node
/**
 * Makes the Chinese font file the site serves: a copy of Noto Sans TC that
 * holds only the characters the site uses (about 1,000 instead of 20,000+),
 * with every weight (the variable "wght" axis, 100 to 900).
 *
 *   npm run fonts             update it if the text has changed
 *   npm run fonts -- --force  make it again even if nothing changed
 *
 * It also runs by itself before `npm run dev` and `npm run build` ("predev" and
 * "prebuild" in package.json), so a new episode's Chinese title is always in
 * the published font. There is nothing to do by hand. (Chinese characters that
 * are new to the site and typed while `npm run dev` is already running show in
 * the device's own Chinese font until the next `npm run dev` or `npm run fonts`.)
 *
 * Reads:
 *   every .ts, .tsx, .json and .css file under src/      the characters to keep
 *   scripts/fonts/NotoSansTC-VF.woff2                    the full font (see scripts/fonts/README.md)
 *   src/components/sites/yield/fonts/noto-tc.css         its unicode-range: which characters this font draws
 * Writes:
 *   src/components/sites/yield/fonts/noto-tc-subset.woff2
 *   src/components/sites/yield/fonts/noto-tc-subset.json  what went in, so an unchanged site is skipped
 *
 * The same text and the same full font always give the same file.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = path.join(root, "scripts/fonts/NotoSansTC-VF.woff2");
const FONT_DIR = path.join(root, "src/components/sites/yield/fonts");
const CSS = path.join(FONT_DIR, "noto-tc.css");
const OUT = path.join(FONT_DIR, "noto-tc-subset.woff2");
const MANIFEST = path.join(FONT_DIR, "noto-tc-subset.json");
const FAMILY = "YIELD Noto Sans TC";
/** Always kept, so Chinese punctuation typed into new text is covered too. */
const ALWAYS = [
  [0x3000, 0x303f], // CJK symbols and punctuation: 、。「」『』《》〈〉【】
  [0xff00, 0xffef], // full-width forms: ，：；！？（）～
];
/**
 * The OpenType features browsers apply to horizontal text by themselves
 * ("halt" is what Chrome uses to tighten runs of Chinese punctuation). The
 * site never turns on the others (vertical text, width variants, ruby,
 * "all alternates"), and leaving their extra glyphs out makes the file about
 * 15% smaller. If you ever use font-variant-east-asian or vertical writing,
 * add their features here (e.g. "fwid", "pwid", "vert", "vrt2").
 */
const FEATURES = ["ccmp", "locl", "rlig", "liga", "clig", "calt", "rclt", "kern", "mark", "mkmk", "dist", "halt", "chws"];
/** Bump when the way the file is made changes, so the next run makes it again. */
const RECIPE = 1;

const rel = (p) => path.relative(root, p);
const log = (msg) => console.log(`[fonts] ${msg}`);
function fail(msg) {
  console.error(`\n[fonts] ERROR: ${msg}\n`);
  process.exit(1);
}
const sha256 = (buf) => crypto.createHash("sha256").update(buf).digest("hex");

/** The unicode-range of the "YIELD Noto Sans TC" @font-face, as [from, to] pairs. */
function readUnicodeRange() {
  if (!fs.existsSync(CSS)) fail(`${rel(CSS)} is missing.`);
  const css = fs.readFileSync(CSS, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const face = [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].map((m) => m[1]).find((body) => body.includes(`"${FAMILY}"`));
  const range = face?.match(/unicode-range\s*:\s*([^;]+);/)?.[1];
  if (!range) fail(`no @font-face for "${FAMILY}" with a unicode-range in ${rel(CSS)}.`);
  return range.split(",").map((part) => {
    const m = part.trim().match(/^U\+([0-9A-F]{1,6})(?:-([0-9A-F]{1,6}))?$/i);
    if (!m) fail(`can't read "${part.trim()}" in the unicode-range of ${rel(CSS)}.`);
    return [parseInt(m[1], 16), parseInt(m[2] ?? m[1], 16)];
  });
}

/** Every code point in the site's source files that this font is meant to draw. */
function collectCodePoints(ranges) {
  const files = [];
  (function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(p);
      else if (/\.(tsx?|json|css)$/.test(entry.name) && p !== MANIFEST) files.push(p);
    }
  })(path.join(root, "src"));
  const inRange = (cp) => ranges.some(([a, b]) => cp >= a && cp <= b);
  const set = new Set();
  for (const file of files.sort()) {
    for (const ch of fs.readFileSync(file, "utf8")) {
      const cp = ch.codePointAt(0);
      if (inRange(cp)) set.add(cp);
    }
  }
  for (const [a, b] of ALWAYS) for (let cp = a; cp <= b; cp++) if (inRange(cp)) set.add(cp);
  return { codePoints: [...set].sort((x, y) => x - y), files: files.length };
}

/** Number of glyphs and the variation axes in a WOFF2 file (reads its maxp and fvar tables). */
function inspectWoff2(buf) {
  const KNOWN = "cmap head hhea hmtx maxp name OS/2 post cvt  fpgm glyf loca prep CFF  VORG EBDT EBLC gasp hdmx kern LTSH PCLT VDMX vhea vmtx BASE GDEF GPOS GSUB EBSC JSTF MATH CBDT CBLC COLR CPAL SVG  sbix acnt avar bdat bloc bsln cvar fdsc feat fmtx fvar gvar hsty just lcar mort morx opbd prop trak Zapf Silf Glat Gloc Feat Sill".match(/.{4}\s?/g).map((t) => t.slice(0, 4));
  if (buf.toString("latin1", 0, 4) !== "wOF2") throw new Error("not a WOFF2 file");
  const numTables = buf.readUInt16BE(12);
  const compressedSize = buf.readUInt32BE(20);
  let pos = 48;
  const base128 = () => {
    let value = 0;
    for (let i = 0; i < 5; i++) {
      const byte = buf[pos++];
      value = value * 128 + (byte & 0x7f);
      if (!(byte & 0x80)) return value;
    }
    throw new Error("bad UIntBase128");
  };
  const tables = [];
  for (let i = 0; i < numTables; i++) {
    const flags = buf[pos++];
    let tag = KNOWN[flags & 0x3f];
    if ((flags & 0x3f) === 63) {
      tag = buf.toString("latin1", pos, pos + 4);
      pos += 4;
    }
    const version = flags >> 6;
    const origLength = base128();
    const transformed = tag === "glyf" || tag === "loca" ? version === 0 : version !== 0;
    tables.push({ tag, length: transformed ? base128() : origLength });
  }
  const data = zlib.brotliDecompressSync(buf.subarray(pos, pos + compressedSize));
  const offsets = {};
  let offset = 0;
  for (const t of tables) {
    offsets[t.tag] = offset;
    offset += t.length;
  }
  const glyphs = data.readUInt16BE(offsets.maxp + 4);
  const axes = [];
  if (offsets.fvar !== undefined) {
    const fvar = offsets.fvar;
    const axesStart = fvar + data.readUInt16BE(fvar + 4);
    const axisCount = data.readUInt16BE(fvar + 8);
    const axisSize = data.readUInt16BE(fvar + 10);
    for (let i = 0; i < axisCount; i++) {
      const a = axesStart + i * axisSize;
      axes.push({ tag: data.toString("latin1", a, a + 4), min: data.readInt32BE(a + 4) / 65536, max: data.readInt32BE(a + 12) / 65536 });
    }
  }
  return { glyphs, axes };
}

async function main() {
  const force = process.argv.includes("--force");
  if (!fs.existsSync(SOURCE)) {
    fail(
      `the full font ${rel(SOURCE)} is missing, so the Chinese font can't be made.\n` +
        `        Restore it from git (git checkout -- scripts/fonts) or download it again as scripts/fonts/README.md explains.`,
    );
  }
  const source = fs.readFileSync(SOURCE);
  const ranges = readUnicodeRange();
  const { codePoints, files } = collectCodePoints(ranges);
  const want = {
    recipe: RECIPE,
    features: FEATURES.join(" "),
    source: rel(SOURCE),
    sourceSha256: sha256(source),
    codePoints: codePoints.length,
    codePointsSha256: sha256(codePoints.join(",")),
  };

  let manifest = null;
  try {
    manifest = JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
  } catch {
    // first run, or the file was deleted: make the font
  }
  const unchanged =
    manifest &&
    fs.existsSync(OUT) &&
    Object.entries(want).every(([k, v]) => manifest[k] === v) &&
    manifest.sha256 === sha256(fs.readFileSync(OUT));
  if (unchanged && !force) {
    log(`up to date: ${manifest.glyphs} glyphs for ${codePoints.length} characters, ${(manifest.bytes / 1024).toFixed(0)} KB (${rel(OUT)})`);
    return;
  }

  let subsetFont;
  try {
    subsetFont = (await import("subset-font")).default;
  } catch {
    fail(`the font tool (subset-font) is not installed. Run "npm install" and try again.`);
  }
  const started = Date.now();
  const text = String.fromCodePoint(...codePoints);
  const out = await subsetFont(source, text, { targetFormat: "woff2", keepFeatures: FEATURES });
  const { glyphs, axes } = inspectWoff2(out);
  const wght = axes.find((a) => a.tag === "wght");
  if (!wght || wght.min > 100 || wght.max < 900) fail(`the new font lost its weights (wght axis: ${JSON.stringify(axes)}).`);
  if (glyphs < codePoints.length / 2) fail(`the new font has only ${glyphs} glyphs for ${codePoints.length} characters.`);

  fs.writeFileSync(OUT, out);
  const record = {
    $comment: "Written by scripts/subset-noto.mjs (npm run fonts). Don't edit: it only records what went into noto-tc-subset.woff2.",
    ...want,
    glyphs,
    axes: axes.map((a) => `${a.tag} ${a.min}-${a.max}`),
    bytes: out.length,
    sha256: sha256(out),
  };
  fs.writeFileSync(MANIFEST, `${JSON.stringify(record, null, 2)}\n`);
  log(
    `kept ${glyphs} glyphs for ${codePoints.length} characters (from ${files} files in src/), ` +
      `weights ${wght.min}-${wght.max}: ${(out.length / 1024).toFixed(0)} KB in ${((Date.now() - started) / 1000).toFixed(1)} s → ${rel(OUT)}`,
  );
}

main().catch((err) => fail(err?.stack || String(err)));
