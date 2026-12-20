/**
 * Scroll-scrubbed film, framework-free (the React wrapper is
 * home/a/FilmScrub.tsx; a plain-HTML preview can call startScrub(document.body)).
 *
 * YIELD's opening titles on the YIELD page: a tall section (CSS, film.module.css)
 * whose frame sticks to the screen while the page scrolls past; this maps how
 * far through the section the page is to the film's time. Scrolling down plays
 * the film forward frame by frame, scrolling up plays it backward. The film
 * follows the page with inertia (a critically damped spring, FOLLOW below), so
 * a flick keeps gliding and stops softly. The files are short-GOP encodes (a
 * key frame every 6 frames, public/sites/yield/video/yield-opening-scrub*.mp4),
 * so a seek to any frame costs at most six frames' decoding.
 *
 * While the section is pinned the film fills the screen and the fixed header
 * is slid away: this sets data-film-pinned on <html> (globals.css, .y-masthead).
 *
 * Markup, by data attribute:
 *
 *   data-scrub                 The tall wrapper (the one that is pinned). Holds a
 *                              <video> with the plain files in <source>s (what
 *                              works without JavaScript) and, on the <video>,
 *                              data-scrub-src / data-scrub-src-small (the scrub
 *                              encodes: 1920 wide, and 1280 wide for screens up to
 *                              40rem).
 *   data-scrub-surface         Optional. Under reduced motion a click on it plays
 *                              and pauses the film; data-video-cursor on it is the
 *                              cursor label while paused.
 *   data-scrub-toggle          The Play / Pause button of the fallback mode. Its two
 *                              labels carry data-video-when="on" ("Pause") and "off"
 *                              ("Play"), as ui/video.css expects.
 *
 * Written back: data-scrub-state on the wrapper ("scrub" | "play"; nothing
 * before this runs and without JavaScript), --scrub (0 → 1, how far through the
 * wrapper the page is) while scrubbing, and data-video-intent ("on" | "off") in
 * the fallback mode.
 *
 * Two modes:
 *   scrub  Motion is allowed, Data Saver is off and the CSS has pinned the
 *          section (it sets --scrub-pinned: 1 on the wrapper; it does not on a
 *          short landscape screen). The video's own controls are taken away; its
 *          file is named only once the section is within a screen and a half of
 *          the screen. A frame loop runs only while the section is within a
 *          screen of the screen and the film has not caught up with the page.
 *   play   Everything else (reduced motion, Data Saver, not pinned, a file that
 *          will not load): the section is not tall; the poster waits for the
 *          Play button (or a click on the film), the film plays once from the
 *          poster's frame and has a Pause button (WCAG 2.2.2).
 *
 * Without JavaScript nothing here runs: a plain <video controls
 * preload="none" poster>.
 */

const REDUCED = "(prefers-reduced-motion: reduce)";
const PHONE = "(max-width: 40rem)";

/** Part of the scroll, at each end of the section, that holds the first and the last frame. */
const HOLD_IN = 0.03;
const HOLD_OUT = 0.04;
/**
 * The film follows the page like a heavy object: a critically damped spring
 * with this smooth time (s), about how long it takes to settle on a target.
 * Unlike an exponential follow it eases in as well as out, so a flick keeps
 * gliding and stops softly. (The page itself already glides: Lenis, touch momentum.)
 */
const FOLLOW = 0.4;
/** The film's frame rate: the controller shows whole frames, so it only seeks when the frame changes. */
const FPS = 30;
/** The file is fetched, and the loop runs, within this distance of the screen. */
const LOAD_MARGIN = "150% 0px 150% 0px";
const RUN_MARGIN = "100% 0px 100% 0px";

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

function setupScene(el: HTMLElement): () => void {
  const video = el.querySelector("video");
  if (!video) return () => {};
  const reduced = window.matchMedia(REDUCED);
  const phone = window.matchMedia(PHONE);
  const hadControls = video.controls;
  const surface = el.querySelector<HTMLElement>("[data-scrub-surface]");

  const pinned = () => getComputedStyle(el).getPropertyValue("--scrub-pinned").trim() === "1";
  /** The scrub file would not play: the plain film for good. */
  let failed = false;
  const wanted = (): "scrub" | "play" =>
    !failed && !reduced.matches && !saveData() && pinned() ? "scrub" : "play";

  let mode: "scrub" | "play" | null = null;
  let stop = () => {};

  /* ---------- play: the poster, a Play button, the film once ---------- */

  const playMode = (): (() => void) => {
    const off: (() => void)[] = [];
    const on = <T extends EventTarget>(target: T, type: string, fn: EventListener) => {
      target.addEventListener(type, fn);
      off.push(() => target.removeEventListener(type, fn));
    };
    el.dataset.scrubState = "play";
    video.controls = false;
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.loop = false;

    const write = (intent: "on" | "off") => {
      el.dataset.videoIntent = intent;
      const label = surface?.dataset.videoCursor;
      if (surface && label && intent === "off") surface.dataset.cursor = label;
      else if (surface) delete surface.dataset.cursor;
    };
    write("off");

    const toggle = () => {
      if (video.paused) {
        video.preload = "auto";
        write("on");
        video.play()?.catch(() => write("off"));
      } else {
        video.pause();
        write("off");
      }
    };
    for (const button of el.querySelectorAll<HTMLElement>("[data-scrub-toggle]")) on(button, "click", toggle);
    if (surface) on(surface, "click", toggle);
    on(video, "ended", () => {
      // Played once: back to the poster's frame, ready to play again.
      write("off");
      video.currentTime = startAt(video);
    });

    // A film that has left the screen waits (and shows Play).
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting && !video.paused) {
          video.pause();
          write("off");
        }
      }
    });
    io.observe(video);
    const hidden = () => {
      if (document.hidden && !video.paused) {
        video.pause();
        write("off");
      }
    };
    on(document, "visibilitychange", hidden);

    return () => {
      io.disconnect();
      for (const fn of off) fn();
      if (!video.paused) video.pause();
      delete el.dataset.videoIntent;
      if (surface) delete surface.dataset.cursor;
    };
  };

  /* ---------- scrub: the page's scroll sets the film's time ---------- */

  const scrubMode = (): (() => void) => {
    el.dataset.scrubState = "scrub";
    video.controls = false;
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.loop = false;
    video.preload = "none";

    let loaded = false;
    let ready = false;
    let near = false;
    let frame = 0;
    let last = 0;
    /** The film's time (s) as the spring has it, how fast it is moving (s per s), and the frame last asked of the player. */
    let cur = 0;
    let vel = 0;
    let shown = -1;
    let written = "";
    let first = true;

    const duration = () => (Number.isFinite(video.duration) ? video.duration : 0);
    const lastFrame = () => Math.max(0, Math.round(duration() * FPS) - 1);
    const frameAt = (t: number) => Math.min(lastFrame(), Math.max(0, Math.floor(t * FPS + 1e-6)));

    const progress = () => {
      const rect = el.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      const raw = travel > 0 ? -rect.top / travel : rect.top < 0 ? 1 : 0;
      return Math.min(1, Math.max(0, raw));
    };
    const timeAt = (p: number) => {
      const span = 1 - HOLD_IN - HOLD_OUT;
      const k = Math.min(1, Math.max(0, (p - HOLD_IN) / span));
      return k * duration();
    };

    /* The header slides away while the film fills the screen: from the moment
       its top edge reaches the header until it has all but left. */
    let pinnedNow = false;
    let pinFrame = 0;
    const mast = () => document.querySelector<HTMLElement>(".y-masthead");
    const writePinned = () => {
      pinFrame = 0;
      const rect = el.getBoundingClientRect();
      const bar = mast()?.offsetHeight ?? 0;
      const on = rect.top <= bar && rect.bottom > bar;
      if (on === pinnedNow) return;
      pinnedNow = on;
      if (on) document.documentElement.dataset.filmPinned = "";
      else delete document.documentElement.dataset.filmPinned;
    };
    const queuePinned = () => {
      if (!pinFrame) pinFrame = requestAnimationFrame(writePinned);
    };

    const load = () => {
      if (loaded) return;
      loaded = true;
      const named = phone.matches ? video.dataset.scrubSrcSmall : video.dataset.scrubSrc;
      if (!named) {
        onError();
        return;
      }
      video.src = named;
      video.preload = "auto";
      video.load();
    };

    /** A critically damped spring (Unity's SmoothDamp): eases in, glides, eases out, never overshoots. */
    const follow = (target: number, dt: number) => {
      const omega = 2 / FOLLOW;
      const x = omega * dt;
      const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
      const delta = cur - target;
      const temp = (vel + omega * delta) * dt;
      vel = (vel - omega * temp) * decay;
      cur = target + (delta + temp) * decay;
    };

    const tick = (now: number) => {
      frame = 0;
      if (!near || !ready) return;
      const p = progress();
      const text = p.toFixed(4);
      if (text !== written) {
        written = text;
        el.style.setProperty("--scrub", text);
      }
      const target = timeAt(p);
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      if (first) {
        // First frame after the file is ready: show where the page is, no tween.
        first = false;
        cur = target;
        vel = 0;
      } else {
        follow(target, dt);
        // Close enough and barely moving: arrive, so the loop can sleep.
        if (Math.abs(target - cur) < 0.004 && Math.abs(vel) < 0.02) {
          cur = target;
          vel = 0;
        }
      }
      // Whole frames only, and only when the frame changes; never a seek on top of an unfinished one.
      const want = frameAt(cur);
      if (!video.seeking && want !== shown) {
        shown = want;
        video.currentTime = (want + 0.5) / FPS;
      }
      if (cur !== target || vel !== 0 || shown !== frameAt(cur) || video.seeking) {
        frame = requestAnimationFrame(tick);
      } else {
        last = 0;
      }
    };
    const wake = () => {
      queuePinned();
      if (near && ready && !frame) frame = requestAnimationFrame(tick);
    };

    const onMeta = () => {
      ready = true;
      wake();
    };
    const onSeeked = wake;
    const onError = () => {
      // The scrub file will not play: the plain film takes over.
      failed = true;
      apply();
    };
    video.addEventListener("loadedmetadata", onMeta);
    video.addEventListener("seeked", onSeeked);
    video.addEventListener("error", onError);
    if (video.readyState >= 1 && video.currentSrc) onMeta();

    const ioLoad = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) load();
      },
      { rootMargin: LOAD_MARGIN },
    );
    const ioRun = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) near = entry.isIntersecting;
        if (near) wake();
      },
      { rootMargin: RUN_MARGIN },
    );
    ioLoad.observe(el);
    ioRun.observe(el);
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);

    queuePinned();

    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(pinFrame);
      delete document.documentElement.dataset.filmPinned;
      ioLoad.disconnect();
      ioRun.disconnect();
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
      video.removeEventListener("loadedmetadata", onMeta);
      video.removeEventListener("seeked", onSeeked);
      video.removeEventListener("error", onError);
      el.style.removeProperty("--scrub");
      if (loaded) {
        // Back to the plain files in <source> (and the poster).
        video.removeAttribute("src");
        video.preload = "none";
        video.load();
      }
    };
  };

  /* ---------- choosing ---------- */

  const apply = () => {
    const next = wanted();
    if (next === mode) return;
    stop();
    mode = next;
    stop = next === "scrub" ? scrubMode() : playMode();
  };

  let resizeFrame = 0;
  const onResize = () => {
    if (!resizeFrame)
      resizeFrame = requestAnimationFrame(() => {
        resizeFrame = 0;
        apply();
      });
  };
  reduced.addEventListener("change", onResize);
  window.addEventListener("resize", onResize);
  apply();

  return () => {
    cancelAnimationFrame(resizeFrame);
    reduced.removeEventListener("change", onResize);
    window.removeEventListener("resize", onResize);
    stop();
    mode = null;
    delete el.dataset.scrubState;
    video.controls = hadControls;
  };
}

export function startScrub(root: Element): () => void {
  if (running.has(root)) return () => {};
  const scenes = [
    ...(root.matches("[data-scrub]") ? [root as HTMLElement] : []),
    ...Array.from(root.querySelectorAll<HTMLElement>("[data-scrub]")),
  ];
  const cleanups = scenes.map(setupScene);
  const cleanup = () => {
    running.delete(root);
    for (const fn of cleanups) fn();
  };
  running.set(root, cleanup);
  return cleanup;
}
