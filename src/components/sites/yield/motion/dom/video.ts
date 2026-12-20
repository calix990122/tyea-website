/**
 * Video on the page, framework-free (the React wrapper is ui/VideoScope.tsx;
 * a plain-HTML preview can call startVideo(document.body)).
 *
 * Nothing here downloads a video before it is needed: every <video> is
 * preload="none", and a loop's file is only named (data-src → src) when it is
 * about to play. The poster or the card's own picture always shows first; a
 * loop fades in only once its frames are coming. Loops are muted and play
 * inline; they pause when they leave the screen, when the tab is hidden,
 * while the page transition's sheet is down and while a [data-paused="true"]
 * ancestor says so (8.bit.money's Pause button).
 *
 * Markup, by data attribute:
 *
 *   data-video="view"   A muted loop that plays while at least a quarter of
 *                       it is on screen (YIELD's opening titles). A
 *                       [data-video-toggle] button inside pauses and plays it
 *                       (WCAG 2.2.2); its two labels carry data-video-when="on"
 *                       ("Pause") and "off" ("Play"), and the CSS shows the one
 *                       that matches data-video-intent. Under reduced motion or
 *                       Save-Data it waits on its poster until the visitor
 *                       presses Play, and then plays once instead of looping.
 *                       A [data-video-surface] inside is clickable too (mouse),
 *                       and shows the cursor label in data-video-cursor while
 *                       the film is paused.
 *   data-video="hover"  A muted preview that plays while its host (the closest
 *                       [data-video-host], or itself) is hovered with a mouse
 *                       or trackpad, or holds keyboard focus. On touch screens
 *                       it plays only with data-video-touch="visible", and only
 *                       while it is the most visible of those (taking turns, a
 *                       loop each, with others just as visible). Each plays one
 *                       loop per visit: the strip goes still once every card has
 *                       had its turn, until it leaves the screen and comes back.
 *                       Never under reduced motion or Save-Data.
 *   data-video="full"   A video with sound, shown as a plain
 *                       <video controls preload="none" poster> in the server
 *                       HTML (so it plays without JavaScript). Here its native
 *                       controls wait until a [data-video-start] button in the
 *                       same host is pressed; then it plays with sound, shows
 *                       its controls and takes focus. Starting one puts any
 *                       other back on its poster; at its end it goes back too.
 *                       It pauses (and stays paused) once it has left the
 *                       screen or the tab is hidden. On a touch screen, where
 *                       it shows too small to read (a phone's two columns of
 *                       cards), it plays full screen, since its captions are
 *                       part of the picture; leaving full screen pauses it,
 *                       as on an iPhone (where the markup leaves out
 *                       playsinline, so the system player opens instead).
 *
 * Written back: data-video-state on the unit ("idle" | "playing" for loops,
 * "ready" | "started" for a full video), data-video-intent ("on" | "off") on a
 * view loop, data-video-full="started" on the host of a playing full video,
 * and data-cursor on a view loop's surface while it is paused.
 *
 * Sources: <source data-src="…"> (or data-src on the <video>) for files that
 * only load when they play; plain src for a file that must also work without
 * JavaScript. A start time in the URL (#t=3.2) is kept: a film can start at
 * the frame its poster shows.
 */

import { PT_REVEAL_EVENT } from "./transition";

type Mode = "view" | "hover" | "full";

type Unit = {
  el: HTMLElement;
  mode: Mode;
  video: HTMLVideoElement;
  host: HTMLElement;
  /** Share of the unit on screen (IntersectionObserver). */
  ratio: number;
  /** view: what the visitor (or their settings) wants. */
  intent: "on" | "off";
  /** view: the visitor has pressed the toggle, so settings no longer decide. */
  touched: boolean;
  /** Sources were named from data-src by us (and are taken back on cleanup). */
  armed: boolean;
  /** hover + touch: opted in to playing as the most visible card. */
  touch: boolean;
  /** hover + touch: the loop came round once (time to let another card play). */
  wrapped: boolean;
  /** hover + touch: had its turn on this visit (cleared when every card is off screen). */
  played: boolean;
  lastTime: number;
  /** full: playing with sound, controls shown. */
  started: boolean;
  /** full: whether the server markup had native controls (put back on cleanup). */
  hadControls: boolean;
  /** full: we asked for full screen (so leaving it pauses the film). */
  wentFull: boolean;
};

/** A view loop plays once this much of it is on screen. */
const VIEW_MIN = 0.25;
/** On touch screens a preview plays only while at least this much of its card shows. */
const TOUCH_MIN = 0.6;
/** Cards this close in visibility to the most visible one take turns. */
const TOUCH_TIE = 0.05;
const THRESHOLDS = [0, 0.1, 0.25, 0.4, 0.6, 0.75, 0.9, 1];
/** On a touch screen, a film with sound narrower than this (or taller than
    the screen) plays full screen: in a phone's card (about 160 px wide) its
    captions are under 8 px tall. */
const FULL_BELOW = 320;

const FINE = "(hover: hover) and (pointer: fine)";
const REDUCED = "(prefers-reduced-motion: reduce)";

/** Full videos of every scope on the page, each with its way back to the poster:
    one plays with sound at a time. */
const fullUnits = new Map<Unit, () => void>();
/** Elements some running scope already looks after (nested scopes, Strict Mode). */
const claimed = new WeakSet<HTMLElement>();
/** Running scopes, so a second start on the same root does nothing. */
const running = new WeakMap<Element, () => void>();

function saveData(): boolean {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return connection?.saveData === true;
}

/** The start time in a source URL's media fragment (#t=3.2), or 0. */
function startAt(video: HTMLVideoElement): number {
  const match = /#t=(?:npt:)?([\d.]+)/.exec(video.currentSrc || video.querySelector("source")?.src || "");
  return match ? Number.parseFloat(match[1]) || 0 : 0;
}

export function startVideo(root: Element): () => void {
  if (running.has(root)) return () => {};

  const html = document.documentElement;
  const fine = window.matchMedia(FINE);
  const reduced = window.matchMedia(REDUCED);
  const autoplayOK = () => !reduced.matches && !saveData();
  const ptHold = () => {
    const pt = html.dataset.pt;
    return pt === "cover" || pt === "hold" || pt === "arrive";
  };

  const found = [
    ...(root.matches("[data-video]") ? [root as HTMLElement] : []),
    ...Array.from(root.querySelectorAll<HTMLElement>("[data-video]")),
  ].filter((el) => !claimed.has(el));

  const units: Unit[] = [];
  for (const el of found) {
    const mode = el.dataset.video as Mode;
    const video = el.querySelector("video");
    if (!video || (mode !== "view" && mode !== "hover" && mode !== "full")) continue;
    claimed.add(el);
    units.push({
      el,
      mode,
      video,
      host: el.closest<HTMLElement>("[data-video-host]") ?? el,
      ratio: 0,
      intent: "off",
      touched: false,
      armed: false,
      touch: el.dataset.videoTouch === "visible",
      wrapped: false,
      played: false,
      lastTime: 0,
      started: false,
      hadControls: video.controls,
      wentFull: false,
    });
  }

  const cleanups: (() => void)[] = [];
  const on = <K extends keyof HTMLElementEventMap>(
    target: HTMLElement,
    type: K,
    fn: (event: HTMLElementEventMap[K]) => void,
  ) => {
    target.addEventListener(type, fn);
    cleanups.push(() => target.removeEventListener(type, fn));
  };

  /* ---------- sources ---------- */

  const arm = (u: Unit) => {
    if (u.armed) return;
    u.armed = true;
    let named = false;
    for (const source of u.video.querySelectorAll<HTMLSourceElement>("source[data-src]")) {
      if (!source.getAttribute("src")) {
        source.src = source.dataset.src ?? "";
        named = true;
      }
    }
    if (u.video.dataset.src && !u.video.getAttribute("src")) {
      u.video.src = u.video.dataset.src;
      named = true;
    }
    u.video.preload = "auto";
    if (named) u.video.load();
  };

  /** Stop any download and forget the files we named (cleanup). */
  const disarm = (u: Unit) => {
    if (!u.armed) return;
    u.armed = false;
    let named = false;
    for (const source of u.video.querySelectorAll<HTMLSourceElement>("source[data-src]")) {
      if (source.getAttribute("src")) {
        source.removeAttribute("src");
        named = true;
      }
    }
    if (u.video.dataset.src && u.video.getAttribute("src")) {
      u.video.removeAttribute("src");
      named = true;
    }
    u.video.preload = "none";
    if (named) u.video.load();
  };

  /* ---------- the loops ---------- */

  const write = (u: Unit) => {
    if (u.mode !== "view") return;
    u.el.dataset.videoIntent = u.intent;
    for (const surface of u.el.querySelectorAll<HTMLElement>("[data-video-surface]")) {
      const label = surface.dataset.videoCursor;
      if (label && u.intent === "off") surface.dataset.cursor = label;
      else delete surface.dataset.cursor;
    }
  };

  const play = (u: Unit) => {
    const v = u.video;
    if (!v.paused) return;
    arm(u);
    v.muted = true;
    v.defaultMuted = true;
    v.playsInline = true;
    // Under reduced motion or Save-Data a film the visitor started plays once.
    v.loop = u.mode === "hover" || autoplayOK();
    const attempt = v.play();
    attempt?.catch((error: unknown) => {
      // Autoplay refused (iOS Low Power Mode, a browser setting): show Play.
      if (error instanceof DOMException && error.name === "NotAllowedError" && u.mode === "view") {
        u.intent = "off";
        write(u);
      }
    });
  };

  const pause = (u: Unit) => {
    if (!u.video.paused) u.video.pause();
  };

  const blocked = (u: Unit) => document.hidden || ptHold() || u.el.closest('[data-paused="true"]') !== null;
  const hostFree = (u: Unit) => u.host.dataset.videoFull !== "started";
  const keyboardIn = (host: HTMLElement) => {
    const active = document.activeElement;
    return active instanceof HTMLElement && host.contains(active) && active.matches(":focus-visible");
  };

  /* Touch screens: the most visible opted-in card plays, and cards just as
     visible take turns, one loop each; none while a video plays with sound. */
  let touchActive: Unit | null = null;
  const soundPlaying = () => [...fullUnits.keys()].some((f) => f.started && !f.video.paused);
  const pickTouch = () => {
    if (fine.matches || !autoplayOK() || soundPlaying()) {
      touchActive = null;
      return;
    }
    const candidates = units.filter(
      (u) => u.mode === "hover" && u.touch && !u.played && u.ratio >= TOUCH_MIN && !blocked(u) && hostFree(u),
    );
    if (!candidates.length) {
      touchActive = null;
      return;
    }
    const best = Math.max(...candidates.map((u) => u.ratio));
    const near = candidates.filter((u) => u.ratio >= best - TOUCH_TIE);
    const current = touchActive;
    if (current && near.includes(current)) {
      if (!current.wrapped || near.length === 1) {
        current.wrapped = false;
        return;
      }
      current.wrapped = false;
      touchActive = near[(near.indexOf(current) + 1) % near.length];
      return;
    }
    // Closest to the middle of the screen first, then page order.
    const middle = window.innerHeight / 2;
    const distance = (u: Unit) => {
      const r = u.el.getBoundingClientRect();
      return Math.abs(r.top + r.height / 2 - middle);
    };
    touchActive = near.reduce((a, b) => (distance(b) < distance(a) - 1 ? b : a));
  };

  const wants = (u: Unit): boolean => {
    if (u.mode === "view") {
      const onScreen = u.ratio >= VIEW_MIN || (u.touched && u.ratio > 0);
      return u.intent === "on" && onScreen && !blocked(u);
    }
    if (u.mode !== "hover" || blocked(u) || !autoplayOK() || !hostFree(u)) return false;
    if (fine.matches) return u.host.matches(":hover") || keyboardIn(u.host);
    return u === touchActive;
  };

  const evaluate = () => {
    pickTouch();
    for (const u of units) {
      if (u.mode === "full") {
        // A film with sound that has left the screen, or a hidden tab, pauses.
        if (u.started && !u.video.paused && (document.hidden || (u.ratio === 0 && document.fullscreenElement !== u.video)))
          pause(u);
        continue;
      }
      if (wants(u)) play(u);
      else pause(u);
    }
  };

  let frame = 0;
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(() => {
      frame = 0;
      evaluate();
    });
  };

  /* ---------- full videos ---------- */

  const startButtons = (u: Unit) =>
    Array.from(u.host.querySelectorAll<HTMLButtonElement>("[data-video-start]"));

  /** Touch screens: a film with sound too small to read goes full screen as it
      plays (from the card's button or its own controls, so within the tap). */
  const fullScreen = (u: Unit) => {
    const v = u.video;
    if (u.wentFull || fine.matches || document.fullscreenElement || typeof v.requestFullscreen !== "function") return;
    const box = v.getBoundingClientRect();
    if (box.width >= FULL_BELOW && box.height <= window.innerHeight) return;
    u.wentFull = true;
    v.requestFullscreen().catch(() => {
      u.wentFull = false;
    });
  };

  /** Leaves full screen if this video holds it; `then` runs once out (until
      then the rest of the page is inert, so it cannot take focus). */
  const leaveFullScreen = (v: HTMLVideoElement, then = () => {}) => {
    if (document.fullscreenElement === v) document.exitFullscreen().then(then, then);
    else then();
  };

  /** Back from the full screen we asked for (back gesture, exit button): the
      film waits in its card, paused, with its controls. */
  const onFullScreen = () => {
    for (const u of units) {
      if (!u.wentFull || document.fullscreenElement === u.video) continue;
      u.wentFull = false;
      if (u.started) pause(u);
    }
  };

  const reset = (u: Unit) => {
    const v = u.video;
    const hadFocus = document.activeElement === v;
    if (!v.paused) v.pause();
    v.controls = false;
    v.preload = "none";
    u.started = false;
    delete u.host.dataset.videoFull;
    u.el.dataset.videoState = "ready";
    // Back to the poster; nothing downloads until it is started again.
    v.load();
    leaveFullScreen(v, () => {
      if (hadFocus) startButtons(u)[0]?.focus({ preventScroll: true });
    });
  };

  const start = (u: Unit) => {
    for (const [other, putBack] of fullUnits) if (other !== u && other.started) putBack();
    const v = u.video;
    u.started = true;
    u.host.dataset.videoFull = "started";
    u.el.dataset.videoState = "started";
    v.controls = true;
    v.muted = false;
    v.preload = "auto";
    v.play()?.catch(() => {});
    v.focus({ preventScroll: true });
    evaluate();
  };

  /* ---------- wiring ---------- */

  for (const u of units) {
    const v = u.video;
    if (u.mode === "full") {
      v.controls = false;
      u.el.dataset.videoState = "ready";
      fullUnits.set(u, () => reset(u));
      for (const button of startButtons(u)) on(button, "click", () => start(u));
      on(v, "ended", () => reset(u));
      on(v, "play", () => {
        if (u.started) fullScreen(u);
        // Previews that play by themselves (touch) wait while this one plays with sound.
        schedule();
      });
      on(v, "pause", schedule);
      continue;
    }

    on(v, "playing", () => {
      u.el.dataset.videoState = "playing";
    });
    const idle = () => {
      u.el.dataset.videoState = "idle";
    };
    on(v, "pause", idle);
    on(v, "emptied", idle);

    if (u.mode === "view") {
      // The visitor's own controls replace the native ones.
      v.controls = false;
      u.intent = autoplayOK() ? "on" : "off";
      write(u);
      const toggle = () => {
        u.touched = true;
        u.intent = u.intent === "on" ? "off" : "on";
        write(u);
        evaluate(); // inside the click, so play() counts as the visitor's own
      };
      for (const button of u.el.querySelectorAll<HTMLElement>("[data-video-toggle]")) on(button, "click", toggle);
      for (const surface of u.el.querySelectorAll<HTMLElement>("[data-video-surface]")) on(surface, "click", toggle);
      on(v, "ended", () => {
        // Played once (reduced motion): back to the poster's frame, ready to play again.
        u.intent = "off";
        write(u);
        v.currentTime = startAt(v);
      });
    } else {
      // Hover previews: the host's pointer and focus decide.
      const host = u.host;
      on(host, "pointerenter", schedule);
      on(host, "pointerleave", schedule);
      on(host, "focusin", schedule);
      on(host, "focusout", schedule);
      if (u.touch) {
        on(v, "timeupdate", () => {
          if (v.currentTime + 0.25 < u.lastTime && u === touchActive) {
            u.wrapped = true;
            u.played = true;
            schedule();
          }
          u.lastTime = v.currentTime;
        });
      }
    }
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const u = units.find((unit) => unit.el === entry.target);
        if (!u) continue;
        u.ratio = entry.isIntersecting ? entry.intersectionRatio : 0;
        // Every touch card has left the screen: the next visit gets a round again.
        if (units.every((t) => !t.touch || t.ratio === 0)) for (const t of units) t.played = false;
        // A film about to come on screen starts buffering (it is going to play).
        if (u.mode === "view" && u.intent === "on" && u.ratio > 0) arm(u);
      }
      evaluate();
    },
    { threshold: THRESHOLDS },
  );
  for (const u of units) observer.observe(u.el);

  // 8.bit.money's Pause button (data-paused on the page) stops the loops too.
  const pausers = new Set<Element>();
  for (const u of units) {
    const pauser = u.el.closest("[data-paused]");
    if (pauser) pausers.add(pauser);
  }
  const mutations = new MutationObserver(schedule);
  for (const pauser of pausers) mutations.observe(pauser, { attributes: true, attributeFilter: ["data-paused"] });

  const onPrefs = () => {
    for (const u of units) {
      if (u.mode !== "view" || u.touched) continue;
      u.intent = autoplayOK() ? "on" : "off";
      write(u);
    }
    evaluate();
  };
  reduced.addEventListener("change", onPrefs);
  fine.addEventListener("change", schedule);
  document.addEventListener("visibilitychange", evaluate);
  document.addEventListener("fullscreenchange", onFullScreen);
  window.addEventListener(PT_REVEAL_EVENT, schedule);

  evaluate();

  const cleanup = () => {
    running.delete(root);
    cancelAnimationFrame(frame);
    observer.disconnect();
    mutations.disconnect();
    reduced.removeEventListener("change", onPrefs);
    fine.removeEventListener("change", schedule);
    document.removeEventListener("visibilitychange", evaluate);
    document.removeEventListener("fullscreenchange", onFullScreen);
    window.removeEventListener(PT_REVEAL_EVENT, schedule);
    for (const off of cleanups) off();
    for (const u of units) {
      claimed.delete(u.el);
      const v = u.video;
      if (!v.paused) v.pause();
      if (u.mode === "full") {
        fullUnits.delete(u);
        leaveFullScreen(v);
        u.started = false;
        u.wentFull = false;
        delete u.host.dataset.videoFull;
        v.controls = u.hadControls;
      } else {
        disarm(u);
        if (u.mode === "view") v.controls = u.hadControls;
      }
      delete u.el.dataset.videoState;
      delete u.el.dataset.videoIntent;
      for (const surface of u.el.querySelectorAll<HTMLElement>("[data-video-surface]")) delete surface.dataset.cursor;
    }
  };
  running.set(root, cleanup);
  return cleanup;
}
