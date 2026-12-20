/**
 * TYEA's pointer layer, without React: plain DOM, data attributes and global
 * CSS (../cursor.css for the cursor, src/app/motion.css for the effects).
 * motion/CursorFx.tsx starts it; a plain-HTML page can call startCursor()
 * itself. One delegated pointermove listener and one requestAnimationFrame
 * loop, which sleeps once everything has settled.
 *
 * The cursor (mouse and trackpad only). A dot sits exactly on the pointer and
 * a thin ring trails it. Over links and controls the ring opens and the dot
 * shrinks; over [data-cursor] the ring fills into a disc with the word inside;
 * around [data-cursor-snap] (small icon buttons) it takes the button's own
 * box, like an iPad pointer. A press squeezes it, a click throws sparks and
 * kicks the ring. Its colour follows the surface under it: espresso on light,
 * cream on dark, cream with a soft shadow on photos and video; on the
 * 8.bit.money page it is a pixel cursor in that page's own colours. While the
 * page transition's sheet covers the screen it takes the sheet's colours and
 * its ring turns into a quiet spinner (src/app/transition.css). It fades out
 * when the pointer leaves the window, over a video player (iframe) and over
 * text fields, where the native cursor shows. The native cursor is hidden
 * only by the class html.fx-has-cursor, added after the first real mouse
 * move and taken off while this page can't follow the pointer (it is in the
 * player, out of the window, or the window is in the background), so the
 * page never shows no cursor at all.
 *
 * Root: .fx-cursor (created here, aria-hidden) with .fx-cursor__ring (its
 * shapes: __sm, __lg, __disc, __frame), __label, __burst and __dot.
 * data-state is a token list (match it with ~=): one of default | link |
 * label | snap, plus "press" while the button is down and "hidden" while the
 * cursor is out of play. data-tone is the cursor's own colour: dark (espresso,
 * on light surfaces), light (cream, on dark ones), media (cream with a soft
 * shadow) or px (8.bit.money, with data-px-tone light | dark).
 *
 * Effects, by data attribute (the API predates this file and is unchanged):
 * - data-tilt (max degrees, default 6): the card leans toward the pointer.
 *   Writes --rx / --ry, and --gx / --gy for an optional .fx-glare.
 * - data-magnetic (strength, default 0.3): pulled a few px toward the pointer,
 *   at most 10 or data-magnetic-max.
 * - data-spotlight: a soft light follows the pointer (--sx / --sy).
 * - data-cursor="Watch": the word on the disc (decorative: the link says the
 *   same). data-cursor-tone="light | dark | media" on any ancestor sets the
 *   cursor's colour where the page can't tell (light = a cream cursor, for
 *   dark surfaces); "px" asks for the pixel cursor.
 * - data-cursor-snap (optional value: padding in px): the ring morphs to it.
 * - data-cursor-hover: the link look on something that isn't a link.
 *
 * Nothing runs on touch screens or under reduced motion. Under forced colours
 * the effects still run but the native cursor stays.
 */

type Tone = "light" | "dark" | "media";
type Mode = "default" | "link" | "label" | "snap";
type Color = { y: number; a: number };
type Point = { x: number; y: number };

interface Parts {
  root: HTMLElement;
  ring: HTMLElement;
  frame: HTMLElement;
  label: HTMLElement;
  word: HTMLElement;
  burst: HTMLElement;
  dot: HTMLElement;
  probe: HTMLElement;
  /** False when the root was already in the page (it is left there on stop). */
  created: boolean;
}

const FINE = "(hover: hover) and (pointer: fine)";
const REDUCED = "(prefers-reduced-motion: reduce)";
const FORCED = "(forced-colors: active)";

/** Links and controls: the ring opens over them. */
const LINKS = [
  "a[href]",
  "area[href]",
  "button",
  "summary",
  "label",
  '[role="button"]',
  '[role="link"]',
  '[role="tab"]',
  '[role="switch"]',
  '[role="checkbox"]',
  '[role="radio"]',
  '[role="option"]',
  '[role="menuitem"]',
  'input:is([type="button"], [type="submit"], [type="reset"], [type="checkbox"], [type="radio"], [type="range"], [type="file"], [type="color"], [type="image"])',
  "[data-cursor-hover]",
].join(", ");

/**
 * Where the native cursor must show (the text cursor, or a select's own
 * menu). Keep in step with the exception in cursor.css.
 */
const NOT_TEXT =
  '[type="button"], [type="submit"], [type="reset"], [type="checkbox"], [type="radio"], [type="range"], [type="color"], [type="file"], [type="image"], [type="hidden"]';
const TEXT_FIELDS = `textarea, select, input:not(${NOT_TEXT}), [contenteditable]:not([contenteditable="false"])`;

const DISABLED = ':disabled, [aria-disabled="true"]';
/** Buttons whose hover fill (globals.css .y-wipe, colour --wipe) covers them. */
const HOVER_FILL = '.y-wipe:not(:disabled, [aria-disabled="true"])';
const MEDIA = new Set(["IMG", "VIDEO", "CANVAS", "PICTURE", "IMAGE"]);
/** The page transition's layer (PageTransition.tsx) and its sheet. */
const OVERLAY = "[data-pt-overlay]";

/** Ring easing toward the pointer, per frame at 60 fps (frame-rate independent). */
const RING_LERP = 0.18;
/** The ring drifts this much toward the pointer inside a snapped control, at most SNAP_DRIFT px. */
const SNAP_PULL = 0.1;
const SNAP_DRIFT = 4;
/** Movement (px) with the button down that makes a drag, not a click (as in Carousel.tsx). */
const DRAG = 6;
/** The 8.bit.money cursor moves on a 4px grid, like the page's pixels. */
const GRID = 4;
/** Look at the page again for this long after a click (menus open, buttons disable). */
const SETTLE_MS = 700;
// While the page scrolls under a still pointer, the surface under it is looked
// up this often (a lookup forces a layout and a hit test; one every frame was
// a tenth of the scrolling frame's time). The last look comes SETTLE after the
// scroll stops (`freshAfter`).
const SCROLL_HIT_MS = 100;
/** A click's sparks and kick are over by then (cursor.css). */
const BURST_MS = 650;
/** Shape morphs (cursor.css --fx-size-dur and --ease-out-expo). */
const MORPH_MS = 600;
const EASE_OUT_EXPO = "cubic-bezier(0.16, 1, 0.3, 1)";

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const clamp01 = (v: number) => clamp(v, 0, 1);
const onGrid = (v: number) => Math.round(v / GRID) * GRID;
const upTo = (v: number, step: number) => Math.ceil(v / step) * step;

/* ---------- colour: just enough to tell light from dark ---------- */

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const srgbY = (r: number, g: number, b: number) =>
  0.2126 * toLinear(clamp01(r)) + 0.7152 * toLinear(clamp01(g)) + 0.0722 * toLinear(clamp01(b));

function oklabY(l: number, a: number, b: number): number {
  const lc = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const mc = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const sc = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const r = 4.0767416621 * lc - 3.3077115913 * mc + 0.2309699292 * sc;
  const g = -1.2684380046 * lc + 2.6097574011 * mc - 0.3413193965 * sc;
  const bl = -0.0041960863 * lc - 0.7034186147 * mc + 1.707614701 * sc;
  return 0.2126 * clamp01(r) + 0.7152 * clamp01(g) + 0.0722 * clamp01(bl);
}

/** A colour argument: a number, a percentage of `full`, or "none". */
function arg(s: string | undefined, full = 1): number {
  if (!s || s === "none") return 0;
  const v = parseFloat(s);
  if (Number.isNaN(v)) return 0;
  return s.endsWith("%") ? (v / 100) * full : v;
}

/**
 * Relative luminance and alpha of a CSS colour, as getComputedStyle writes
 * it: rgb()/rgba(), color(srgb …), oklab()/oklch() (Tailwind's opacity
 * modifiers), lab()/lch(), or hex (custom properties). null if unknown.
 */
function parseColor(input: string): Color | null {
  const s = input.trim().toLowerCase();
  if (!s) return null;
  if (s === "transparent") return { y: 0, a: 0 };
  if (s[0] === "#") {
    const hex = s.slice(1);
    const full = hex.length <= 4 ? Array.from(hex, (c) => c + c).join("") : hex;
    if (!/^[0-9a-f]{6}([0-9a-f]{2})?$/.test(full)) return null;
    const n = (i: number) => parseInt(full.slice(i, i + 2), 16) / 255;
    return { y: srgbY(n(0), n(2), n(4)), a: full.length === 8 ? n(6) : 1 };
  }
  const m = /^([a-z-]+)\((.*)\)$/.exec(s);
  if (!m) return null;
  const fn = m[1];
  const [main, slashAlpha] = m[2].split("/");
  const p = main.trim().split(/[\s,]+/);
  // rgba(r, g, b, a) has its alpha fourth; every other form puts it after a slash.
  const legacyAlpha = (fn === "rgb" || fn === "rgba") && p.length === 4 ? p[3] : undefined;
  const alphaArg = slashAlpha !== undefined ? slashAlpha.trim() : legacyAlpha;
  const a = alphaArg === undefined ? 1 : clamp01(arg(alphaArg));
  switch (fn) {
    case "rgb":
    case "rgba":
      return { y: srgbY(arg(p[0], 255) / 255, arg(p[1], 255) / 255, arg(p[2], 255) / 255), a };
    case "color": {
      const [r, g, b] = [arg(p[1]), arg(p[2]), arg(p[3])];
      // Wide-gamut spaces are read as sRGB: close enough to pick a side.
      const y = p[0] === "srgb-linear" ? 0.2126 * r + 0.7152 * g + 0.0722 * b : srgbY(r, g, b);
      return { y: clamp01(y), a };
    }
    case "oklab":
      return { y: oklabY(arg(p[0]), arg(p[1], 0.4), arg(p[2], 0.4)), a };
    case "oklch": {
      const c = arg(p[1], 0.4);
      const h = (arg(p[2]) * Math.PI) / 180;
      return { y: oklabY(arg(p[0]), c * Math.cos(h), c * Math.sin(h)), a };
    }
    case "lab":
    case "lch": {
      const l = arg(p[0], 100);
      return { y: clamp01(l > 8 ? ((l + 16) / 116) ** 3 : l / 903.3), a };
    }
    default:
      return null;
  }
}

const lum = (hex: string) => parseColor(hex)?.y ?? 0;
const CREAM_Y = lum("#fefbea");
const ESPRESSO_Y = lum("#3b2a20");
/** --color-espresso-soft, the fill of a .y-wipe button that sets no --wipe. */
const WIPE_DEFAULT: Color = { y: lum("#4e3b2e"), a: 1 };
const contrast = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
/** The cursor colour that reads best on a surface of luminance y. */
const toneOn = (y: number): Tone => (contrast(y, CREAM_Y) >= contrast(y, ESPRESSO_Y) ? "light" : "dark");
/** The cursor colour nearest to a colour of luminance y. */
const toneLike = (y: number): Tone => (toneOn(y) === "light" ? "dark" : "light");

/** A photo, video or canvas big enough to be a picture (logos and icons aren't). */
function isMedia(el: Element): boolean {
  if (!MEDIA.has(el.tagName.toUpperCase())) return false;
  const r = el.getBoundingClientRect();
  return r.width * r.height >= 120 * 80 && Math.min(r.width, r.height) >= 48;
}

/** A running CSS transition of the scale property (to finish it at once). */
function isScaleTransition(a: Animation): boolean {
  return typeof CSSTransition !== "undefined" && a instanceof CSSTransition && a.transitionProperty === "scale";
}

/**
 * Where a running transition of an element's background or text colour is
 * heading (a link that fades to espresso on hover is read as espresso the
 * moment the pointer arrives), or null.
 */
function transitionEnd(el: Element, prop: "background-color" | "color"): string | null {
  if (typeof CSSTransition === "undefined" || !el.getAnimations) return null;
  for (const a of el.getAnimations()) {
    if (!(a instanceof CSSTransition) || a.transitionProperty !== prop || !(a.effect instanceof KeyframeEffect)) continue;
    const frames = a.effect.getKeyframes();
    const end = frames[frames.length - 1]?.[prop === "color" ? "color" : "backgroundColor"];
    if (typeof end === "string") return end;
  }
  return null;
}

/* ---------- one running instance, shared by every caller ---------- */

let running: { refs: number; stop: () => void; refresh: () => void } | null = null;

/**
 * Starts the cursor and the pointer effects. Safe to call more than once
 * (and before hydration): every call shares one instance, which stops when
 * the last returned cleanup has run. The cleanup removes every listener,
 * observer, frame and class it added, and the cursor's markup.
 */
export function startCursor(): () => void {
  if (typeof window === "undefined" || typeof document === "undefined" || !document.body) return () => {};
  if (running) running.refs += 1;
  else running = { refs: 1, ...boot() };
  const instance = running;
  let done = false;
  return () => {
    if (done || running !== instance) return;
    done = true;
    instance.refs -= 1;
    if (instance.refs === 0) {
      instance.stop();
      running = null;
    }
  };
}

/** The page under a still pointer changed (a client-side navigation): look again. */
export function refreshCursor(): void {
  running?.refresh();
}

function boot(): { stop: () => void; refresh: () => void } {
  const doc = document;
  const html = doc.documentElement;
  const mqFine = window.matchMedia(FINE);
  const mqReduced = window.matchMedia(REDUCED);
  const mqForced = window.matchMedia(FORCED);

  let effectsOn = false;
  let parts: Parts | null = null;
  let bound = false;
  let frame = 0;
  let lastNow = 0;
  let burstTimer = 0;

  // The pointer, and what is under it.
  let px = -100;
  let py = -100;
  let seen = false; // a real mouse move has placed the cursor
  let lastTarget: Element | null = null;
  let hitTest = false; // look under the pointer again on the next frame
  let scrolled = false; // …because the page moved under it
  let fresh = false; // …and read the surface again, not from the cache
  let freshAfter = 0; // a scroll has settled: read the surface again after this time
  let settleUntil = 0;
  let lastHitAt = 0;
  let effectsDirty = false;
  let vw = html.clientWidth;
  let vh = html.clientHeight;
  let overlay: HTMLElement | null = null;

  // Why the cursor is out of play.
  let outside = false; // where the pointer is isn't known: it left the window or went into a frame, or the window lost focus
  let overFrame = false; // a video player
  let overField = false; // a text field
  let otherPointer = false; // the last pointer was a pen or a finger
  let onScrollbar = false;

  // The cursor's state.
  let mode: Mode = "default";
  let pressed = false;
  let dragged = false;
  let downX = 0;
  let downY = 0;
  let snapEl: HTMLElement | null = null;
  let snap: Point | null = null;
  let snapSize = { w: 0, h: 0 };
  let labelEl: HTMLElement | null = null;
  let labelTone: Tone = "dark";
  let labelKey = ""; // the word on the label, and the skin it was measured in
  let pxSkin = false;
  let pagePx = false;
  let pxFont = "";
  let rx = 0;
  let ry = 0;
  let hidden = true;
  let burstFlip = false;
  let toneCache = new WeakMap<Element, Tone>();
  // Last values written, so unchanged ones aren't written again.
  let written = { state: "", tone: "", pxTone: "", font: "", dot: "", ring: "" };
  let classOn = false;

  /* ---------- effects: tilt, magnetic, spotlight (unchanged behaviour) ---------- */

  let tiltEl: HTMLElement | null = null;
  let magnetEl: HTMLElement | null = null;
  let spotEl: HTMLElement | null = null;

  const releaseTilt = () => {
    if (!tiltEl) return;
    tiltEl.classList.remove("is-tilting");
    tiltEl.style.removeProperty("--rx");
    tiltEl.style.removeProperty("--ry");
    tiltEl = null;
  };
  const releaseMagnet = () => {
    if (!magnetEl) return;
    magnetEl.classList.remove("is-magnet");
    magnetEl.style.removeProperty("translate");
    magnetEl = null;
  };
  const releaseSpot = () => {
    if (!spotEl) return;
    spotEl.classList.remove("is-lit");
    spotEl = null;
  };
  const releaseEffects = () => {
    releaseTilt();
    releaseMagnet();
    releaseSpot();
  };

  /** Which effect elements sit under the pointer now. */
  const trackEffects = (target: Element | null) => {
    const tilt = target?.closest<HTMLElement>("[data-tilt]") ?? null;
    if (tilt !== tiltEl) {
      releaseTilt();
      tiltEl = tilt;
      tiltEl?.classList.add("is-tilting");
    }
    const magnet = target?.closest<HTMLElement>("[data-magnetic]") ?? null;
    if (magnet !== magnetEl) {
      releaseMagnet();
      magnetEl = magnet;
      magnetEl?.classList.add("is-magnet");
    }
    const spot = target?.closest<HTMLElement>("[data-spotlight]") ?? null;
    if (spot !== spotEl) {
      releaseSpot();
      spotEl = spot;
      spotEl?.classList.add("is-lit");
    }
  };

  /** After the pointer moved: every box is read first, then written, so the frame lays out at most once. */
  const updateEffects = () => {
    const tr = tiltEl?.getBoundingClientRect();
    const mr = magnetEl?.getBoundingClientRect();
    const sr = spotEl?.getBoundingClientRect();
    if (tiltEl && tr) {
      const max = Number(tiltEl.dataset.tilt) || 6;
      const nx = clamp((px - tr.left) / tr.width, 0, 1);
      const ny = clamp((py - tr.top) / tr.height, 0, 1);
      tiltEl.style.setProperty("--rx", `${((0.5 - ny) * max * 2).toFixed(2)}deg`);
      tiltEl.style.setProperty("--ry", `${((nx - 0.5) * max * 2).toFixed(2)}deg`);
      tiltEl.style.setProperty("--gx", `${(nx * 100).toFixed(1)}%`);
      tiltEl.style.setProperty("--gy", `${(ny * 100).toFixed(1)}%`);
    }
    if (magnetEl && mr) {
      const strength = Number(magnetEl.dataset.magnetic) || 0.3;
      const max = Number(magnetEl.dataset.magneticMax) || 10;
      const dx = clamp((px - (mr.left + mr.width / 2)) * strength, -max, max);
      const dy = clamp((py - (mr.top + mr.height / 2)) * strength, -max, max);
      magnetEl.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
    }
    if (spotEl && sr) {
      spotEl.style.setProperty("--sx", `${(px - sr.left).toFixed(0)}px`);
      spotEl.style.setProperty("--sy", `${(py - sr.top).toFixed(0)}px`);
    }
  };

  /* ---------- the cursor's markup ---------- */

  const mount = (): Parts => {
    let root = doc.querySelector<HTMLElement>("body > .fx-cursor");
    const created = !root;
    if (!root) {
      root = doc.createElement("div");
      root.className = "fx-cursor";
      doc.body.appendChild(root);
    }
    root.setAttribute("aria-hidden", "true");
    const part = (parent: HTMLElement, name: string) => {
      let el = parent.querySelector<HTMLElement>(`:scope > .fx-cursor__${name}`);
      if (!el) {
        el = doc.createElement("span");
        el.className = `fx-cursor__${name}`;
        parent.appendChild(el);
      }
      return el;
    };
    // In paint order: the ring under the word, the sparks and the dot on top.
    const ring = part(root, "ring");
    part(ring, "sm");
    part(ring, "lg");
    part(ring, "disc");
    const frame = part(ring, "frame");
    const label = part(root, "label");
    const word = part(label, "word");
    const burst = part(root, "burst");
    const dot = part(root, "dot");
    while (burst.children.length < 8) {
      const spark = doc.createElement("i");
      spark.style.setProperty("--i", String(burst.children.length));
      burst.appendChild(spark);
    }
    const probe = doc.createElement("span");
    probe.hidden = true;
    root.appendChild(probe);
    root.dataset.state = "default hidden";
    root.dataset.tone = "dark";
    return { root, ring, frame, label, word, burst, dot, probe, created };
  };

  const unmount = () => {
    if (!parts) return;
    window.clearTimeout(burstTimer);
    if (parts.created) parts.root.remove();
    else {
      parts.probe.remove();
      parts.root.dataset.state = "default hidden";
      delete parts.root.dataset.burst;
    }
    parts = null;
    setClass(false);
    written = { state: "", tone: "", pxTone: "", font: "", dot: "", ring: "" };
    seen = false;
    hidden = true;
    labelKey = "";
    snapSize = { w: 0, h: 0 };
  };

  const setClass = (on: boolean) => {
    if (on === classOn) return;
    classOn = on;
    html.classList.toggle("fx-has-cursor", on);
  };

  /** Resolves any CSS colour (a custom property's value) through the probe. */
  const colorOf = (value: string): Color | null => {
    const direct = parseColor(value);
    if (direct || !parts || !value.trim()) return direct;
    parts.probe.style.color = "";
    parts.probe.style.color = value;
    if (!parts.probe.style.color) return null;
    const c = parseColor(getComputedStyle(parts.probe).color);
    parts.probe.style.color = "";
    return c;
  };

  /**
   * The cursor colour for the surface under `start`: the first opaque
   * background up the tree (a .y-wipe button counts as its hover fill, a
   * fading one as the colour it fades to), pictures as media, unless an
   * ancestor says otherwise. If the element's own text colour couldn't be
   * read on that background, something the walk can't see (a sliding fill,
   * an overlay) is behind it: follow the text.
   */
  const readTone = (start: Element): Tone => {
    const forced = start.closest<HTMLElement>("[data-cursor-tone]")?.dataset.cursorTone;
    if (forced === "light" || forced === "dark" || forced === "media") return forced;
    let surface: Color | null = null;
    let fading = false;
    for (let el: Element | null = start; el; el = el.parentElement) {
      if (isMedia(el)) return "media";
      const cs = getComputedStyle(el);
      // The fill slides in under the pointer and the text turns to read on
      // it, so the fill decides (the text may still be mid-change).
      if (el.matches(HOVER_FILL)) return toneOn((colorOf(cs.getPropertyValue("--wipe")) ?? WIPE_DEFAULT).y);
      if (cs.backgroundImage.includes("url(")) return "media";
      const end = transitionEnd(el, "background-color");
      const bg = parseColor(end ?? cs.backgroundColor);
      if (bg && bg.a >= 0.5) {
        surface = bg;
        fading = !!end;
        break;
      }
    }
    if (!surface) return "dark";
    // A background on its way to a new colour is the fill: its text is mid-change too.
    if (fading) return toneOn(surface.y);
    const text = parseColor(transitionEnd(start, "color") ?? getComputedStyle(start).color);
    if (text && text.a >= 0.5 && contrast(text.y, surface.y) < 1.6) return toneLike(text.y);
    return toneOn(surface.y);
  };

  const toneFor = (el: Element | null, again: boolean): Tone => {
    if (!el) return "dark";
    const cached = again ? undefined : toneCache.get(el);
    if (cached) return cached;
    const tone = readTone(el);
    toneCache.set(el, tone);
    return tone;
  };

  /** What shows at the middle of an element (null if that is off screen or covered by something else). */
  const middleOf = (el: HTMLElement): Element | null => {
    const r = el.getBoundingClientRect();
    const hit = doc.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return hit && el.contains(hit) ? hit : null;
  };

  /**
   * The colour of a [data-cursor] disc. It keeps one colour across its card:
   * the one an ancestor asks for, else cream with a shadow if the card holds
   * a picture (a video card reads the same wherever the pointer enters it),
   * else the one for the card's middle.
   */
  const labelToneFor = (el: HTMLElement, target: Element, again: boolean): Tone => {
    const forced = el.closest<HTMLElement>("[data-cursor-tone]")?.dataset.cursorTone;
    if (forced === "light" || forced === "dark" || forced === "media") return forced;
    for (const m of el.querySelectorAll("img, video, canvas")) if (isMedia(m)) return "media";
    return toneFor(middleOf(el) ?? target, again);
  };

  /** The page's pixel font (set by next/font on the 8.bit.money page), for the pixel label. */
  const readPage = () => {
    const theme = doc.querySelector<HTMLElement>('[data-theme="8bit"]');
    pagePx = !!theme;
    pxFont = theme ? getComputedStyle(theme).getPropertyValue("--font-pixel").trim() : "";
    overlay = doc.querySelector<HTMLElement>(OVERLAY);
  };

  /* ---------- the page transition's sheet ---------- */

  /**
   * Whether the page transition's sheet (transition.css) covers the pointer:
   * null when no transition is on. While it comes down ("cover") or goes up
   * ("reveal") its lower edge is worked out from --pt, the number its
   * animation runs (0 open, 1 covered); the brand sheet's edge bows down in
   * the middle, the 8.bit.money one is flat with a dithered fringe.
   */
  const sheetCovers = (): boolean | null => {
    const phase = html.dataset.pt;
    if (!phase || !overlay) return null;
    if (phase !== "cover" && phase !== "reveal") return true;
    const pt = clamp01(parseFloat(getComputedStyle(overlay).getPropertyValue("--pt")) || 0);
    let edge = pt * vh;
    if (overlay.dataset.ptTone === "px") edge += 8 * Math.min(1, pt * 20);
    else {
      const bow = Math.sin(pt * Math.PI) * 0.16 * vh;
      const u = clamp((px - vw / 2) / (vw / 2), -1, 1);
      edge += bow * (Math.sqrt(1 - u * u) - 1);
    }
    return py < edge;
  };

  /** What the cursor is over: the sheet while it covers the pointer, else the page under it. */
  const hit = (): Element | null => {
    if (!seen || outside) return null;
    const covered = sheetCovers();
    if (covered === null || !overlay) return doc.elementFromPoint(px, py);
    if (covered) return overlay.querySelector(".pt__sheet") ?? overlay;
    // The layer takes the clicks while it covers part of the screen: look through it.
    for (const el of doc.elementsFromPoint(px, py)) if (!overlay.contains(el)) return el;
    return null;
  };

  /* ---------- sizes the CSS can't know ---------- */

  /** Box (and centre) the ring takes around a [data-cursor-snap] control. */
  const measureSnap = (el: HTMLElement, visible: boolean) => {
    if (!parts) return;
    const r = el.getBoundingClientRect();
    const pad = Number(el.dataset.cursorSnap) || (pxSkin ? GRID : 6);
    // Whole, even sizes: the frame's line then sits on the pixel grid.
    const step = pxSkin ? GRID : 2;
    const w = upTo(r.width + pad * 2, step);
    const h = upTo(r.height + pad * 2, step);
    let radius = 0;
    if (!pxSkin) {
      const raw = getComputedStyle(el).borderTopLeftRadius;
      const own = raw.endsWith("%") ? (parseFloat(raw) / 100) * Math.min(r.width, r.height) : parseFloat(raw) || 0;
      radius = Math.min(own + pad, Math.min(w, h) / 2);
    }
    snap = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    // A click's sparks start just outside the frame (they fly at 22.5° off the axes).
    parts.root.style.setProperty("--fx-snap-o", `${(Math.max(w, h) / 2 / Math.cos(Math.PI / 8) + 2).toFixed(1)}px`);
    const old = snapSize;
    if (old.w === w && old.h === h) {
      parts.root.style.setProperty("--fx-snap-r", `${radius.toFixed(1)}px`);
      return;
    }
    snapSize = { w, h };
    const s = parts.root.style;
    s.setProperty("--fx-snap-w", String(w));
    s.setProperty("--fx-snap-h", String(h));
    s.setProperty("--fx-snap-r", `${radius.toFixed(1)}px`);
    if (visible && old.w && !pxSkin) {
      // From one control straight to another of a different size: the frame
      // is redrawn at the new size and scaled from the old one.
      parts.frame.animate([{ scale: `${old.w / w} ${old.h / h}` }, { scale: "1 1" }], {
        duration: MORPH_MS,
        easing: EASE_OUT_EXPO,
      });
    } else {
      // Coming in from another state: the frame is still out of sight. Land
      // its scale for the new size at once, so it grows into the control
      // from the ring's size and not from a stale one.
      for (const a of parts.frame.getAnimations()) if (isScaleTransition(a)) a.finish();
    }
  };

  /** The word on the disc; its width sizes the disc (a layout read, only when the word or the skin changes). */
  const setLabel = (text: string, force: boolean) => {
    const key = `${pxSkin ? "px" : ""}|${text}`;
    if (!parts || (key === labelKey && !force)) return;
    labelKey = key;
    parts.word.textContent = text;
    const w = parts.word.offsetWidth;
    parts.root.style.setProperty("--fx-label-d", String(Math.max(84, Math.ceil(w + 30))));
    // The pixel box: whole 8px steps, so its edges stay on the 4px grid.
    parts.root.style.setProperty("--fx-label-w", String(upTo(w + 28, 8)));
  };

  /* ---------- state ---------- */

  /** Mode, colour and skin for the element under the pointer. */
  const aimCursor = (target: Element | null, again: boolean) => {
    if (!parts) return;
    const sheet = overlay && target && overlay.contains(target) ? overlay : null;
    overFrame = target?.tagName === "IFRAME";
    overField = !!target?.closest(TEXT_FIELDS);
    const wasSnap = mode === "snap" && !hidden;
    let next: Mode = "default";
    let nextSnap: HTMLElement | null = null;
    let nextLabel: HTMLElement | null = null;
    let word = "";
    if (target && !sheet && !overFrame && !overField && !(pressed && dragged)) {
      const snapper = target.closest<HTMLElement>("[data-cursor-snap]");
      const labelled = target.closest<HTMLElement>("[data-cursor]");
      if (snapper && !snapper.matches(DISABLED) && (!labelled || labelled.contains(snapper))) {
        next = "snap";
        nextSnap = snapper;
      } else if (labelled?.dataset.cursor) {
        next = "label";
        nextLabel = labelled;
        word = labelled.dataset.cursor;
      } else {
        const link = target.closest(LINKS);
        if (link && !link.matches(DISABLED)) next = "link";
      }
    }

    // The 8.bit.money page (or anything marked data-cursor-tone="px", or the
    // sheet on its way there) gets the pixel cursor.
    const pxEl = sheet || pagePx ? null : target?.closest<HTMLElement>('[data-cursor-tone="px"]');
    pxSkin = sheet ? sheet.dataset.ptTone === "px" : pagePx || !!pxEl;
    const font = sheet ? "" : pagePx ? pxFont : pxEl ? getComputedStyle(pxEl).getPropertyValue("--font-pixel").trim() : "";
    if (font !== written.font && (font || !pxSkin)) {
      written.font = font;
      if (font) parts.root.style.setProperty("--fx-px-font", font);
      else parts.root.style.removeProperty("--fx-px-font");
    }

    // A snapped ring sits around the control, on the surface beside it. A
    // disc keeps one colour across its card (labelToneFor).
    let tone: Tone;
    if (nextLabel && target) {
      if (nextLabel !== labelEl || again) labelTone = labelToneFor(nextLabel, target, again);
      tone = labelTone;
    } else tone = toneFor(nextSnap ? (nextSnap.parentElement ?? nextSnap) : target, again);
    labelEl = nextLabel;
    const toneAttr = pxSkin ? "px" : tone;
    const pxTone = pxSkin ? (tone === "dark" ? "dark" : "light") : "";
    if (toneAttr !== written.tone) {
      written.tone = toneAttr;
      parts.root.dataset.tone = toneAttr;
    }
    if (pxTone !== written.pxTone) {
      written.pxTone = pxTone;
      if (pxTone) parts.root.dataset.pxTone = pxTone;
      else delete parts.root.dataset.pxTone;
    }

    if (nextSnap && (nextSnap !== snapEl || again)) measureSnap(nextSnap, wasSnap);
    snapEl = nextSnap;
    if (!nextSnap) snap = null;
    // The last word stays on the label while it fades out.
    if (word) setLabel(word, again);
    mode = next;
    sync();
  };

  const retarget = (target: Element | null, again = false) => {
    lastTarget = target;
    if (effectsOn) trackEffects(target);
    aimCursor(target, again);
  };

  /** Writes data-state and shows or hides the cursor. */
  const sync = () => {
    if (!parts) return;
    const out = !seen || outside || overFrame || overField || otherPointer || onScrollbar;
    if (hidden && !out) {
      // Back in play: start from the pointer, not from where it left.
      const t = ringTarget();
      rx = t.x;
      ry = t.y;
      written.ring = "";
      written.dot = "";
      draw(true);
    }
    hidden = out;
    const tokens: string[] = [mode];
    if (pressed) tokens.push("press");
    if (hidden) tokens.push("hidden");
    const state = tokens.join(" ");
    if (state !== written.state) {
      written.state = state;
      parts.root.dataset.state = state;
    }
    // The native cursor is hidden only while this one is drawn where the
    // pointer is: once that isn't known (out of the window, in a frame, the
    // window in the background), the native one comes back, so a pointer
    // that is over the page after all never goes without a cursor.
    setClass(seen && !otherPointer && !outside);
    if (!hidden) schedule();
  };

  /** Where the ring heads: the pointer, or the snapped control (drifting a little toward the pointer). */
  const ringTarget = (): Point => {
    if (mode === "snap" && snap) {
      const pull = pxSkin ? 0 : SNAP_PULL;
      return {
        x: snap.x + clamp((px - snap.x) * pull, -SNAP_DRIFT, SNAP_DRIFT),
        y: snap.y + clamp((py - snap.y) * pull, -SNAP_DRIFT, SNAP_DRIFT),
      };
    }
    return { x: px, y: py };
  };

  /**
   * Puts the dot on the pointer and the ring (with its word) where it has got
   * to. At rest the ring sits on whole pixels, so its line is crisp; the
   * pixel cursor keeps to its grid.
   */
  const draw = (settled: boolean) => {
    if (!parts) return;
    const dx = pxSkin ? onGrid(px) : px;
    const dy = pxSkin ? onGrid(py) : py;
    const dot = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
    if (dot !== written.dot) {
      written.dot = dot;
      parts.dot.style.translate = dot;
    }
    const round = pxSkin ? (mode === "snap" ? Math.round : onGrid) : settled ? Math.round : (v: number) => v;
    const ring = `${round(rx).toFixed(2)}px ${round(ry).toFixed(2)}px`;
    if (ring !== written.ring) {
      written.ring = ring;
      parts.ring.style.translate = ring;
      parts.label.style.translate = ring;
    }
  };

  /** One frame of the ring's glide. True while it is still moving. */
  const glide = (dt: number): boolean => {
    const t = ringTarget();
    const k = 1 - Math.pow(1 - RING_LERP, dt / (1000 / 60));
    rx += (t.x - rx) * k;
    ry += (t.y - ry) * k;
    const moving = Math.abs(t.x - rx) > 0.05 || Math.abs(t.y - ry) > 0.05;
    if (!moving) {
      rx = t.x;
      ry = t.y;
    }
    draw(!moving);
    return moving;
  };

  const burst = (x: number, y: number) => {
    if (!parts || hidden) return;
    // From the pointer; from the middle of the disc or the frame, which the sparks fly out of.
    const ring = !pxSkin && (mode === "label" || mode === "snap");
    const bx = pxSkin ? onGrid(x) : ring ? rx : x;
    const by = pxSkin ? onGrid(y) : ring ? ry : y;
    parts.burst.style.translate = `${bx.toFixed(1)}px ${by.toFixed(1)}px`;
    burstFlip = !burstFlip;
    // Two identical animations, so each click restarts it without a reflow.
    // Cleared once done, so nothing replays it (a part shown again, a new skin).
    const root = parts.root;
    root.dataset.burst = burstFlip ? "a" : "b";
    window.clearTimeout(burstTimer);
    burstTimer = window.setTimeout(() => delete root.dataset.burst, BURST_MS);
  };

  /* ---------- the loop ---------- */

  const tick = (now: number) => {
    frame = 0;
    const dt = lastNow ? Math.min(now - lastNow, 100) : 1000 / 60;
    lastNow = now;
    let again = false;
    let urgent = false;

    if (now < settleUntil) {
      hitTest = true;
      again = true;
      urgent = true;
    }
    // The sheet's edge is passing over the pointer: look every frame.
    const phase = html.dataset.pt;
    if ((phase === "cover" || phase === "reveal") && parts && seen && !outside) {
      hitTest = true;
      again = true;
      urgent = true;
    }
    if (freshAfter) {
      if (now >= freshAfter) {
        freshAfter = 0;
        hitTest = true;
        fresh = true;
      } else again = true;
    }
    if (hitTest && scrolled && !fresh && !urgent && now - lastHitAt < SCROLL_HIT_MS) {
      // Only the scroll asked, and a look is recent: the next one comes soon
      // (and `freshAfter` makes sure of the last).
      again = true;
    } else if (hitTest) {
      hitTest = false;
      lastHitAt = now;
      const el = hit();
      // A frame (the video player) came under the pointer: from here on its
      // document hears the pointer and this one doesn't.
      if (el?.tagName === "IFRAME") onLeave();
      else if (el && (el !== lastTarget || fresh)) retarget(el, fresh);
      // Still over the same snapped control, but it has moved with the page.
      else if (el && scrolled && snapEl) measureSnap(snapEl, true);
      fresh = false;
      scrolled = false;
    }
    if (effectsDirty) {
      effectsDirty = false;
      if (effectsOn) updateEffects();
    }
    if (parts && !hidden && glide(dt)) again = true;

    if (again) schedule();
    else lastNow = 0;
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };

  /* ---------- input ---------- */

  const onMove = (e: PointerEvent) => {
    const mouse = e.pointerType === "mouse";
    if (!mouse && e.pointerType !== "pen") {
      // A finger: the custom cursor steps aside (the native one hides itself).
      if (parts && !otherPointer) {
        otherPointer = true;
        sync();
      }
      return;
    }
    px = e.clientX;
    py = e.clientY;
    effectsDirty = true;
    let target = e.target instanceof Element ? e.target : null;
    if (parts) {
      otherPointer = !mouse;
      outside = false;
      onScrollbar = px >= vw || py >= vh;
      if (mouse && !seen) seen = true;
      if (pressed && !dragged && Math.hypot(px - downX, py - downY) > DRAG) {
        dragged = true;
        lastTarget = null;
      }
      // During a page transition the layer catches the pointer: the next
      // frame works out what shows under it.
      if (html.dataset.pt) {
        hitTest = true;
        target = lastTarget;
      }
    }
    if (target !== lastTarget) retarget(target);
    else sync();
    schedule();
  };

  const onDown = (e: PointerEvent) => {
    if (!parts || e.pointerType !== "mouse") return;
    // A click that brings the window back to the front, with no move first.
    if (outside) onMove(e);
    if (e.button !== 0) return;
    pressed = true;
    dragged = false;
    downX = e.clientX;
    downY = e.clientY;
    sync();
  };

  const onUp = (e: PointerEvent) => {
    if (!parts || e.pointerType !== "mouse" || !pressed) return;
    pressed = false;
    if (!dragged && e.button === 0) burst(e.clientX, e.clientY);
    const wasDrag = dragged;
    dragged = false;
    // A click often changes what is under the pointer (a menu opens, a button disables).
    settleUntil = performance.now() + SETTLE_MS;
    hitTest = true;
    fresh = true;
    if (wasDrag) lastTarget = null;
    sync();
    schedule();
  };

  const onCancel = () => {
    if (!pressed) return;
    pressed = false;
    dragged = false;
    lastTarget = null;
    hitTest = true;
    sync();
  };

  /**
   * Where the pointer is can't be known any more: it left the window or went
   * into a frame (the video player, whose own document shows its own cursor),
   * or the window lost focus. The cursor hides and the native one comes back
   * (sync) until the pointer moves over the page again; nothing looks under
   * the old position meanwhile, which the page may have scrolled away from.
   */
  const onLeave = () => {
    releaseEffects();
    lastTarget = null;
    pressed = false;
    dragged = false;
    if (parts) {
      outside = true;
      sync();
    }
  };
  const onOut = (e: PointerEvent) => {
    const into = e.relatedTarget;
    if (!into || (into instanceof Element && into.tagName === "IFRAME")) onLeave();
  };
  // Back to this page from the back/forward cache: it comes back as it was
  // left, cursor and all, while the pointer is wherever the visitor pressed
  // Back (the browser's own button, most likely). Start over as on a fresh
  // load: hidden until the pointer moves over the page.
  const onShow = (e: PageTransitionEvent) => {
    if (e.persisted) onLeave();
  };

  // The page moves under a still pointer when anything scrolls: look again,
  // and read the surface again once the scroll has settled.
  const onScroll = () => {
    hitTest = true;
    scrolled = true;
    effectsDirty = true;
    freshAfter = performance.now() + 140;
    toneCache = new WeakMap();
    schedule();
  };

  const onResize = () => {
    vw = html.clientWidth;
    vh = html.clientHeight;
    onScroll();
  };

  // The page changes under a still pointer: the page transition (html[data-pt])
  // covers and uncovers it, and keys open and close things (Escape shuts the
  // menu, arrows move a carousel). Look again for a moment.
  const settle = () => {
    hitTest = true;
    fresh = true;
    settleUntil = performance.now() + SETTLE_MS;
    schedule();
  };
  const observer = new MutationObserver(settle);
  const onKey = () => {
    if (parts && seen && !hidden) settle();
  };
  // A web font arrived (the pixel font, say): measure the word again.
  const onFonts = () => {
    labelKey = "";
    if (parts && labelEl?.dataset.cursor) setLabel(labelEl.dataset.cursor, true);
  };

  const bind = () => {
    if (bound) return;
    bound = true;
    doc.addEventListener("pointermove", onMove, { passive: true });
    doc.addEventListener("pointerdown", onDown, { passive: true });
    doc.addEventListener("pointerup", onUp, { passive: true });
    doc.addEventListener("pointercancel", onCancel, { passive: true });
    doc.addEventListener("pointerout", onOut, { passive: true });
    doc.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("blur", onLeave);
    window.addEventListener("pageshow", onShow);
    doc.addEventListener("keyup", onKey, { passive: true });
    doc.fonts?.addEventListener("loadingdone", onFonts);
    observer.observe(html, { attributes: true, attributeFilter: ["data-pt"] });
  };
  const unbind = () => {
    if (!bound) return;
    bound = false;
    doc.removeEventListener("pointermove", onMove);
    doc.removeEventListener("pointerdown", onDown);
    doc.removeEventListener("pointerup", onUp);
    doc.removeEventListener("pointercancel", onCancel);
    doc.removeEventListener("pointerout", onOut);
    doc.removeEventListener("scroll", onScroll, { capture: true });
    window.removeEventListener("resize", onResize);
    window.removeEventListener("blur", onLeave);
    window.removeEventListener("pageshow", onShow);
    doc.removeEventListener("keyup", onKey);
    doc.fonts?.removeEventListener("loadingdone", onFonts);
    observer.disconnect();
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    lastNow = 0;
  };

  /** Turns the effects and the cursor on or off to match the device and the visitor's settings. */
  const evaluate = () => {
    const effects = mqFine.matches && !mqReduced.matches;
    const cursor = effects && !mqForced.matches;
    if (!effects) releaseEffects();
    effectsOn = effects;
    if (cursor && !parts) {
      parts = mount();
      readPage();
    } else if (!cursor && parts) unmount();
    if (effects) bind();
    else unbind();
    lastTarget = null;
  };

  const refresh = () => {
    releaseEffects();
    toneCache = new WeakMap();
    readPage();
    lastTarget = null;
    snapEl = null;
    labelEl = null;
    if (bound) settle();
  };

  const queries = [mqFine, mqReduced, mqForced];
  for (const q of queries) q.addEventListener("change", evaluate);
  evaluate();

  const stop = () => {
    for (const q of queries) q.removeEventListener("change", evaluate);
    unbind();
    releaseEffects();
    unmount();
  };

  return { stop, refresh };
}
