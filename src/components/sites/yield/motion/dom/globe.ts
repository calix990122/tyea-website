/**
 * The dotted globe in the TYEA home hero, drawn on a 2D canvas: land as
 * espresso dots (src/content/globe-land.json, made by
 * scripts/globe-land.mjs), Taiwan as a terracotta dot with a slow pulse and
 * a small label. It turns slowly by itself, the way the Earth turns, and can
 * be turned by dragging (with a little glide after a flick) or with the
 * arrow keys, and brought back to Taiwan with a double click or tap or the
 * Home key.
 *
 * Plain DOM, no framework: tyea/HeroGlobe.tsx starts it from React, and a
 * plain HTML page can call startGlobe(element) the same way. The element is
 * server-rendered empty, with its words in data attributes:
 *
 *   data-globe-label    the globe's accessible name (it is an image)
 *   data-globe-place    the label next to Taiwan's dot
 *   data-globe-pause    accessible name of the button that stops the motion
 *   data-globe-play     the same button once stopped
 *   data-globe-cursor   the word the cursor label shows over it ("Drag")
 *   data-globe-places   optional: places named in TYEA's videos, as JSON
 *                       [{ id, lat, lon, name, label }] (degrees; label is
 *                       the pin button's accessible name). "taiwan" is
 *                       Taiwan's own dot; the others are drawn as ink pins.
 *
 * Each pin gets a real button ([data-globe-pin], in [data-globe-pins] beside
 * the disc) that follows it round; activating one dispatches
 * GLOBE_OPEN_EVENT on the root, with the place and where the globe is on the
 * screen, so the close-up view (motion/dom/journey.ts) starts from this very
 * view. While <html data-journey> is set (that view is open) the globe rests.
 *
 * startGlobe fills it (the turnable disc [data-globe-stage] holding the
 * [data-globe-canvas] and Taiwan's label [data-globe-tag], then the pause
 * button [data-globe-toggle]) and returns a cleanup that removes all of it
 * again, with every listener, observer, timer and frame. Calling it twice on
 * the same element returns the same cleanup.
 *
 * Words over the globe: inside the closest [data-globe-scope], every
 * [data-globe-avoid] element keeps the dots off itself: they shrink away
 * around it, like the halo round a map label, so text laid over the globe
 * stays clear. data-globe-avoid="text" follows the lines of text inside;
 * any other value the element's box. Taiwan's label and the pause button
 * get the same halo. The globe's hairline edge fades out the same way where
 * words sit over it, and its keyboard focus ring stops short of them: the
 * ring is drawn on the canvas for that reason (a CSS outline would run
 * through the words and the buttons; globe.css turns the outline off).
 *
 * Motion rules (docs/research/yield/MOTION.md): it waits for the page
 * transition's sheet to lift before it fades in; it only draws while it is
 * on screen and the tab is visible, at about 30 frames a second while
 * nothing but its own slow turn moves; the turning and the pulse stop with the
 * pause button (WCAG 2.2.2); under reduced motion nothing moves by itself
 * (no turning, glide, pulse or easing, no button), and dragging and the keys
 * still work. Styles: tyea/globe.css.
 */
import landData from "@/content/globe-land.json";
import { PT_REVEAL_EVENT } from "./transition";

const DEG = Math.PI / 180;
/** Taiwan, roughly the middle of the island. */
const HOME_LON = 121.0 * DEG;
const HOME_LAT = 23.7 * DEG;
/** How far the globe tips up or down. */
const PITCH_MAX = 35 * DEG;
/**
 * Turning by itself, radians per second: a full turn in 100 s. Negative: the
 * longitude in the middle falls, so the land moves left to right, the way
 * the Earth turns (west to east) seen with north up.
 */
const SPIN = -3.6 * DEG;
/** Wait after a drag, a key or the pointer leaving before turning again (ms). */
const RESUME_AFTER = 1600;
/** The glide after a flick slows with this time constant (s). */
const GLIDE = 0.42;
/** One arrow key press (radians). */
const KEY_STEP = 15 * DEG;
/** The pulse around Taiwan: one ring every PULSE seconds. */
const PULSE = 2.8;
/** Arrival: it turns the last stretch into place (from the east, as it spins) while it fades in. */
const ARRIVE_FROM = 42 * DEG;
const ARRIVE_TIME = 2.1;
/** Room around the globe for the pulse ring and the shadow, at least (CSS px). */
const MARGIN = 24;
/** Dots are sorted into this many depth steps, one fill each. */
const STEPS = 14;
/** Halo round words and controls over the globe (CSS px): no dots within GAP, full dots past GAP + FEATHER. */
const TEXT_GAP = 10;
const TEXT_FEATHER = 28;
/** Longest the globe waits for the page transition's sheet to lift (ms). */
const SHEET_WAIT = 2500;
/**
 * While nothing but its own slow turn and the pulse moves, about 30 frames a
 * second are drawn (the surface moves half a pixel a frame); dragging, a
 * glide, the keys, easing home and scrolling get every frame.
 */
const IDLE_FRAME = 1000 / 30 - 4;
/** Keyboard focus ring, drawn on the canvas: width and gap outside the globe (CSS px). */
const RING_WIDTH = 2;
const RING_GAP = 6;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

/* TYEA's palette (the globe lives on TYEA's home page): ink, logo orange, surface. */
const ESPRESSO = "10, 10, 10";
const TERRACOTTA = "255, 117, 31";
const CREAM = "#f6f4f1";

const REDUCED = "(prefers-reduced-motion: reduce)";
const SVG = "http://www.w3.org/2000/svg";

const running = new WeakMap<HTMLElement, () => void>();

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
/** An angle brought into (-π, π], for the shortest way round. */
export const wrap = (a: number) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const smoothstep = (t: number) => t * t * (3 - 2 * t);

/** Fired on the globe's root when a pin is activated. */
export const GLOBE_OPEN_EVENT = "tyea:globe-open";
export interface GlobeOpenDetail {
  id: string;
  /** The globe's turn when the pin was activated (radians). */
  lon: number;
  lat: number;
  /** The globe's centre and radius on the screen (CSS px, viewport). */
  cx: number;
  cy: number;
  r: number;
  /** The button that opened it, to give focus back to. */
  from: HTMLElement;
}
export interface GlobePin {
  id: string;
  lat: number;
  lon: number;
  name: string;
  label: string;
}

/** The land dots as x, y, z on a unit sphere (y up; z toward the viewer at longitude 0, x toward 90°E). */
export function landDots(points: number, bits: string): Float32Array {
  const bytes = atob(bits);
  const xyz: number[] = [];
  for (let i = 0; i < points; i++) {
    if (!(bytes.charCodeAt(i >> 3) & (1 << (i & 7)))) continue;
    const y = 1 - (2 * i + 1) / points;
    const r = Math.sqrt(1 - y * y);
    const lon = i * GOLDEN;
    xyz.push(r * Math.sin(lon), y, r * Math.cos(lon));
  }
  return Float32Array.from(xyz);
}

function icon(paused: boolean): SVGSVGElement {
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("viewBox", "0 0 12 12");
  svg.setAttribute("width", "12");
  svg.setAttribute("height", "12");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  const path = document.createElementNS(SVG, "path");
  path.setAttribute("fill", "currentColor");
  // play: a triangle; pause: two bars
  path.setAttribute("d", paused ? "M3.5 1.75v8.5l7-4.25z" : "M2.75 1.75h2.25v8.5H2.75zM7 1.75h2.25v8.5H7z");
  svg.append(path);
  return svg;
}

/** Rectangles of the lines of text inside `el`, in viewport pixels. */
function textLines(el: HTMLElement, range: Range, out: DOMRect[]) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.nodeValue?.trim()) continue;
    range.selectNodeContents(node);
    for (const rect of range.getClientRects()) if (rect.width > 0 && rect.height > 0) out.push(rect);
  }
}

/**
 * Starts the globe in `root` (see the top of this file). Under the page
 * transition's sheet it waits for the sheet to lift. Returns the cleanup.
 */
export function startGlobe(root: HTMLElement): () => void {
  const existing = running.get(root);
  if (existing) return existing;

  let stop: (() => void) | null = null;
  let timer = 0;
  const go = () => {
    window.clearTimeout(timer);
    window.removeEventListener(PT_REVEAL_EVENT, go);
    if (!stop && running.get(root) === cleanup) stop = build(root);
  };

  const cleanup = () => {
    if (running.get(root) !== cleanup) return;
    running.delete(root);
    window.clearTimeout(timer);
    window.removeEventListener(PT_REVEAL_EVENT, go);
    stop?.();
    stop = null;
  };
  running.set(root, cleanup);

  // A page's load-in waits for the page transition (MOTION.md, rule 9).
  const sheet = document.documentElement.dataset.pt;
  if (sheet === "cover" || sheet === "hold" || sheet === "arrive") {
    window.addEventListener(PT_REVEAL_EVENT, go);
    timer = window.setTimeout(go, SHEET_WAIT);
  } else go();

  return cleanup;
}

function build(root: HTMLElement): () => void {
  const canvas = document.createElement("canvas");
  // `desynchronized`: the canvas is handed to the compositor as soon as it is
  // drawn instead of waiting for (and forcing) a main-thread commit of the
  // page in each of its 30 frames a second. Measured on the home page at rest:
  // main-thread busy 18% -> 8% (4x CPU: 73% -> 30%). Browsers that do not
  // support it ignore the hint.
  const ctx = canvas.getContext("2d", { desynchronized: true });
  if (!ctx) return () => {};

  const words = {
    label: root.dataset.globeLabel ?? "",
    place: root.dataset.globePlace ?? "",
    pause: root.dataset.globePause ?? "",
    play: root.dataset.globePlay ?? "",
    cursor: root.dataset.globeCursor ?? "",
  };
  const dots = landDots(landData.points, landData.land);
  const count = dots.length / 3;
  const home = [Math.cos(HOME_LAT) * Math.sin(HOME_LON), Math.sin(HOME_LAT), Math.cos(HOME_LAT) * Math.cos(HOME_LON)];
  const scope = root.closest<HTMLElement>("[data-globe-scope]");
  const avoid = scope ? Array.from(scope.querySelectorAll<HTMLElement>("[data-globe-avoid]")) : [];

  // ---------- markup ----------

  const stage = document.createElement("div");
  stage.dataset.globeStage = "";
  stage.tabIndex = 0;
  stage.setAttribute("role", "img");
  if (words.label) stage.setAttribute("aria-label", words.label);
  if (words.cursor) stage.dataset.cursor = words.cursor;

  canvas.dataset.globeCanvas = "";
  canvas.setAttribute("aria-hidden", "true");

  const place = document.createElement("span");
  place.dataset.globeTag = "";
  place.setAttribute("aria-hidden", "true");
  place.textContent = words.place;

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.dataset.globeToggle = "";

  stage.append(canvas, place);

  // the places in the videos: one button per pin, outside the disc (an image)
  let pinData: GlobePin[] = [];
  try {
    pinData = root.dataset.globePlaces ? (JSON.parse(root.dataset.globePlaces) as GlobePin[]) : [];
  } catch {
    pinData = [];
  }
  const pinsEl = document.createElement("div");
  pinsEl.dataset.globePins = "";
  const pins = pinData.map((p) => {
    const lt = p.lat * DEG;
    const ln = p.lon * DEG;
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.globePin = p.id;
    button.dataset.name = p.name;
    if (p.id === "taiwan") button.dataset.tagged = "";
    button.setAttribute("aria-label", p.label);
    button.hidden = true;
    pinsEl.append(button);
    return {
      ...p,
      v: [Math.cos(lt) * Math.sin(ln), Math.sin(lt), Math.cos(lt) * Math.cos(ln)] as const,
      button,
      shown: false,
      x: NaN,
      y: NaN,
    };
  });
  root.append(stage, pinsEl, toggle);

  // ---------- state ----------

  const media = window.matchMedia(REDUCED);
  let reduced = media.matches;
  let paused = false;
  let onScreen = false;
  let tabVisible = document.visibilityState === "visible";
  // The open menu or the page-transition sheet covers the globe: an
  // IntersectionObserver can't tell, so their attributes are watched instead.
  const menu = document.getElementById("site-menu");
  const isCovered = () =>
    menu?.dataset.state === "open" ||
    document.documentElement.dataset.journey !== undefined ||
    document.documentElement.dataset.intro === "on" ||
    document.documentElement.dataset.intro === "play" ||
    ["cover", "hold", "arrive"].includes(document.documentElement.dataset.pt ?? "");
  let covered = isCovered();

  let lon = HOME_LON;
  let lat = HOME_LAT;
  let size = 0; // the globe's diameter, CSS px
  let pad = MARGIN; // the canvas overhangs the globe by this much on every side
  let dpr = 1;
  let stageLeft = 0; // the stage's left edge in the viewport, for the label
  let sphere: HTMLCanvasElement | null = null;

  let hovered = false;
  let keyFocus = false;
  let resumeAt = 0;
  let auto = 0; // 0..1, eases in and out
  let vLon = 0; // glide, radians per second
  let vLat = 0;
  let target: { lon: number; lat: number } | null = null; // where the arrow keys are heading
  let tween: { from: [number, number]; to: [number, number]; start: number; time: number } | null = null;

  let drag: {
    id: number;
    x: number;
    y: number;
    t: number;
    moved: number;
    downAt: number;
    pin?: (typeof pins)[number];
  } | null = null;
  // A press on a pin turns the globe like one on the disc; the pin opens on
  // pointerup if the pointer hardly moved, and the click that follows is
  // ignored (only a keyboard click, Enter or Space, opens it from there).
  let pinClickUntil = 0;
  let lastTap = { t: 0, x: 0, y: 0 };

  let placeW = 0;
  let placeH = 0;
  let placeShown = false;
  let placeX = NaN;
  let placeY = NaN;

  let frame = 0;
  let wake = 0; // the timer that sleeps until the next idle frame
  let last = 0;
  let liveUntil = 0; // while the page scrolls, every frame is drawn until then
  const born = performance.now();

  // The dots in sight this frame: where, how much of each the halo leaves
  // (0..1) and its depth step; drawn one step at a time, one fill each.
  const projX = new Float32Array(count);
  const projY = new Float32Array(count);
  const projF = new Float32Array(count);
  const projStep = new Uint8Array(count);
  const stepN = new Int32Array(STEPS);

  // Halo zones in canvas pixels: left, top, right, bottom, gap, feather.
  // The pause button and the words over the globe are measured now and then
  // (`zonesAt`); Taiwan's dot and label are added each frame after them.
  const ZONE = 6;
  let zones = new Float32Array(32 * ZONE);
  let measured = 0; // zones that come from the page
  let wordsFrom = 0; // the zones from here on are words (the pause button's comes first)
  let zoneN = 0;
  let zonesAt = -Infinity;
  let zonesScroll = NaN;
  const lineRects: DOMRect[] = [];
  const range = document.createRange();
  // How much of each piece of the edge and the focus ring shows (`outline`).
  let levels = new Float32Array(256);

  // ---------- halo zones ----------

  function addZone(l: number, t: number, r: number, b: number, gap: number, feather: number) {
    if (zoneN * ZONE + ZONE > zones.length) {
      const grown = new Float32Array(zones.length * 2);
      grown.set(zones);
      zones = grown;
    }
    const k = zoneN * ZONE;
    zones[k] = l;
    zones[k + 1] = t;
    zones[k + 2] = r;
    zones[k + 3] = b;
    zones[k + 4] = gap;
    zones[k + 5] = feather;
    zoneN++;
  }

  /** The words and controls over the globe, in canvas pixels. */
  function measureZones(now: number) {
    zonesAt = now;
    zonesScroll = window.scrollY;
    zoneN = 0;
    const box = canvas.getBoundingClientRect();
    const full = size + pad * 2;
    const reach = TEXT_GAP + TEXT_FEATHER;
    const keep = (l: number, t: number, r: number, b: number, gap: number, feather: number) => {
      const x0 = l - box.left;
      const y0 = t - box.top;
      const x1 = r - box.left;
      const y1 = b - box.top;
      if (x1 < -reach || y1 < -reach || x0 > full + reach || y0 > full + reach) return;
      addZone(x0, y0, x1, y1, gap, feather);
    };
    // The round button's box: the dots keep off it, the edge and the focus
    // ring pass it by (its corners are empty).
    if (!toggle.hidden && !held()) {
      const r = toggle.getBoundingClientRect();
      if (r.width) keep(r.left, r.top, r.right, r.bottom, 5, 14);
    }
    wordsFrom = zoneN;
    for (const el of avoid) {
      if (el.dataset.globeAvoid !== "text") {
        const r = el.getBoundingClientRect();
        if (r.width && r.height) keep(r.left, r.top, r.right, r.bottom, TEXT_GAP, TEXT_FEATHER);
        continue;
      }
      // One zone per line: the pieces of a line (繁中 text comes in many) are joined.
      lineRects.length = 0;
      textLines(el, range, lineRects);
      lineRects.sort((a, b) => a.top - b.top || a.left - b.left);
      let cur: { l: number; t: number; r: number; b: number } | null = null;
      for (const r of lineRects) {
        if (cur && Math.abs(r.top - cur.t) < 6 && Math.abs(r.bottom - cur.b) < 6 && r.left <= cur.r + 12) {
          cur.r = Math.max(cur.r, r.right);
          cur.t = Math.min(cur.t, r.top);
          cur.b = Math.max(cur.b, r.bottom);
          continue;
        }
        if (cur) keep(cur.l, cur.t, cur.r, cur.b, TEXT_GAP, TEXT_FEATHER);
        cur = { l: r.left, t: r.top, r: r.right, b: r.bottom };
      }
      if (cur) keep(cur.l, cur.t, cur.r, cur.b, TEXT_GAP, TEXT_FEATHER);
    }
    measured = zoneN;
  }

  /** How much of a dot shows at (x, y), 0..1, given the zones from `from` on. */
  function halo(x: number, y: number, from = 0): number {
    let f = 1;
    for (let k = from * ZONE; k < zoneN * ZONE; k += ZONE) {
      const dx = Math.max(zones[k] - x, 0, x - zones[k + 2]);
      const dy = Math.max(zones[k + 1] - y, 0, y - zones[k + 3]);
      const d = Math.sqrt(dx * dx + dy * dy) - zones[k + 4];
      if (d <= 0) return 0;
      const feather = zones[k + 5];
      if (d < feather) f = Math.min(f, smoothstep(d / feather));
    }
    return f;
  }

  /** How far (x, y) is from the nearest measured zone's gap (canvas px; Infinity with none). */
  function clearance(x: number, y: number): number {
    let min = Infinity;
    for (let k = 0; k < measured * ZONE; k += ZONE) {
      const dx = Math.max(zones[k] - x, 0, x - zones[k + 2]);
      const dy = Math.max(zones[k + 1] - y, 0, y - zones[k + 3]);
      min = Math.min(min, Math.sqrt(dx * dx + dy * dy) - zones[k + 4]);
    }
    return min;
  }

  /** Does the box overlap a measured zone (its gap included, plus `room`)? */
  function blocked(l: number, t: number, r: number, b: number, room: number): boolean {
    for (let k = 0; k < measured * ZONE; k += ZONE) {
      const g = zones[k + 4] * 0.5 + room;
      if (r > zones[k] - g && l < zones[k + 2] + g && b > zones[k + 1] - g && t < zones[k + 3] + g) return true;
    }
    return false;
  }

  // ---------- drawing ----------

  /**
   * The sphere itself (shadow, paper shading): drawn once per size. Its
   * hairline edge is drawn with each frame (`outline`), as it fades under words.
   */
  function paintSphere() {
    const px = Math.round((size + pad * 2) * dpr);
    sphere = sphere ?? document.createElement("canvas");
    sphere.width = px;
    sphere.height = px;
    const g = sphere.getContext("2d");
    if (!g) return;
    const r = size / 2;
    const c = pad + r;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, px, px);

    // a soft shadow, as if the globe sat a little above the page
    g.save();
    g.shadowColor = `rgba(${ESPRESSO}, 0.13)`;
    g.shadowBlur = Math.max(12, r * 0.16);
    g.shadowOffsetY = r * 0.05;
    g.beginPath();
    g.arc(c, c, Math.max(0, r - 0.5), 0, Math.PI * 2);
    g.fillStyle = CREAM;
    g.fill();
    g.restore();

    // white paper lit from the top left, turning light grey at the edge
    const shade = g.createRadialGradient(c - r * 0.4, c - r * 0.46, r * 0.02, c - r * 0.1, c - r * 0.12, r * 1.2);
    shade.addColorStop(0, "#ffffff");
    shade.addColorStop(0.5, "#faf9f7");
    shade.addColorStop(0.84, "#ebe9e4");
    shade.addColorStop(1, "#dedcd6");
    g.beginPath();
    g.arc(c, c, r, 0, Math.PI * 2);
    g.fillStyle = shade;
    g.fill();
  }

  /**
   * A circle round the globe's centre, stroked in arcs that part around the
   * words over the globe: the hairline edge fades out with the dots' halo
   * (`soft`); the focus ring stops short of the words, with clean ends.
   * x0, y0, x1, y1: how far the halo zones reach, in canvas pixels.
   */
  function outline(
    rad: number,
    width: number,
    color: string,
    soft: boolean,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
  ) {
    if (!ctx || rad <= 0) return;
    const c = pad + size / 2;
    const n = Math.max(96, Math.ceil(rad * 1.5)); // pieces of about 4 px
    if (levels.length < n) levels = new Float32Array(n);
    const arc = (Math.PI * 2) / n;
    let start = -1; // a piece where the strength changes
    for (let i = 0; i < n; i++) {
      const x = c + rad * Math.cos((i + 0.5) * arc);
      const y = c + rad * Math.sin((i + 0.5) * arc);
      const f = x > x0 && x < x1 && y > y0 && y < y1 ? halo(x, y, wordsFrom) : 1;
      levels[i] = soft ? Math.round(f * 16) / 16 : f < 0.5 ? 0 : 1;
      if (start < 0 && i && levels[i] !== levels[i - 1]) start = i;
    }
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    if (start < 0) {
      // all of it at one strength: one stroke, no seams
      if (levels[0] > 0) {
        ctx.globalAlpha = levels[0];
        ctx.beginPath();
        ctx.arc(c, c, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else {
      // one stroke per run of pieces at the same strength, once round from `start`
      let from = start;
      for (let j = 1; j <= n; j++) {
        const level = levels[from % n];
        if (j < n && levels[(start + j) % n] === level) continue;
        if (level > 0) {
          ctx.globalAlpha = level;
          ctx.beginPath();
          ctx.arc(c, c, rad, from * arc, (start + j) * arc);
          ctx.stroke();
        }
        from = start + j;
      }
    }
    ctx.globalAlpha = 1;
  }

  function draw(now: number) {
    if (!ctx || !size) return;
    const r = size / 2;
    const c = pad + r;
    const full = (size + pad * 2) * dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, full, full);
    if (sphere) ctx.drawImage(sphere, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // The words over the globe move with the page's load-in, its scroll
    // effects and the buttons' magnetic pull: look again now and then.
    if (window.scrollY !== zonesScroll || now - zonesAt > 250 || held()) measureZones(now);
    zoneN = measured;

    const cl = Math.cos(lon);
    const sl = Math.sin(lon);
    const cp = Math.cos(lat);
    const sp = Math.sin(lat);

    // Taiwan first: its dot and label keep the land dots off themselves.
    const hx0 = home[0] * cl - home[2] * sl;
    const hz1 = home[0] * sl + home[2] * cl;
    const hz = home[1] * sp + hz1 * cp;
    const hy = home[1] * cp - hz1 * sp;
    const tx = c + r * hx0;
    const ty = c - r * hy;
    const dotR = clamp(r * 0.016, 3.25, 5);
    // Words over Taiwan hide it: it fades out over the last few pixels before
    // their halo (not the land dots' wide feather, so the accent stays whole
    // right up to them), and its pulse never spreads into them.
    const room = clearance(tx, ty) - dotR;
    const under = smoothstep(clamp(room / 8, 0, 1));
    const seen = clamp((hz - 0.02) / 0.22, 0, 1) * under;
    if (seen > 0.02) addZone(tx, ty, tx, ty, (dotR + 2.5) * seen, 7 * seen);
    placeLabel(tx, ty, hz > 0.18 && under > 0.98, dotR);

    // the other places in the videos: ink pins, which keep the dots off themselves too
    const pinR = clamp(r * 0.013, 2.75, 4.25);
    const pinDraw: [number, number, number][] = [];
    for (const p of pins) {
      const px0 = p.v[0] * cl - p.v[2] * sl;
      const pz1 = p.v[0] * sl + p.v[2] * cl;
      const pz = p.v[1] * sp + pz1 * cp;
      const py = p.v[1] * cp - pz1 * sp;
      const x = p.id === "taiwan" ? tx : c + r * px0;
      const y = p.id === "taiwan" ? ty : c - r * py;
      const pRoom = clearance(x, y) - pinR;
      const vis = clamp((pz - 0.05) / 0.2, 0, 1) * smoothstep(clamp(pRoom / 8, 0, 1));
      if (p.id !== "taiwan" && vis > 0.02) {
        addZone(x, y, x, y, (pinR + 3) * vis, 7 * vis);
        pinDraw.push([x, y, vis]);
      }
      placePin(p, x, y, vis > 0.6 && (p.id !== "taiwan" || seen > 0.6));
    }

    // project: turn by longitude about the axis, then tip by latitude
    const base = clamp(r * 0.0068, 1.05, 2.4);
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (let k = 0; k < zoneN * ZONE; k += ZONE) {
      const reach = zones[k + 4] + zones[k + 5];
      x0 = Math.min(x0, zones[k] - reach);
      y0 = Math.min(y0, zones[k + 1] - reach);
      x1 = Math.max(x1, zones[k + 2] + reach);
      y1 = Math.max(y1, zones[k + 3] + reach);
    }
    // the hairline edge, under the dots
    outline(r - 0.5, 1, `rgba(${ESPRESSO}, 0.18)`, true, x0, y0, x1, y1);
    stepN.fill(0);
    let projN = 0;
    for (let i = 0; i < count; i++) {
      const px = dots[i * 3];
      const py = dots[i * 3 + 1];
      const pz = dots[i * 3 + 2];
      const xr = px * cl - pz * sl;
      const zr = px * sl + pz * cl;
      const z = py * sp + zr * cp;
      if (z <= 0.02) continue; // the far side stays hidden
      const y = c - r * (py * cp - zr * sp);
      const x = c + r * xr;
      let f = 1;
      if (x > x0 && x < x1 && y > y0 && y < y1) {
        f = halo(x, y);
        if (f < 0.06) continue;
      }
      const b = Math.min(STEPS - 1, (z * STEPS) | 0);
      projX[projN] = x;
      projY[projN] = y;
      projF[projN] = f;
      projStep[projN] = b;
      projN++;
      stepN[b]++;
    }

    // nearer dots are larger and darker; toward the edge they fade
    for (let b = 0; b < STEPS; b++) {
      if (!stepN[b]) continue;
      const z = (b + 0.5) / STEPS;
      const rad = base * (0.52 + 0.48 * z);
      ctx.beginPath();
      for (let k = 0; k < projN; k++) {
        if (projStep[k] !== b) continue;
        const x = projX[k];
        const y = projY[k];
        const d = rad * projF[k];
        ctx.moveTo(x + d, y);
        ctx.arc(x, y, d, 0, Math.PI * 2);
      }
      ctx.fillStyle = `rgba(${ESPRESSO}, ${(0.14 + 0.72 * z ** 0.95).toFixed(3)})`;
      ctx.fill();
    }

    // Taiwan
    if (seen > 0.02) {
      ctx.globalAlpha = seen;
      // the ring's reach past the dot: shorter near words, none when cramped
      const spread = Math.min(Math.max(16, r * 0.1), room - 3);
      if (reduced || paused) {
        if (room >= 6) {
          ctx.beginPath();
          ctx.arc(tx, ty, dotR + 5, 0, Math.PI * 2);
          ctx.lineWidth = 1;
          ctx.strokeStyle = `rgba(${TERRACOTTA}, 0.45)`;
          ctx.stroke();
        }
      } else if (spread >= 4) {
        const p = (((now - born) / 1000) % PULSE) / PULSE;
        ctx.beginPath();
        ctx.arc(tx, ty, dotR + 2 + easeOut(p) * spread, 0, Math.PI * 2);
        ctx.lineWidth = 1.25;
        ctx.strokeStyle = `rgba(${TERRACOTTA}, ${(0.62 * (1 - p) ** 1.6).toFixed(3)})`;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(tx, ty, dotR, 0, Math.PI * 2);
      ctx.fillStyle = `rgb(${TERRACOTTA})`;
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // the pins: an ink dot in a white ring
    for (const [x, y, vis] of pinDraw) {
      ctx.globalAlpha = vis;
      ctx.beginPath();
      ctx.arc(x, y, pinR + 1.75, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, pinR, 0, Math.PI * 2);
      ctx.fillStyle = `rgb(${ESPRESSO})`;
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // the keyboard focus ring (globe.css turns the outline off)
    if (stage.matches(":focus-visible")) {
      outline(r + RING_GAP + RING_WIDTH / 2, RING_WIDTH, `rgb(${ESPRESSO})`, false, x0, y0, x1, y1);
    }
  }

  /** A pin's button, centred on its dot (x, y in canvas pixels), or hidden while the dot is out of sight. */
  function placePin(p: (typeof pins)[number], x: number, y: number, show: boolean) {
    if (show !== p.shown) {
      p.shown = show;
      // a focused button stays in the tab order until focus leaves it
      if (show || document.activeElement !== p.button) p.button.hidden = !show;
    }
    if (!show) return;
    const sx = Math.round(x - pad);
    const sy = Math.round(y - pad);
    if (sx === p.x && sy === p.y) return;
    p.x = sx;
    p.y = sy;
    p.button.style.transform = `translate3d(${sx}px, ${sy}px, 0)`;
  }

  /** A pin was activated: the close-up view takes it from here. */
  function openPin(p: (typeof pins)[number]) {
    const box = stage.getBoundingClientRect();
    const detail: GlobeOpenDetail = {
      id: p.id,
      lon,
      lat,
      cx: box.left + box.width / 2,
      cy: box.top + box.height / 2,
      r: size / 2,
      from: p.button,
    };
    vLon = 0;
    vLat = 0;
    root.dispatchEvent(new CustomEvent(GLOBE_OPEN_EVENT, { detail, bubbles: true }));
  }

  /** The HTML label next to Taiwan's dot (x, y in canvas pixels); its box joins the halo zones. */
  function placeLabel(x: number, y: number, show: boolean, dotR: number) {
    let lx = 0;
    let ly = 0;
    if (show) {
      if (!placeW) {
        placeW = place.offsetWidth;
        placeH = place.offsetHeight;
      }
      const gap = dotR + 10;
      ly = y - placeH / 2;
      // To the right of the dot, unless that runs off the screen (the globe
      // reaches past its right edge) or into the words; never cut off.
      const start = 8 - (stageLeft - pad);
      const end = document.documentElement.clientWidth - 8 - (stageLeft - pad);
      const fits = (l: number) => l >= start && l + placeW <= end && !blocked(l, ly, l + placeW, ly + placeH, 4);
      const right = x + gap;
      const left = x - gap - placeW;
      if (fits(right)) lx = right;
      else if (fits(left)) lx = left;
      else show = false;
    }
    if (show !== placeShown) {
      placeShown = show;
      place.toggleAttribute("data-shown", show);
    }
    if (!show) return;
    addZone(lx, ly, lx + placeW, ly + placeH, 4, 12);
    const sx = Math.round(lx - pad);
    const sy = Math.round(ly - pad);
    if (sx === placeX && sy === placeY) return;
    placeX = sx;
    placeY = sy;
    place.style.transform = `translate3d(${sx}px, ${sy}px, 0)`;
  }

  // ---------- motion ----------

  // html[data-globe-hold]: a pin was pressed and the globe glides to the
  // middle of the screen while the words slide away (tyea/GlobeJourney.tsx).
  // It stands still, and every frame is drawn so the halo follows the words.
  const held = () => document.documentElement.dataset.globeHold !== undefined;

  const wantsAuto = (now: number) =>
    !held() && !reduced && !paused && !hovered && !keyFocus && !drag && !tween && !target && now >= resumeAt;

  function step(now: number) {
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0);
    last = now;

    if (tween) {
      const t = clamp((now - tween.start) / (tween.time * 1000), 0, 1);
      const e = easeInOut(t);
      lon = tween.from[0] + (tween.to[0] - tween.from[0]) * e;
      lat = tween.from[1] + (tween.to[1] - tween.from[1]) * e;
      if (t >= 1) {
        tween = null;
        resumeAt = now + RESUME_AFTER;
      }
    } else if (target) {
      const k = 1 - Math.exp(-dt / 0.11);
      lon += (target.lon - lon) * k;
      lat += (target.lat - lat) * k;
      if (Math.abs(target.lon - lon) < 0.0005 && Math.abs(target.lat - lat) < 0.0005) {
        lon = target.lon;
        lat = target.lat;
        target = null;
        resumeAt = now + RESUME_AFTER;
      }
    } else if (!drag && (vLon || vLat)) {
      lon += vLon * dt;
      lat = clamp(lat + vLat * dt, -PITCH_MAX, PITCH_MAX);
      const f = Math.exp(-dt / GLIDE);
      vLon *= f;
      vLat *= f;
      if (Math.abs(vLon) < 0.01 && Math.abs(vLat) < 0.01) {
        vLon = 0;
        vLat = 0;
        resumeAt = Math.max(resumeAt, now + RESUME_AFTER / 2);
      }
    }

    auto = held() ? 0 : auto + ((wantsAuto(now) ? 1 : 0) - auto) * (1 - Math.exp(-dt / 0.7));
    if (auto < 0.001) auto = 0;
    if (auto) {
      lon += SPIN * auto * dt;
      // while it turns by itself, it slowly tips back to Taiwan's latitude
      lat += (HOME_LAT - lat) * (1 - Math.exp(-dt / 5)) * auto;
    }
    // keep the angle small, carrying a key's target along
    const turns = wrap(lon) - lon;
    if (turns) {
      lon += turns;
      if (target) target.lon += turns;
    }
  }

  /**
   * Another frame is needed while something moves: a tween, a key's turn, a
   * glide, the turning easing in or out, or (unless stopped) the pulse and
   * the turning that comes back after a pause.
   */
  const busy = () => !!tween || !!target || !!vLon || !!vLat || auto > 0 || held() || (!reduced && !paused);

  /** Nothing moves but its own slow turn and the pulse: about 30 frames a second are enough. */
  const idle = (now: number) => !drag && !tween && !target && !vLon && !vLat && now >= liveUntil && !held();

  function tick(now: number) {
    frame = 0;
    if (last && now - last < IDLE_FRAME && idle(now)) {
      schedule();
      return;
    }
    // another pixel density (see `watchDensity`), in case it went unreported
    if (Math.min(window.devicePixelRatio || 1, 2) !== dpr) measure();
    step(now);
    draw(now);
    if (busy()) schedule();
  }

  function schedule() {
    if (frame || wake || !onScreen || !tabVisible || !size || covered) return;
    // Idle: sleep until the next 30 fps frame is due. Asking for every frame
    // and skipping every other one still wakes the browser's whole frame
    // pipeline (style, layout, layers, commit) 60 times a second.
    if (last && idle(performance.now())) {
      const wait = IDLE_FRAME - (performance.now() - last);
      if (wait > 4) {
        wake = window.setTimeout(() => {
          wake = 0;
          schedule();
        }, wait - 2);
        return;
      }
    }
    frame = requestAnimationFrame(tick);
  }

  /** Draw once now (a key, a drag, a resize), and keep going if something moves. */
  function nudge() {
    if (frame) return;
    window.clearTimeout(wake);
    wake = 0;
    last = 0;
    schedule();
  }

  function goHome() {
    vLon = 0;
    vLat = 0;
    target = null;
    const to: [number, number] = [lon + wrap(HOME_LON - lon), HOME_LAT];
    if (reduced) {
      lon = to[0];
      lat = to[1];
      tween = null;
      resumeAt = performance.now() + RESUME_AFTER;
    } else {
      const far = Math.hypot(to[0] - lon, to[1] - lat);
      tween = { from: [lon, lat], to, start: performance.now(), time: clamp(0.7 + far * 0.45, 0.7, 1.6) };
    }
    nudge();
  }

  function turnBy(dLon: number, dLat: number) {
    vLon = 0;
    vLat = 0;
    tween = null;
    const from = target ?? { lon, lat };
    const next = { lon: from.lon + dLon, lat: clamp(from.lat + dLat, -PITCH_MAX, PITCH_MAX) };
    if (reduced) {
      lon = next.lon;
      lat = next.lat;
      target = null;
      resumeAt = performance.now() + RESUME_AFTER;
    } else {
      target = next;
    }
    nudge();
  }

  // ---------- input ----------

  function onDown(e: PointerEvent, pin?: (typeof pins)[number]) {
    if (held() || drag || (e.pointerType === "mouse" && e.button !== 0)) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, moved: 0, downAt: e.timeStamp, pin };
    vLon = 0;
    vLat = 0;
    tween = null;
    target = null;
    try {
      stage.setPointerCapture(e.pointerId);
    } catch {
      // the pointer is already gone
    }
    stage.toggleAttribute("data-dragging", true);
    nudge();
  }

  function onMove(e: PointerEvent) {
    if (!drag || e.pointerId !== drag.id || !size) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    const dt = Math.max(1, e.timeStamp - drag.t) / 1000;
    drag.x = e.clientX;
    drag.y = e.clientY;
    drag.t = e.timeStamp;
    drag.moved += Math.abs(dx) + Math.abs(dy);
    // the surface follows the pointer
    const r = size / 2;
    const dLon = -dx / r;
    const dLat = dy / r;
    lon += dLon;
    lat = clamp(lat + dLat, -PITCH_MAX, PITCH_MAX);
    // the speed of the last few moves, for the glide
    const k = 1 - Math.exp(-dt / 0.06);
    vLon += (dLon / dt - vLon) * k;
    vLat += (dLat / dt - vLat) * k;
    nudge();
  }

  function onUp(e: PointerEvent) {
    if (!drag || e.pointerId !== drag.id) return;
    const { moved, downAt, t, pin } = drag;
    endDrag();
    const now = performance.now();
    if (pin) {
      pinClickUntil = now + 600;
      if (moved < 8) {
        vLon = 0;
        vLat = 0;
        openPin(pin);
        return;
      }
    } else if (moved < 8 && e.timeStamp - downAt < 350) {
      vLon = 0;
      vLat = 0;
      // a second tap or click close to the first: back to Taiwan
      if (e.timeStamp - lastTap.t < 420 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 30) {
        lastTap = { t: 0, x: 0, y: 0 };
        goHome();
        return;
      }
      lastTap = { t: e.timeStamp, x: e.clientX, y: e.clientY };
    }
    // no glide if the pointer stood still before letting go, or under reduced motion
    if (reduced || e.timeStamp - t > 90) {
      vLon = 0;
      vLat = 0;
    } else {
      const max = 6; // radians per second
      vLon = clamp(vLon, -max, max);
      vLat = clamp(vLat, -max, max);
    }
    resumeAt = now + RESUME_AFTER;
    nudge();
  }

  function endDrag() {
    drag = null;
    stage.removeAttribute("data-dragging");
  }

  function onCancel(e: PointerEvent) {
    if (!drag || e.pointerId !== drag.id) return;
    endDrag();
    vLon = 0;
    vLat = 0;
    resumeAt = performance.now() + RESUME_AFTER;
    nudge();
  }

  function onEnter(e: PointerEvent) {
    if (e.pointerType === "touch") return;
    hovered = true;
  }

  function onLeave(e: PointerEvent) {
    if (e.pointerType === "touch") return;
    hovered = false;
    resumeAt = Math.max(resumeAt, performance.now() + RESUME_AFTER * 0.6);
    nudge();
  }

  function onKey(e: KeyboardEvent) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    switch (e.key) {
      case "ArrowLeft":
        turnBy(KEY_STEP, 0);
        break;
      case "ArrowRight":
        turnBy(-KEY_STEP, 0);
        break;
      case "ArrowUp":
        turnBy(0, -KEY_STEP);
        break;
      case "ArrowDown":
        turnBy(0, KEY_STEP);
        break;
      case "Home":
        goHome();
        break;
      default:
        return;
    }
    e.preventDefault();
    // Turned with the keys: it holds still until focus leaves, as after a Tab.
    keyFocus = true;
  }

  function onFocus() {
    // Keyboard focus holds the globe still (a click's focus does not) and
    // shows the focus ring, which is drawn with the globe.
    keyFocus = stage.matches(":focus-visible");
    nudge();
  }

  function onBlur() {
    if (keyFocus) {
      keyFocus = false;
      resumeAt = Math.max(resumeAt, performance.now() + RESUME_AFTER * 0.6);
    }
    nudge(); // takes the focus ring away
  }

  function setPaused(next: boolean) {
    paused = next;
    toggle.replaceChildren(icon(paused));
    const name = paused ? words.play : words.pause;
    if (name) toggle.setAttribute("aria-label", name);
    toggle.dataset.state = paused ? "paused" : "playing";
    if (!paused) resumeAt = performance.now() + 400;
    nudge();
  }

  function setReduced(next: boolean) {
    reduced = next;
    toggle.hidden = reduced;
    zonesAt = -Infinity;
    if (reduced) {
      vLon = 0;
      vLat = 0;
      auto = 0;
      if (tween) {
        [lon, lat] = tween.to;
        tween = null;
      }
      if (target) {
        lon = target.lon;
        lat = target.lat;
        target = null;
      }
    }
    nudge();
  }

  // ---------- size, visibility ----------

  function measure() {
    const box = stage.getBoundingClientRect();
    stageLeft = box.left;
    zonesAt = -Infinity;
    const next = Math.floor(Math.min(stage.clientWidth, stage.clientHeight));
    const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
    if (next === size && nextDpr === dpr) return;
    size = next;
    dpr = nextDpr;
    // No box: hidden, or the page is taking the hero away before the cleanup
    // runs. Nothing is drawn or scheduled until it has a size again.
    if (!size) return;
    // room for the shadow (about 0.2 of the radius) and the pulse ring
    pad = Math.ceil(Math.max(MARGIN, size * 0.1));
    const full = size + pad * 2;
    canvas.width = Math.round(full * dpr);
    canvas.height = Math.round(full * dpr);
    canvas.style.width = `${full}px`;
    canvas.style.height = `${full}px`;
    canvas.style.left = `${-pad}px`;
    canvas.style.top = `${-pad}px`;
    placeW = 0;
    placeX = NaN;
    paintSphere();
    draw(performance.now());
  }

  const resize = new ResizeObserver(() => {
    measure();
    nudge();
  });
  resize.observe(stage);

  const inView = new IntersectionObserver(
    (entries) => {
      onScreen = entries[entries.length - 1].isIntersecting;
      if (onScreen) nudge();
    },
    { rootMargin: "64px 0px" },
  );
  inView.observe(root);

  const onVisibility = () => {
    tabVisible = document.visibilityState === "visible";
    if (tabVisible) nudge();
  };
  const cover = new MutationObserver(() => {
    const was = covered;
    covered = isCovered();
    if (was && !covered) nudge();
  });
  cover.observe(document.documentElement, { attributes: true, attributeFilter: ["data-pt", "data-journey", "data-globe-hold", "data-intro"] });
  if (menu) cover.observe(menu, { attributes: true, attributeFilter: ["data-state"] });
  const onResize = () => {
    measure();
    nudge();
  };
  // The hero's scroll effects move the words over the globe, and the halo
  // follows them: while the page scrolls every frame is drawn, and a stopped
  // globe draws again.
  const onScroll = () => {
    if (reduced) return;
    liveUntil = performance.now() + 200;
    if (!frame) nudge();
  };
  // A move to a screen with another pixel density: the canvas is sized again
  // so that it stays sharp (a browser zoom also fires `resize`). Browsers
  // report it through this media query; each frame drawn checks too.
  let density: MediaQueryList | null = null;
  const onDensity = () => {
    watchDensity();
    measure();
    nudge();
  };
  function watchDensity() {
    density?.removeEventListener("change", onDensity);
    density = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
    density.addEventListener("change", onDensity);
  }
  const onMedia = (e: MediaQueryListEvent) => setReduced(e.matches);
  const onToggle = () => setPaused(!paused);
  const onFontsDone = () => {
    placeW = 0;
    placeX = NaN;
    zonesAt = -Infinity;
    nudge();
  };

  stage.addEventListener("pointerdown", onDown);
  stage.addEventListener("pointermove", onMove);
  stage.addEventListener("pointerup", onUp);
  stage.addEventListener("pointercancel", onCancel);
  stage.addEventListener("lostpointercapture", onCancel);
  stage.addEventListener("pointerenter", onEnter);
  stage.addEventListener("pointerleave", onLeave);
  stage.addEventListener("keydown", onKey);
  stage.addEventListener("focus", onFocus);
  stage.addEventListener("blur", onBlur);
  toggle.addEventListener("click", onToggle);
  const onPinDown = (e: PointerEvent) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>("[data-globe-pin]");
    const p = pins.find((q) => q.button === b);
    if (p) onDown(e, p);
  };
  const onPin = (e: MouseEvent) => {
    if (performance.now() < pinClickUntil) return;
    const id = (e.target as HTMLElement).closest<HTMLElement>("[data-globe-pin]")?.dataset.globePin;
    const p = pins.find((q) => q.id === id);
    if (p) openPin(p);
  };
  const onPinBlur = (e: FocusEvent) => {
    const b = e.target as HTMLButtonElement;
    const p = pins.find((q) => q.button === b);
    if (p && !p.shown) b.hidden = true;
  };
  pinsEl.addEventListener("pointerdown", onPinDown);
  pinsEl.addEventListener("click", onPin);
  pinsEl.addEventListener("focusout", onPinBlur);
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("resize", onResize);
  window.addEventListener("scroll", onScroll, { passive: true });
  media.addEventListener("change", onMedia);
  document.fonts?.addEventListener?.("loadingdone", onFontsDone);
  watchDensity();

  setPaused(false);
  setReduced(reduced);

  // Arrival: it fades in (globe.css) while turning the last stretch to Taiwan.
  measure();
  if (!reduced) {
    lon = HOME_LON + ARRIVE_FROM;
    lat = HOME_LAT - ARRIVE_FROM * 0.25;
    tween = { from: [lon, lat], to: [HOME_LON, HOME_LAT], start: performance.now(), time: ARRIVE_TIME };
    draw(performance.now());
  }
  root.toggleAttribute("data-globe-ready", true);
  nudge();

  return () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    window.clearTimeout(wake);
    wake = 0;
    resize.disconnect();
    inView.disconnect();
    cover.disconnect();
    stage.removeEventListener("pointerdown", onDown);
    stage.removeEventListener("pointermove", onMove);
    stage.removeEventListener("pointerup", onUp);
    stage.removeEventListener("pointercancel", onCancel);
    stage.removeEventListener("lostpointercapture", onCancel);
    stage.removeEventListener("pointerenter", onEnter);
    stage.removeEventListener("pointerleave", onLeave);
    stage.removeEventListener("keydown", onKey);
    stage.removeEventListener("focus", onFocus);
    stage.removeEventListener("blur", onBlur);
    toggle.removeEventListener("click", onToggle);
    pinsEl.removeEventListener("pointerdown", onPinDown);
    pinsEl.removeEventListener("click", onPin);
    pinsEl.removeEventListener("focusout", onPinBlur);
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("resize", onResize);
    window.removeEventListener("scroll", onScroll);
    media.removeEventListener("change", onMedia);
    document.fonts?.removeEventListener?.("loadingdone", onFontsDone);
    density?.removeEventListener("change", onDensity);
    density = null;
    stage.remove();
    pinsEl.remove();
    toggle.remove();
    root.removeAttribute("data-globe-ready");
  };
}
