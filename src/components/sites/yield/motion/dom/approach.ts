/**
 * The step before the close-up view of a place (tyea/GlobeJourney.tsx): the
 * hero's globe glides to the middle of the screen and grows a little, while
 * the hero's words slide off to the left, pushed out of its way. Clouds
 * gather over it as it goes, and the view dives in under them from where
 * the globe is heading (`cx`, `cy`, `scale` are known at once, so the dive
 * need not wait for the glide to finish). `back()` plays it in reverse once
 * the view has closed, and leaves no trace.
 *
 * Web Animations on the individual `translate` / `scale` / `opacity`
 * properties: the translations are added to whatever the hero's scroll
 * effects (.fx-hero-out) are doing at that moment, so nothing jumps.
 * html[data-globe-hold] is set for the whole time: the globe stands still
 * (motion/dom/globe.ts) and its halo follows the words as they go.
 *
 * Framework-free, so the plain-HTML preview can use it as it is. Callers
 * skip it under reduced motion.
 */

export type Approach = {
  /** The globe's centre and its scale, once it has arrived. */
  cx: number;
  cy: number;
  scale: number;
  /** Resolves when the glide has finished. */
  arrived: Promise<void>;
  /** Back to the hero as it was. */
  back(): Promise<void>;
};

const EASE = "cubic-bezier(0.65, 0, 0.35, 1)";
const GLIDE_MS = 850;
const PUSH_MS = 700;

export function approachGlobe(globe: HTMLElement, stage: HTMLElement, text: HTMLElement | null): Approach {
  const html = document.documentElement;
  html.dataset.globeHold = "";

  const g = stage.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const dx = vw / 2 - (g.left + g.width / 2);
  const dy = vh / 2 - (g.top + g.height / 2);
  // grows toward about two thirds of the screen's short side, never shrinks
  const scale = Math.max(1, Math.min(1.6, (Math.min(vw, vh) * 0.66) / Math.max(1, g.width)));

  const anims: Animation[] = [];
  const timing = (ms: number): KeyframeAnimationOptions => ({ duration: ms, easing: EASE, fill: "forwards" });

  anims.push(
    globe.animate([{ translate: "0px 0px" }, { translate: `${dx}px ${dy}px` }], {
      ...timing(GLIDE_MS),
      composite: "add",
    }),
    globe.animate(
      [
        { scale: "1", opacity: getComputedStyle(globe).opacity },
        { scale: String(scale), opacity: "1" },
      ],
      timing(GLIDE_MS),
    ),
  );

  if (text) {
    const t = text.getBoundingClientRect();
    const out = -(Math.max(t.right, 0) + 48);
    anims.push(
      text.animate([{ translate: "0px 0px" }, { translate: `${out}px 0px` }], {
        ...timing(PUSH_MS),
        easing: "cubic-bezier(0.55, 0, 0.75, 0.25)",
        composite: "add",
      }),
    );
  }

  const arrived = Promise.all(anims.map((a) => a.finished.catch(() => undefined))).then(() => undefined);

  let done = false;
  return {
    // where its centre is heading: the middle of the screen (scale grows round the centre)
    cx: g.left + g.width / 2 + dx,
    cy: g.top + g.height / 2 + dy,
    scale,
    arrived,
    async back() {
      if (done) return;
      done = true;
      for (const a of anims) a.reverse();
      await Promise.all(anims.map((a) => a.finished.catch(() => undefined)));
      for (const a of anims) a.cancel();
      delete html.dataset.globeHold;
    },
  };
}

/** Undo at once, as when the page goes away mid-glide. */
export function releaseGlobe(): void {
  delete document.documentElement.dataset.globeHold;
}
