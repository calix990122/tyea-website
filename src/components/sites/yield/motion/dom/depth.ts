/**
 * Layered depth, framework-free (the React wrapper is Depth.tsx).
 *
 * On high-end sites the scroll feels weighted not only because the page
 * glides (Lenis, SmoothScroll.tsx) but because things on it move at slightly
 * different rates: a picture drifts slower than the words over it, one column
 * of cards trails the other and settles a beat later. Two attributes:
 *
 *   data-speed="0.85"  moves at 85% of the scroll speed (a far layer); above 1
 *                      it moves faster (a near layer). It is exactly in its
 *                      place in the layout when it is in the middle of the
 *                      screen. One on the first screen starts exactly in its
 *                      place and keeps to the page until it reaches the
 *                      middle of the screen (at once if it is already above
 *                      it), so nothing is out of place, or jumps, when a page
 *                      opens. Kept within 0.5–1.5. A slower layer drifts
 *                      at most (1 − speed) × half a screen from its place
 *                      while its frame's edge is in view: that is the room
 *                      its frame needs (clipped with overflow: clip).
 *   data-speed-hold    makes any layer keep to the page like that until it
 *                      reaches the middle of the screen, so it only ever falls
 *                      behind (a slower one sinks in its frame): for art with
 *                      a label above it in its frame.
 *   data-lag="0.2"     trails the scroll and catches up in about 0.2 s (kept
 *                      within 0–1). How far it can fall behind eases off
 *                      toward a cap: lag × 300px, at most 6% of the screen
 *                      (data-lag-max="40" sets it in px), so it never runs
 *                      into the content around it. A jump (an anchor, a new
 *                      page, the scroll put back as a page arrives) is not
 *                      trailed.
 *
 * A page that opens part-way down (a reload, a link to a section) is painted
 * before this runs, with every layer in its plain place: there each layer
 * stays put for a beat (SETTLE_DELAY), then eases into its offset over
 * SETTLE_MS instead of jumping to it.
 *
 * Both move the element's `translate` (with `will-change`, and
 * `overflow-anchor: none` so the browser never anchors the scroll to
 * something that moves: a reload would come back off by the layer's offset):
 * put them on a wrapper that no other effect translates (not on a
 * [data-reveal] element, a hover lift or a Tailwind translate-* utility).
 * Not by writing the style: Chrome rebuilds its list of composited layers
 * ("Layerize") in every frame a script writes a translate, so in every frame
 * the page scrolls. Each layer owns a paused Web Animation of its translate
 * that spans every offset it can take (made on its first move; it shows in
 * getAnimations()), and the frame loop only sets that animation's time,
 * which Chrome applies to the layer as it stands. Not a scroll-linked
 * animation (ScrollTimeline) either: Chrome runs one whose element is far
 * from the screen on the page's main thread, and rebuilds the list, in every
 * frame the page scrolls.
 *
 * Only with a mouse or trackpad (a fine pointer that can hover) and no
 * reduced-motion preference: touch screens scroll on the compositor, where
 * script-driven offsets would judder; there nothing moves and the layout is
 * exactly as written. The same where the browser cannot animate `translate`
 * (older than every browser Next.js 16 supports). Positions are measured
 * when a page arrives and when the page's size changes, never per frame; the
 * frame loop only moves the layers within a screen of the screen, where they
 * are or where they go, and sleeps when nothing moves.
 */

type Layer = {
  el: HTMLElement;
  speed: number;
  lag: number;
  /** Natural top and height, in page coordinates (without our offset). */
  top: number;
  height: number;
  /** Scroll position at which the speed offset is zero. */
  ref: number;
  /** On the first screen, or data-speed-hold: the speed offset only starts at `ref`, never before. */
  hold: boolean;
  /** The scroll position this layer has caught up to (data-lag). */
  follow: number;
  /** The furthest it trails, in px (eased toward with tanh, never a hard stop). */
  cap: number;
  /** The offset shown (by `held`), in px. */
  applied: number;
  /** Easing in from its plain place from this frame time (ms); −1: set on the next frame; 0: done. */
  since: number;
  /** Until this time (ms, frame clock) it does not trail: its page has just arrived. */
  fresh: number;
  /** The paused animation that shows `applied` (made on the layer's first move). */
  held: Animation | null;
};

export type DepthHandle = {
  /** Look for layers again (a new page is in place). */
  rescan: () => void;
  cleanup: () => void;
};

/** The part of Lenis read here (SmoothScroll.tsx shares the instance). */
type LenisLike = { isScrolling: false | "native" | "smooth"; animatedScroll: number };

const SELECTOR = "[data-speed], [data-lag]";
/** Elements another effect already moves with `translate` (CursorFx's magnetic pull): left alone. */
const TAKEN = "[data-magnetic]";
/** By default a trailing layer falls behind by at most lag × this many px… */
const TRAIL_PER_LAG = 300;
/** …and never by more than this share of the screen. */
const MAX_TRAIL = 0.06;
/** How long a layer takes to ease from its plain place into its offset when
    depth starts on a page that is already painted (ms), after a beat in place
    (SETTLE_DELAY): by then the film's room (home/a/film.module.css), which
    grows once the film's own controls are gone, is ahead of it. */
const SETTLE_MS = 900;
const SETTLE_DELAY = 150;
/** For this long after a layer is found (ms) it does not trail: on back and
    forward the browser puts the scroll back a moment after the page is in
    place, and that is not the visitor scrolling. */
const ARRIVE_MS = 500;
/** A layer is moved while it is within this many screens of the screen,
    where it is or where it goes (the browser can scroll a frame ahead of the
    page's script: keys, the scroll bar). */
const NEAR = 1;
/** A layer's animation runs from −SPAN px to +SPAN px over 2 × SPAN ms: its
    time in ms is the offset plus SPAN (a layer moves at most half the page's
    height from its place, so pages up to 200,000 px tall). */
const SPAN = 100_000;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const easeOut = (k: number) => 1 - (1 - k) ** 3;

export function startDepth(): DepthHandle {
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const html = document.documentElement;
  /** Web Animations of `translate` (Chrome 104, Firefox 72, Safari 14.1): without them depth stays off. */
  const animates = typeof html.animate === "function" && typeof CSS !== "undefined" && CSS.supports("translate", "0 1px");

  let layers: Layer[] = [];
  let raf = 0;
  let lastTime = 0;
  let vh = window.innerHeight;
  /** The furthest the page scrolls, as last measured. */
  let end = Number.POSITIVE_INFINITY;
  let active = false;

  /** Where the page is. While Lenis glides it, where Lenis has just put it
      (reading window.scrollY has the browser bring the layout up to date in
      the middle of the frame), but never past the page's end: Lenis learns a
      new page height a quarter of a second late. */
  const scrollTop = () => {
    const lenis = (window as unknown as { __tyeaLenis?: LenisLike }).__tyeaLenis;
    return lenis && lenis.isScrolling === "smooth" ? Math.min(lenis.animatedScroll, end) : window.scrollY;
  };

  const make = (el: HTMLElement, settle: boolean): Layer => {
    const speed = clamp(Number.parseFloat(el.dataset.speed ?? "1") || 1, 0.5, 1.5);
    const lag = clamp(Number.parseFloat(el.dataset.lag ?? "0") || 0, 0, 1);
    el.style.willChange = "translate";
    el.style.overflowAnchor = "none";
    return {
      el,
      speed,
      lag,
      top: 0,
      height: 0,
      ref: 0,
      hold: false,
      follow: window.scrollY,
      cap: 1,
      applied: 0,
      since: settle ? -1 : 0,
      fresh: performance.now() + ARRIVE_MS,
      held: null,
    };
  };

  const release = (layer: Layer) => {
    layer.held?.cancel();
    layer.held = null;
    layer.el.style.removeProperty("will-change");
    layer.el.style.removeProperty("overflow-anchor");
  };

  /** Show the layer `offset` px from its place (see the top of this file). */
  const show = (l: Layer, offset: number) => {
    if (!l.held) {
      l.held = l.el.animate([{ translate: `0 ${-SPAN}px` }, { translate: `0 ${SPAN}px` }], { duration: 2 * SPAN, fill: "both" });
      l.held.pause();
    }
    l.held.currentTime = offset + SPAN;
    l.applied = offset;
  };

  const measure = () => {
    const y = window.scrollY;
    vh = window.innerHeight;
    const maxScroll = Math.max(0, html.scrollHeight - vh);
    end = Math.max(0, html.scrollHeight - html.clientHeight);
    for (const l of layers) {
      const r = l.el.getBoundingClientRect();
      l.top = r.top + y - l.applied;
      l.height = r.height;
      l.ref = clamp(l.top + l.height / 2 - vh / 2, 0, maxScroll);
      // Measured from where it is at the top of the page: one that can be seen
      // there holds its place until it is centred, instead of starting out
      // shifted by (ref × (1 − speed)) and jumping into view.
      l.hold = l.top < vh || l.el.hasAttribute("data-speed-hold");
      const max = Number.parseFloat(l.el.dataset.lagMax ?? "");
      l.cap = Math.max(1, max > 0 ? max : Math.min(vh * MAX_TRAIL, l.lag * TRAIL_PER_LAG));
    }
  };

  /** Is the layer, shown `offset` px from its place, within NEAR screens of the screen? */
  const near = (l: Layer, y: number, offset: number) => {
    const margin = vh * NEAR;
    const top = l.top + offset;
    return top < y + vh + margin && top + l.height > y - margin;
  };

  const frame = (now: number) => {
    raf = 0;
    const dt = lastTime ? Math.min(64, now - lastTime) : 1000 / 60;
    lastTime = now;
    const y = scrollTop();
    let moving = false;
    for (const l of layers) {
      if (l.lag > 0) {
        const gap = y - l.follow;
        if (now < l.fresh || Math.abs(gap) > vh * 1.5) l.follow = y;
        else {
          // Exponential catch-up: about 95% of the way after `lag` seconds.
          l.follow += gap * (1 - Math.exp((-3 * dt) / (l.lag * 1000)));
          if (Math.abs(y - l.follow) > 0.2) moving = true;
          else l.follow = y;
        }
      } else l.follow = y;
      // Painted in its plain place before depth started: ease into the offset.
      let share = 1;
      if (l.since) {
        if (l.since < 0) l.since = now + SETTLE_DELAY;
        const k = (now - l.since) / SETTLE_MS;
        if (k >= 1) l.since = 0;
        else {
          share = easeOut(Math.max(0, k));
          moving = true;
        }
      }
      // The trail eases toward its cap instead of stopping dead at it.
      const trail = l.cap * Math.tanh((y - l.follow) / l.cap);
      const past = y - l.ref;
      const offset = ((l.hold ? Math.max(0, past) : past) * (1 - l.speed) + trail) * share;
      const rounded = Math.round(offset * 10) / 10;
      // Off the screen where it is and where it goes: left where it is.
      if (rounded !== l.applied && (near(l, y, rounded) || near(l, y, l.applied))) show(l, rounded);
    }
    if (moving) raf = requestAnimationFrame(frame);
    else lastTime = 0;
  };

  const kick = () => {
    if (!raf && layers.length) raf = requestAnimationFrame(frame);
  };

  let resizeRaf = 0;
  const remeasure = () => {
    if (resizeRaf) return;
    resizeRaf = requestAnimationFrame((now) => {
      resizeRaf = 0;
      measure();
      // The layout has just changed under the old offsets: put every layer
      // right before this frame is painted, not one frame later.
      cancelAnimationFrame(raf);
      frame(now);
    });
  };
  const resizeObserver = new ResizeObserver(remeasure);

  const start = () => {
    if (active) return;
    active = true;
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", remeasure);
    resizeObserver.observe(document.body);
    // The page is already painted, every layer in its plain place.
    scan(true);
  };

  const stop = () => {
    if (!active) return;
    active = false;
    window.removeEventListener("scroll", kick);
    window.removeEventListener("resize", remeasure);
    resizeObserver.disconnect();
    cancelAnimationFrame(raf);
    cancelAnimationFrame(resizeRaf);
    raf = resizeRaf = 0;
    layers.forEach(release);
    layers = [];
  };

  /** settle: the layers found were painted without depth (see SETTLE_MS). */
  const scan = (settle: boolean) => {
    if (!active) return;
    const previous = new Map(layers.map((l) => [l.el, l]));
    const found = Array.from(document.querySelectorAll<HTMLElement>(SELECTOR)).filter((el) => !el.matches(TAKEN));
    layers = found.map((el) => {
      const kept = previous.get(el);
      previous.delete(el);
      return kept ?? make(el, settle);
    });
    previous.forEach(release);
    measure();
    kick();
  };

  // A mouse plugged in, a preference changed: follow it.
  const sync = () => (animates && fine.matches && !reduced.matches ? start() : stop());
  fine.addEventListener("change", sync);
  reduced.addEventListener("change", sync);
  sync();

  return {
    // A route change: the new page takes its offsets at once (it is put in
    // place under the transition's sheet, or with its scroll already back).
    rescan: () => scan(false),
    cleanup() {
      fine.removeEventListener("change", sync);
      reduced.removeEventListener("change", sync);
      stop();
    },
  };
}
