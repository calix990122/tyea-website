/**
 * The opening of the TYEA home page (tyea/OpeningIntro.tsx), like an app
 * starting: every full load of the home page (English or 繁中) and every
 * time someone comes back to it from another page of the site.
 *
 * An off-white screen with the "e" of the logo, its three bars empty. Three
 * drops of orange fly in from the edges of the screen and spin round the e
 * like a loading ring, droplets streaming behind them. One by one they
 * peel off into the e's slots and set into a book, a pencil and a smaller
 * book; then those fade, slowly, into the e's three orange bars. The rest of
 * the word grows out from behind the e, "ty" to the left and "a" to the
 * right, and the whole TYEA glides into its place in the hero while the
 * screen clears. A click, a key, the wheel or a touch skips to that last
 * glide.
 *
 * The liquid look is a "goo" filter (blur, then a hard alpha threshold):
 * drops close together melt into one. A drop's outline flows into its
 * object's point by point (120 points round each).
 *
 * The e is cut out of the wordmark by two circles measured from the
 * artwork: the e's own (it overlaps the "a" where the two letters join, and
 * that overlap below the middle bar is the a's), so no piece of another
 * letter comes with it. "ty" and "a" are the same artwork clipped to what
 * lies outside the e.
 *
 * On a full load the boot script (openingBootScript, in <body> before
 * anything is painted) sets <html data-intro="on">: the empty screen shows
 * at once (CSS) and the page's own load-in animations and the scroll wait.
 * This controller moves it through "play" (running) and "land" (the logo on
 * its way down: the page's animations start), and removes it. If this never
 * runs, the boot script takes the screen away after a few seconds. On the
 * way back from another page (no full load) OpeningIntro sets "on" itself
 * and the screen fades in over the page transition's sheet. Never under
 * reduced motion or forced colours, never without JavaScript: the logo is
 * simply there.
 *
 * Framework-free like the other motion/dom controllers, so the plain-HTML
 * preview can use it as it is.
 */

import { BARS, LOGO_ORANGE, WORDMARK } from "../../chrome/logoPaths";

const SVG = "http://www.w3.org/2000/svg";
export const INTRO_DONE_EVENT = "tyea:intro-done";
/** Set by the boot script on a full load of the home page: OpeningIntro then knows the boot script has decided. */
export const INTRO_BOOT_FLAG = "__tyeaIntroBoot";
/** The boot script gives up (takes the screen away) after this long without the controller. */
const BOOT_TIMEOUT = 6000;

/**
 * Runs in <body> before the page paints. `base` is the site's base path.
 * Home is "<base>/" or "<base>/zh/" (with or without index.html).
 */
/**
 * A switch of language (EN / 中, any link with hreflang) to the other home
 * page leaves this in sessionStorage, with the time: the page it lands on
 * skips the opening (the visitor has just seen the home page). Honoured
 * for SKIP_FOR ms only, and read once.
 */
export const INTRO_SKIP_KEY = "tyea-intro-skip";
const SKIP_FOR = 15000;

export function openingBootScript(base: string): string {
  const b = JSON.stringify(base.replace(/\/$/, ""));
  const k = JSON.stringify(INTRO_SKIP_KEY);
  return (
    `(function(){try{var h=document.documentElement,b=${b},k=${k},` +
    `home=function(p){p=p.replace(/index\\.html$/,"").replace(/\\/$/,"");return p===b||p===b+"/zh"};` +
    // a language switch to a home page: note it for the page it opens
    `document.addEventListener("click",function(e){var a=e.target&&e.target.closest&&e.target.closest("a[hreflang]");if(a&&home(a.pathname))try{sessionStorage.setItem(k,String(Date.now()))}catch(x){}},true);` +
    `if(!home(location.pathname))return;window[${JSON.stringify(INTRO_BOOT_FLAG)}]=1;` +
    `var s=null;try{s=sessionStorage.getItem(k);sessionStorage.removeItem(k)}catch(x){}` +
    `if(s&&Date.now()-Number(s)<${SKIP_FOR})return;` +
    `if(matchMedia("(prefers-reduced-motion: reduce)").matches||matchMedia("(forced-colors: active)").matches)return;` +
    `h.setAttribute("data-intro","on");setTimeout(function(){if(h.getAttribute("data-intro")==="on")h.removeAttribute("data-intro")},${BOOT_TIMEOUT})}catch(e){}})();`
  );
}

/** Whether this visit to the home page comes from a language switch (read once). */
export function consumeIntroSkip(): boolean {
  try {
    const s = sessionStorage.getItem(INTRO_SKIP_KEY);
    sessionStorage.removeItem(INTRO_SKIP_KEY);
    return s !== null && Date.now() - Number(s) < SKIP_FOR;
  } catch {
    return false;
  }
}

/** Motion allowed for the opening (the same test as the boot script's). */
export function openingAllowed(): boolean {
  return !matchMedia("(prefers-reduced-motion: reduce)").matches && !matchMedia("(forced-colors: active)").matches;
}

/** Points round each outline: enough for smooth corners at any size. */
const N = 120;

type Pt = [number, number];
type Rect = { x: number; y: number; w: number; h: number };

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** A closed outline made of straight runs and arcs, sampled into N points by length, clockwise from its top left. */
function sample(outline: Pt[]): Pt[] {
  const segs: number[] = [];
  let total = 0;
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i];
    const b = outline[(i + 1) % outline.length];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    segs.push(d);
    total += d;
  }
  const out: Pt[] = [];
  let seg = 0;
  let acc = 0;
  for (let k = 0; k < N; k++) {
    const want = (k / N) * total;
    while (acc + segs[seg] < want && seg < segs.length - 1) acc += segs[seg++];
    const a = outline[seg];
    const b = outline[(seg + 1) % outline.length];
    const t = segs[seg] ? (want - acc) / segs[seg] : 0;
    out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]);
  }
  return out;
}

/** Quarter-circle corner points, from angle a0 to a1 (radians), round centre (cx, cy). */
function arc(cx: number, cy: number, r: number, a0: number, a1: number, steps = 8): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = lerp(a0, a1, i / steps);
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return pts;
}

/** A rounded rectangle centred on 0,0 (clockwise from the top-left corner). */
function roundRect(w: number, h: number, rl: number, rr: number): Pt[] {
  const x0 = -w / 2;
  const x1 = w / 2;
  const y0 = -h / 2;
  const y1 = h / 2;
  return [
    ...arc(x0 + rl, y0 + rl, rl, Math.PI, Math.PI * 1.5),
    ...arc(x1 - rr, y0 + rr, rr, Math.PI * 1.5, Math.PI * 2),
    ...arc(x1 - rr, y1 - rr, rr, 0, Math.PI * 0.5),
    ...arc(x0 + rl, y1 - rl, rl, Math.PI * 0.5, Math.PI),
  ];
}

/** A closed hardcover lying flat, seen from the side: round spine on the left. */
function bookOutline(w: number, h: number): Pt[] {
  return roundRect(w, h, h * 0.32, h * 0.1);
}

/** A pencil lying flat, eraser on the left, sharpened point on the right. */
function pencilOutline(w: number, h: number): Pt[] {
  const x0 = -w / 2;
  const x1 = w / 2;
  const y0 = -h / 2;
  const y1 = h / 2;
  const cone = h * 1.35;
  return [
    ...arc(x0 + h * 0.3, y0 + h * 0.3, h * 0.3, Math.PI, Math.PI * 1.5),
    [x1 - cone, y0],
    [x1, 0],
    [x1 - cone, y1],
    ...arc(x0 + h * 0.3, y1 - h * 0.3, h * 0.3, Math.PI * 0.5, Math.PI),
  ];
}

/** The details drawn over each object (cover, pages; wood, lead, ferrule), as SVG markup in object space. */
function bookDetails(w: number, h: number): string {
  const x0 = -w / 2;
  const x1 = w / 2;
  const y0 = -h / 2;
  const y1 = h / 2;
  const p = h * 0.2; // page block thickness
  return [
    // the page block along the open edge, and two page lines
    `<path d="M${x0 + h * 0.5} ${y1 - p} H${x1 - h * 0.06} V${y1 - h * 0.06} H${x0 + h * 0.5} Z" fill="#fff"/>`,
    `<path d="M${x0 + h * 0.55} ${y1 - p * 0.62} H${x1 - h * 0.14}" stroke="currentColor" stroke-width="${h * 0.03}" opacity=".45"/>`,
    `<path d="M${x0 + h * 0.55} ${y1 - p * 0.3} H${x1 - h * 0.14}" stroke="currentColor" stroke-width="${h * 0.03}" opacity=".45"/>`,
    // the spine's hinge and a title band on the cover
    `<path d="M${x0 + h * 0.42} ${y0 + h * 0.08} V${y1 - h * 0.08}" stroke="currentColor" stroke-width="${h * 0.05}"/>`,
    `<path d="M${x0 + w * 0.36} ${y0 + h * 0.26} H${x0 + w * 0.72}" stroke="currentColor" stroke-width="${h * 0.07}" stroke-linecap="round"/>`,
  ].join("");
}

function pencilDetails(w: number, h: number): string {
  const x0 = -w / 2;
  const x1 = w / 2;
  const y0 = -h / 2;
  const y1 = h / 2;
  const cone = h * 1.35;
  const lead = cone * 0.32;
  return [
    // bare wood of the sharpened end, then the lead
    `<path d="M${x1 - cone} ${y0} L${x1} 0 L${x1 - cone} ${y1} Z" fill="#fff"/>`,
    `<path d="M${x1 - lead} ${-h * 0.5 * (lead / cone)} L${x1} 0 L${x1 - lead} ${h * 0.5 * (lead / cone)} Z" fill="currentColor"/>`,
    // the ferrule round the eraser, and the facets along the body
    `<path d="M${x0 + h * 0.62} ${y0} V${y1} M${x0 + h * 0.78} ${y0} V${y1} M${x0 + h * 0.94} ${y0} V${y1}" stroke="currentColor" stroke-width="${h * 0.06}"/>`,
    `<path d="M${x0 + h * 1.05} ${-h / 6} H${x1 - cone} M${x0 + h * 1.05} ${h / 6} H${x1 - cone}" stroke="currentColor" stroke-width="${h * 0.035}" opacity=".35"/>`,
  ].join("");
}

interface Piece {
  bar: Rect;
  /** The object's outline at rest on its bar (object space, centred on the bar). */
  from: Pt[];
  details: string;
}

function pieces(): Piece[] {
  const [top, mid, bot] = BARS;
  const book = (bar: Rect, scaleW: number, scaleH: number) => {
    const w = bar.w * scaleW;
    const h = bar.h * scaleH;
    return { from: sample(bookOutline(w, h)), details: bookDetails(w, h) };
  };
  const pw = mid.w * 1.06;
  const ph = mid.h * 0.78;
  return [
    { bar: top, ...book(top, 1.02, 1.28) },
    { bar: mid, from: sample(pencilOutline(pw, ph)), details: pencilDetails(pw, ph) },
    { bar: bot, ...book(bot, 1.06, 1.32) },
  ];
}

// ---------- the e, and what lies outside it (wordmark units) ----------

/** The e's outer circle and the a's, measured from the artwork (the e's ink lies within 141 of its centre). */
const E_C: Pt = [562.6, 226];
const E_R = 141.6;
const A_C: Pt = [806, 226];
const A_R = 140.8;
/** Above the middle bar's top the two letters' overlap is the e's arc; below it, the a's bowl. */
const CUT_Y = 191;
/** The e's box, for sizing it on the screen. */
const E_BOX = { w: 2 * E_R, h: 2 * E_R };

const inE = (x: number, y: number) => Math.hypot(x - E_C[0], y - E_C[1]) < E_R;
const inA = (x: number, y: number) => Math.hypot(x - A_C[0], y - A_C[1]) < A_R;
const ring = (c: Pt, r: number, a0: number, a1: number, n: number): Pt[] => {
  const pts: Pt[] = [];
  for (let k = 0; k <= n; k++) {
    const a = lerp(a0, a1, k / n);
    pts.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]);
  }
  return pts;
};
const poly = (pts: Pt[]) => `M${pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L")}Z`;

/** The a's part of the overlap: the lens of the two circles below CUT_Y (convex). */
function cutPath(): string {
  const pts: Pt[] = [
    ...ring(A_C, A_R, 0, Math.PI * 2, 720).filter(([x, y]) => y > CUT_Y && inE(x, y)),
    ...ring(E_C, E_R, 0, Math.PI * 2, 720).filter(([x, y]) => y > CUT_Y && inA(x, y)),
    [A_C[0] - Math.sqrt(A_R ** 2 - (CUT_Y - A_C[1]) ** 2), CUT_Y],
    [E_C[0] + Math.sqrt(E_R ** 2 - (CUT_Y - E_C[1]) ** 2), CUT_Y],
  ];
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
  const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  pts.sort((p, q) => Math.atan2(p[1] - cy, p[0] - cx) - Math.atan2(q[1] - cy, q[0] - cx));
  return poly(pts);
}

/**
 * Before the bars come, the e is shown as a plain "c": its outer band (the
 * letter's own outline and opening) solid, nothing inside it. The band's
 * inner edge is the "a"'s counter, so the strokes match (measured from the
 * artwork: 67 units at the sides, 76.5 at the top and bottom).
 */
const C_IN: Pt = [E_R - 67, E_R - 76.5];
/**
 * The e's crossbar reaches out to the right edge (its tip, below the upper
 * arm): the "c" leaves it out, so the upper arm ends level with the top of
 * the middle bar. Everything right of the centre between that line and a
 * ray at 40° (the lower arm starts at 44.5°, measured).
 */
const TIP = (() => {
  const x1 = E_C[0] + E_R + 40;
  return `M${E_C[0]} ${BARS[1].y}H${x1}V${E_C[1] + (x1 - E_C[0]) * Math.tan((40 * Math.PI) / 180)}L${E_C[0]} ${E_C[1]}Z`;
})();

/** An ellipse as a path, clockwise. */
const ellipse = (c: Pt, [rx, ry]: Pt) =>
  `M${c[0] - rx} ${c[1]}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`;

/** Clip paths (wordmark units): the e; "ty" (left of the e's centre, outside it); "a" (right, outside it, plus the cut); the c's band and inside. */
function regions() {
  const cut = cutPath();
  const circle = poly(ring(E_C, E_R, 0, Math.PI * 2, 180));
  const box = (x0: number, x1: number) => `M${x0} -80H${x1}V${WORDMARK.h + 80}H${x0}Z`;
  return {
    e: `<path clip-rule="evenodd" d="${circle}${cut}"/>`,
    left: `<path clip-rule="evenodd" d="${box(-80, E_C[0])}${poly(ring(E_C, E_R, Math.PI / 2, Math.PI * 1.5, 90))}"/>`,
    right:
      `<path clip-rule="evenodd" d="${box(E_C[0], WORDMARK.w + 80)}${poly(ring(E_C, E_R, -Math.PI / 2, Math.PI / 2, 90))}"/>` +
      `<path d="${cut}"/>`,
    band: `<path clip-rule="evenodd" d="${circle}${ellipse(E_C, C_IN)}"/>`,
    inner: `<path d="${ellipse(E_C, C_IN)}"/>`,
    notTip: `<path clip-rule="evenodd" d="M-80 -80H${WORDMARK.w + 80}V${WORDMARK.h + 80}H-80Z${TIP}"/>`,
    tip: `<path d="${TIP}"/>`,
  };
}

// ---------- timing (ms) ----------

/** The e fades in. */
const E_IN = 420;
/** On the way back from another page: the screen fades in over the transition's sheet first. */
const BG_IN = 260;
/** The drops set off, from beyond the screen's edges, spiralling in to the ring round the e. */
const DROPS_AT = 120;
const ENTER = 680;
/** Round and round the e, like a loading ring. */
const ORBIT = 1150;
/** One turn of the ring. */
const TURN = 1050;
/** Each drop peels off into its slot (top, middle, bottom, one after the other). */
const SETTLE = 640;
const SETTLE_STAGGER = 140;
/** A drop sets into its book or pencil. */
const SET = 460;
const HOLD = 280;
/** Book and pencil fade into the bars, slowly. */
const FADE = 760;
const FADE_STAGGER = 120;
/** "ty" and "a" grow out from behind the e. */
const GROW = 950;
const GROW_HOLD = 160;
/** The whole word into its place in the hero, the screen clearing. */
const MOVE = 1000;
const SKIP = 720;

/** Ring round the e (wordmark units from its centre) and how big a drop is on it (of its full size). */
const ORBIT_R = 212;
const ORBIT_SIZE = 0.46;
/** How far "ty" and "a" start tucked in behind the e. */
const TUCK_L = 170;
const TUCK_R = 150;
/** Strongest blur of the goo filter, in wordmark units. */
const GOO = 10;
/** Droplets trailing each drop on the ring: how far behind (ms) and how big. */
const TRAIL = [
  [34, 0.72],
  [68, 0.56],
  [104, 0.42],
  [142, 0.3],
  [184, 0.2],
] as const;

const smooth = (a: number, b: number, t: number) => {
  const x = clamp01((t - a) / (b - a));
  return x * x * (3 - 2 * x);
};
const easeOutQuint = (t: number) => 1 - (1 - t) ** 5;

/** A drop's outline: a wobbling circle, stretched along its way (angle `dir`) by `stretch`. */
function dropOutline(r: number, t: number, dir: number, stretch: number, seed: number): Pt[] {
  const pts: Pt[] = [];
  const c = Math.cos(dir);
  const s = Math.sin(dir);
  for (let k = 0; k < N; k++) {
    // from the top left, clockwise, like the objects' outlines
    const a = Math.PI * 1.25 + (k / N) * Math.PI * 2;
    const w = 1 + 0.07 * Math.sin(3 * a + t / 130 + seed) + 0.045 * Math.sin(5 * a - t / 95 + seed * 2);
    let x = Math.cos(a) * r * w;
    let y = Math.sin(a) * r * w;
    // stretch along the way it moves, thinner across
    const along = x * c + y * s;
    const across = -x * s + y * c;
    const a2 = along * (1 + stretch);
    const c2 = across * (1 - stretch * 0.45);
    x = a2 * c - c2 * s;
    y = a2 * s + c2 * c;
    pts.push([x, y]);
  }
  return pts;
}

const pathOf = (pts: Pt[], dx = 0, dy = 0) => {
  let d = `M${(pts[0][0] + dx).toFixed(1)} ${(pts[0][1] + dy).toFixed(1)}`;
  for (let k = 1; k < pts.length; k++) d += `L${(pts[k][0] + dx).toFixed(1)} ${(pts[k][1] + dy).toFixed(1)}`;
  return d + "Z";
};

const circle = (x: number, y: number, r: number) =>
  `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0Z`;

const area = (pts: Pt[]) => {
  let a = 0;
  for (let k = 0; k < pts.length; k++) {
    const [x1, y1] = pts[k];
    const [x2, y2] = pts[(k + 1) % pts.length];
    a += x1 * y2 - x2 * y1;
  }
  return Math.abs(a / 2);
};

type View = { s: number; tx: number; ty: number };
const mix = (a: View, b: View, t: number): View => ({ s: lerp(a.s, b.s, t), tx: lerp(a.tx, b.tx, t), ty: lerp(a.ty, b.ty, t) });

/**
 * Plays the opening over `overlay` (the empty screen RootDocument renders)
 * and lands the logo on `target` (the hero logo's <svg>, wordmark viewBox).
 * Returns a stop function. Plays only if html[data-intro="on"] is set (by
 * the boot script, or by OpeningIntro on the way back to the page);
 * `fadeIn` fades the screen in first.
 */
export function startIntro(overlay: HTMLElement, target: SVGSVGElement | null, fadeIn = false): () => void {
  const html = document.documentElement;
  if (html.dataset.intro !== "on") return () => {};
  html.dataset.intro = "play";
  overlay.style.setProperty("--intro-bg", fadeIn ? "0" : "1");
  // the page starts at its top, as an app does (a reload would put it back where it was)
  window.scrollTo(0, 0);
  // the smooth scroll may start after this: it is held as soon as it exists
  type Lenis = { stop(): void; start(): void; scrollTo?(y: number, o?: { immediate?: boolean; force?: boolean }): void };
  let lenis: Lenis | undefined;
  const holdScroll = () => {
    if (lenis) return;
    lenis = (window as unknown as { __tyeaLenis?: Lenis }).__tyeaLenis;
    lenis?.scrollTo?.(0, { immediate: true, force: true });
    lenis?.stop();
  };
  holdScroll();

  // ---------- the drawing ----------
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  const gid = `tyea-intro-${Math.random().toString(36).slice(2, 8)}`;
  const clip = regions();
  const bars = WORDMARK.bars.split(/(?=M)/).filter(Boolean);
  svg.innerHTML =
    `<defs><filter id="${gid}-goo" x="-60%" y="-60%" width="220%" height="220%" color-interpolation-filters="sRGB">` +
    `<feGaussianBlur in="SourceGraphic" stdDeviation="${GOO}" result="b"/>` +
    `<feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" result="g"/>` +
    `<feComposite in="SourceGraphic" in2="g" operator="atop"/></filter>` +
    `<clipPath id="${gid}-e" clipPathUnits="userSpaceOnUse">${clip.e}</clipPath>` +
    `<clipPath id="${gid}-l" clipPathUnits="userSpaceOnUse">${clip.left}</clipPath>` +
    `<clipPath id="${gid}-r" clipPathUnits="userSpaceOnUse">${clip.right}</clipPath>` +
    `<clipPath id="${gid}-band" clipPathUnits="userSpaceOnUse">${clip.band}</clipPath>` +
    `<clipPath id="${gid}-in" clipPathUnits="userSpaceOnUse">${clip.inner}</clipPath>` +
    `<clipPath id="${gid}-nt" clipPathUnits="userSpaceOnUse">${clip.notTip}</clipPath>` +
    `<clipPath id="${gid}-tip" clipPathUnits="userSpaceOnUse">${clip.tip}</clipPath></defs>` +
    `<g data-word>` +
    `<g clip-path="url(#${gid}-l)"><g data-left opacity="0"><path fill="currentColor" d="${WORDMARK.ink}"/></g></g>` +
    `<g clip-path="url(#${gid}-r)"><g data-right opacity="0"><path fill="currentColor" d="${WORDMARK.ink}"/></g></g>` +
    // the e: its band, the slots in the band filled in (a "c" until the bars
    // come), and what is inside the band (the e proper)
    `<g data-e clip-path="url(#${gid}-e)" fill="currentColor">` +
    `<g clip-path="url(#${gid}-nt)"><g clip-path="url(#${gid}-band)"><path d="${WORDMARK.ink}"/>` +
    `<path data-c-fill stroke="currentColor" stroke-width="3" d="${WORDMARK.bars}"/></g></g>` +
    `<g data-e-inner opacity="0"><g clip-path="url(#${gid}-in)"><path d="${WORDMARK.ink}"/></g>` +
    `<g clip-path="url(#${gid}-tip)"><path d="${WORDMARK.ink}"/></g></g></g>` +
    `<path data-whole fill="currentColor" d="${WORDMARK.ink}" visibility="hidden"/>` +
    bars.map((d) => `<path data-bar fill="${LOGO_ORANGE}" opacity="0" d="${d}"/>`).join("") +
    `<g data-pieces></g></g>`;
  const word = svg.querySelector<SVGGElement>("[data-word]")!;
  const left = svg.querySelector<SVGGElement>("[data-left]")!;
  const right = svg.querySelector<SVGGElement>("[data-right]")!;
  const eInk = svg.querySelector<SVGGElement>("[data-e]")!;
  const cFill = svg.querySelector<SVGPathElement>("[data-c-fill]")!;
  const eInner = svg.querySelector<SVGGElement>("[data-e-inner]")!;
  /** 0: the plain "c"; 1: the e with its slots, as the logo has it. */
  const toE = (k: number) => {
    cFill.setAttribute("opacity", (1 - k).toFixed(3));
    eInner.setAttribute("opacity", k.toFixed(3));
  };
  const whole = svg.querySelector<SVGPathElement>("[data-whole]")!;
  const barEls = [...svg.querySelectorAll<SVGPathElement>("[data-bar]")];
  const piecesG = svg.querySelector<SVGGElement>("[data-pieces]")!;
  const blur = svg.querySelector("feGaussianBlur")!;
  overlay.replaceChildren(svg);

  const ps = pieces();
  let gooOn = true;
  const slot = (p: Piece): Pt => [p.bar.x + p.bar.w / 2, p.bar.y + p.bar.h / 2];
  const drops = ps.map((p, i) => {
    const g = document.createElementNS(SVG, "g");
    const goo = document.createElementNS(SVG, "g");
    goo.setAttribute("filter", `url(#${gid}-goo)`);
    const body = document.createElementNS(SVG, "path");
    body.setAttribute("fill", LOGO_ORANGE);
    const trail = document.createElementNS(SVG, "path");
    trail.setAttribute("fill", LOGO_ORANGE);
    goo.append(trail, body);
    const details = document.createElementNS(SVG, "g");
    details.innerHTML = p.details;
    details.setAttribute("opacity", "0");
    g.append(goo, details);
    g.setAttribute("opacity", "0");
    piecesG.append(g);
    return {
      g,
      goo,
      body,
      trail,
      details,
      // a drop holds as much "liquid" as its object: same area
      r: Math.sqrt(area(p.from) / Math.PI),
      // evenly round the ring, the first from the top left
      phase: -Math.PI * 0.75 + (i * Math.PI * 2) / 3,
      settleAt: DROPS_AT + ENTER + ORBIT + i * SETTLE_STAGGER,
      seed: i * 1.7,
    };
  });
  const lastSet = drops[drops.length - 1].settleAt + SETTLE + SET;
  const FADE_AT = lastSet + HOLD;
  const GROW_AT = FADE_AT + (ps.length - 1) * FADE_STAGGER + FADE + 120;
  const MOVE_AT = GROW_AT + GROW + GROW_HOLD;
  // the c opens into the e while the objects set into their slots and turn into bars
  const C_TO_E = [drops[0].settleAt + SETTLE, FADE_AT + (ps.length - 1) * FADE_STAGGER + FADE] as const;

  // ---------- where it is drawn ----------
  const vw = () => window.innerWidth;
  const vh = () => window.innerHeight;
  /** The e alone, big in the middle of the screen. */
  const eView = (): View => {
    const s = Math.min((vw() * (vw() < 700 ? 0.44 : 0.3)) / E_BOX.w, (vh() * 0.3) / E_BOX.h);
    return { s, tx: vw() / 2 - E_C[0] * s, ty: vh() / 2 - E_C[1] * s };
  };
  /** The whole word, in the middle of the screen (never bigger than the e was). */
  const wordView = (): View => {
    const s = Math.min(eView().s, (vw() * 0.84) / WORDMARK.w, (vh() * 0.6) / WORDMARK.h);
    return { s, tx: vw() / 2 - (WORDMARK.w / 2) * s, ty: vh() / 2 - E_C[1] * s };
  };
  /** Its place in the hero. */
  const heroView = (): View | null => {
    const r = target?.getBoundingClientRect();
    if (!r || !r.width) return null;
    return { s: r.width / WORDMARK.w, tx: r.left, ty: r.top };
  };
  const place = (v: View) => {
    svg.setAttribute("viewBox", `0 0 ${vw()} ${vh()}`);
    word.setAttribute("transform", `translate(${v.tx.toFixed(2)} ${v.ty.toFixed(2)}) scale(${v.s.toFixed(5)})`);
  };
  /** "ty" and "a" out from behind the e (0: tucked in, out of sight; 1: in place). */
  const grow = (g: number) => {
    const ge = easeOutQuint(g);
    left.setAttribute("transform", `translate(${(TUCK_L * (1 - ge)).toFixed(2)} 0)`);
    right.setAttribute("transform", `translate(${(-TUCK_R * (1 - ge)).toFixed(2)} 0)`);
    const o = smooth(0, 0.35, g).toFixed(3);
    left.setAttribute("opacity", o);
    right.setAttribute("opacity", o);
    // once in place, one path: no seams where the clips meet
    const done = g >= 1;
    whole.setAttribute("visibility", done ? "visible" : "hidden");
    for (const el of [left, right, eInk]) el.setAttribute("visibility", done ? "hidden" : "visible");
  };

  // where a drop is on its way round the e (wordmark units), at `lt` ms after the drops set off
  const ringPos = (d: (typeof drops)[number], lt: number, v: View): Pt => {
    const far = (Math.hypot(vw(), vh()) / 2 + 80) / v.s;
    const r = lerp(far, ORBIT_R, easeOutCubic(clamp01(lt / ENTER))) * (1 + 0.03 * Math.sin(lt / 160 + d.seed));
    const a = d.phase + (lt / TURN) * Math.PI * 2;
    return [E_C[0] + Math.cos(a) * r, E_C[1] + Math.sin(a) * r];
  };
  const dropPos = (d: (typeof drops)[number], p: Piece, lt: number, v: View): Pt => {
    const [x, y] = ringPos(d, lt, v);
    const w = smooth(0, 1, (lt + DROPS_AT - d.settleAt) / SETTLE);
    const [cx, cy] = slot(p);
    return [lerp(x, cx, w), lerp(y, cy, w)];
  };

  // ---------- one frame ----------
  let raf = 0;
  let t0 = 0;
  let gone = false;
  let skipAt = Infinity;
  let skipFrom: View | null = null;
  let skipGrow = 0;
  let landing = false;

  const land = () => {
    if (landing) return;
    landing = true;
    piecesG.replaceChildren();
    for (const b of barEls) b.setAttribute("opacity", "1");
    eInk.setAttribute("opacity", "1");
    toE(1);
    html.dataset.intro = "land";
  };

  const frame = (now: number) => {
    if (gone) return;
    if (!t0) t0 = now;
    const t = now - t0;
    holdScroll();
    if (fadeIn) overlay.style.setProperty("--intro-bg", String(Math.min(1, t / BG_IN)));
    const tt = fadeIn ? t - BG_IN : t;

    // skipped: straight to the glide into the hero
    if (t >= skipAt) {
      if (!skipFrom) skipFrom = eView();
      const z = clamp01((t - skipAt) / SKIP);
      const ze = easeInOutCubic(z);
      grow(lerp(skipGrow, 1, smooth(0, 0.6, z)));
      place(mix(skipFrom, heroView() ?? wordView(), ze));
      overlay.style.setProperty("--intro-bg", String(1 - smooth(0.2, 0.9, z)));
      if (z >= 1) return end();
      raf = requestAnimationFrame(frame);
      return;
    }

    // the e
    const ein = easeOutCubic(clamp01(tt / E_IN));
    eInk.setAttribute("opacity", ein.toFixed(3));
    toE(easeInOutCubic(clamp01((tt - C_TO_E[0]) / (C_TO_E[1] - C_TO_E[0]))));

    if (tt < GROW_AT) {
      let goo = 0;
      ps.forEach((p, i) => {
        const d = drops[i];
        const lt = tt - DROPS_AT;
        if (lt < 0) return;
        d.g.setAttribute("opacity", "1");
        const sm = tt - d.settleAt - SETTLE; // after it reached its slot
        const [cx, cy] = slot(p);
        if (sm < 0) {
          // flying in and round the e, droplets streaming behind
          const v = eView();
          const [x, y] = dropPos(d, p, lt, v);
          const [bx, by] = dropPos(d, p, Math.max(0, lt - 16), v);
          const dir = Math.atan2(y - by, x - bx);
          const settle = smooth(0, 1, (tt - d.settleAt) / SETTLE);
          const speed = Math.min(1, Math.hypot(x - bx, y - by) / 30);
          const r = d.r * lerp(lerp(0.3, ORBIT_SIZE, smooth(0, ENTER, lt)), 1, settle);
          d.body.setAttribute("d", pathOf(dropOutline(r, lt, dir, 0.5 * speed * (1 - settle), d.seed), x, y));
          let tr = "";
          for (const [lag, size] of TRAIL) {
            const lk = lt - lag;
            if (lk <= 0) continue;
            const [qx, qy] = dropPos(d, p, lk, v);
            const rk = d.r * ORBIT_SIZE * size * (1 - settle);
            if (rk > 0.5) tr += circle(qx, qy, rk);
          }
          d.trail.setAttribute("d", tr);
          d.details.setAttribute("opacity", "0");
          goo = 1;
          return;
        }
        d.trail.setAttribute("d", "");
        // setting into its object: the drop's outline flows into the book's or the pencil's
        const m = easeInOutCubic(clamp01(sm / SET));
        const drop = dropOutline(d.r, lt, 0, 0, d.seed);
        const wobble = Math.sin(clamp01(sm / SET) * Math.PI) * (1 - clamp01(sm / SET)) * 0.06;
        d.body.setAttribute(
          "d",
          pathOf(drop.map((a, k) => [lerp(a[0], p.from[k][0], m), lerp(a[1], p.from[k][1], m) * (1 - wobble)] as Pt), cx, cy),
        );
        d.details.setAttribute("transform", `translate(${cx} ${cy})`);
        d.details.setAttribute("opacity", smooth(0.55, 1, clamp01(sm / SET)).toFixed(3));
        goo = Math.max(goo, 1 - m);
        // then it fades, slowly, into its bar
        const f = clamp01((tt - FADE_AT - i * FADE_STAGGER) / FADE);
        const fe = easeInOutCubic(f);
        d.g.setAttribute("opacity", (1 - fe).toFixed(3));
        barEls[i]?.setAttribute("opacity", fe.toFixed(3));
      });
      blur.setAttribute("stdDeviation", (goo * GOO).toFixed(2));
      // once the drops have set, the filter does nothing but cost a raster
      // of each group every frame: take it off (back on if it is needed again)
      const melting = goo > 0.01;
      if (melting !== gooOn) {
        gooOn = melting;
        for (const d of drops) {
          if (melting) d.goo.setAttribute("filter", `url(#${gid}-goo)`);
          else d.goo.removeAttribute("filter");
        }
      }
      grow(0);
      place(eView());
    } else if (tt < MOVE_AT) {
      // "ty" and "a" grow out from behind the e, the view widening to the whole word
      if (piecesG.childElementCount) {
        piecesG.replaceChildren();
        for (const b of barEls) b.setAttribute("opacity", "1");
      }
      const g = clamp01((tt - GROW_AT) / GROW);
      grow(g);
      place(mix(eView(), wordView(), easeInOutCubic(g)));
    } else {
      // the whole TYEA into its place in the hero, the screen clearing
      land();
      grow(1);
      const z = clamp01((tt - MOVE_AT) / MOVE);
      place(mix(wordView(), heroView() ?? wordView(), easeInOutCubic(z)));
      overlay.style.setProperty("--intro-bg", String(1 - smooth(0.15, 0.85, z)));
      if (z >= 1) return end();
    }
    raf = requestAnimationFrame(frame);
  };

  // ---------- skipping ahead ----------
  const skip = (e: Event) => {
    if (skipAt !== Infinity || landing) return;
    if (e instanceof KeyboardEvent && (e.key === "Tab" || e.key === "Shift")) return;
    const t = t0 ? performance.now() - t0 : 0;
    const tt = fadeIn ? t - BG_IN : t;
    // from wherever it is now
    skipFrom = tt < GROW_AT ? eView() : mix(eView(), wordView(), easeInOutCubic(clamp01((tt - GROW_AT) / GROW)));
    skipGrow = tt < GROW_AT ? 0 : clamp01((tt - GROW_AT) / GROW);
    skipAt = t;
    if (fadeIn) overlay.style.setProperty("--intro-bg", "1");
    land();
  };
  const opts = { capture: true, passive: true } as const;
  const skipEvents = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
  for (const ev of skipEvents) window.addEventListener(ev, skip, opts);

  const cleanup = () => {
    for (const ev of skipEvents) window.removeEventListener(ev, skip, opts);
    cancelAnimationFrame(raf);
    svg.remove();
    overlay.style.removeProperty("--intro-bg");
  };
  const end = () => {
    if (gone) return;
    gone = true;
    cleanup();
    delete html.dataset.intro;
    lenis?.start();
    window.dispatchEvent(new Event(INTRO_DONE_EVENT));
  };

  place(eView());
  raf = requestAnimationFrame(frame);

  return () => {
    if (gone) return;
    gone = true;
    cleanup();
    if (html.dataset.intro) delete html.dataset.intro;
    lenis?.start();
  };
}
