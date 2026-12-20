/**
 * Page transition, framework-free (the React wrapper is PageTransition.tsx;
 * a plain-HTML preview can call startPageTransition with location.assign).
 *
 * Reference: on every click the reference site wipes a sheet over the page,
 * names the page it is going to, then lets the new page rise out from under
 * it. Here: a click on a link to another page of the site lowers a sheet
 * (espresso, or the 8.bit.money night sky, stepped like a game, when the
 * link goes there) with the destination's name on it. Once the sheet covers
 * the screen the site navigates; when the new page is in place the sheet
 * lifts and the new page's own load-in (its headline rising out of its
 * masks) plays as it is uncovered.
 *
 * The phases are written to <html data-pt>: "cover" while the sheet comes
 * down, "hold" while the screen is covered and the next page loads, "reveal"
 * while it lifts. transition.css draws the sheet from that attribute and
 * holds the new page's CSS animations still until "reveal", so they are not
 * spent under the sheet. RevealObserver keeps the new page's first screen of
 * scroll reveals back until the "tyea:pt-reveal" event.
 *
 * A transition that ends in a full page load (a switch of language, which
 * changes the root layout, or the plain-HTML preview) carries over:
 * PT_BOOT_SCRIPT, at the top of the next page's <body>, starts that page
 * covered ("arrive", its own name already on the sheet) and lifts the sheet
 * as soon as the page has been read.
 *
 * Left alone, so the browser does what it always does: modified clicks
 * (new tab or window), other buttons, target="_blank", downloads, links to
 * other sites or to files, links to the page you are on (including #hash
 * and ?query links), links inside [data-no-transition], prefers-reduced-motion,
 * and clicks some other handler already took care of (defaultPrevented).
 */

export type TransitionLabel = {
  /** Small line above the title, e.g. "TYEA". */
  eyebrow: string;
  /** The destination's name, e.g. "YIELD" or "About". */
  title: string;
  /** The title's language, as an html lang code ("en", "zh-Hant-TW"). */
  lang: string;
  /** "px": the 8.bit.money look (night sky, stepped motion). */
  tone: "brand" | "px";
};

export type PageTransitionOptions = {
  /** Go to `href` (a site path without the deploy basePath, with search and hash). */
  navigate: (href: string) => void;
  /** Warm the next page while the sheet comes down. */
  prefetch?: (href: string) => void;
  /** What to write on the sheet for a destination path (without basePath, trailing slash). */
  labelFor: (path: string) => TransitionLabel;
  /** The deploy basePath ("" or e.g. "/yield-site"). */
  basePath?: string;
};

export type PageTransitionHandle = {
  /** The router has put the new page in place (call it after each route change). */
  arrived: () => void;
  cleanup: () => void;
};

type Phase = "idle" | "cover" | "hold" | "reveal" | "arrive";

/** Longest the sheet waits for the next page before falling back to a full page load. */
const NAV_TIMEOUT = 4500;
/** The covered screen stays at least this long, so the name on the sheet can be read. */
const MIN_HOLD = 150;
/** Fallbacks in case an animationend never arrives (tab in the background, CSS missing). */
const COVER_FALLBACK = 1100;
const REVEAL_FALLBACK = 1500;
/** A page loaded this soon after a transition began navigating starts covered. */
const FLAG_TTL = 8000;
/** How long an arriving page stays covered once it has been read. */
const ARRIVE_HOLD = 80;

export const PT_REVEAL_EVENT = "tyea:pt-reveal";
/**
 * sessionStorage key: the time a transition handed over to the next page.
 * Where storage is blocked (a sandboxed frame), window.name carries
 * "tyea:pt:<time>" instead; the next page clears it.
 */
export const PT_FLAG = "tyea:pt";

/**
 * Inline script for the top of <body>, before the sheet's markup (see
 * PageTransition.tsx). After a transition that ended in a full page load it
 * sets <html data-pt="arrive"> before anything is painted, so the page opens
 * covered; once the document has been read it moves to "reveal" (and sends
 * PT_REVEAL_EVENT), and clears the attribute itself if nothing else does.
 * Reduced motion, a stale or missing flag: it does nothing.
 */
export const PT_BOOT_SCRIPT = `(function(){try{var k=${JSON.stringify(PT_FLAG)},t=0;try{t=+sessionStorage.getItem(k);sessionStorage.removeItem(k)}catch(e){}if(window.name.indexOf(k+":")===0){t=t||+window.name.slice(k.length+1);window.name=""}if(!t||Date.now()-t>${FLAG_TTL}||matchMedia("(prefers-reduced-motion: reduce)").matches)return;var h=document.documentElement;function lift(){setTimeout(function(){requestAnimationFrame(function(){requestAnimationFrame(function(){if(h.getAttribute("data-pt")!=="arrive")return;h.setAttribute("data-pt","reveal");dispatchEvent(new Event(${JSON.stringify(PT_REVEAL_EVENT)}));setTimeout(function(){if(h.getAttribute("data-pt")==="reveal")h.removeAttribute("data-pt")},${REVEAL_FALLBACK})})})},${ARRIVE_HOLD})}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",lift,{once:true});else lift();h.setAttribute("data-pt","arrive")}catch(e){}})();`;

type LenisLike = { lock?: () => void; unlock?: () => void; reset?: () => void };

/** Leave (a time) or take back (null) the note PT_BOOT_SCRIPT looks for on the next page. */
function handOver(stamp: string | null) {
  try {
    if (stamp) sessionStorage.setItem(PT_FLAG, stamp);
    else sessionStorage.removeItem(PT_FLAG);
    return;
  } catch {
    // Storage blocked (a sandboxed frame): window.name survives the navigation instead.
  }
  if (stamp) window.name = `${PT_FLAG}:${stamp}`;
  else if (window.name.startsWith(`${PT_FLAG}:`)) window.name = "";
}

function lenis(): LenisLike | undefined {
  return (window as unknown as { __tyeaLenis?: LenisLike }).__tyeaLenis;
}

/** "/about/index.html" and "/about" both become "/about/". */
function cleanPath(pathname: string): string {
  const p = pathname.replace(/\/index\.html?$/i, "/").replace(/\/{2,}/g, "/");
  return p.endsWith("/") ? p : `${p}/`;
}

export function startPageTransition(options: PageTransitionOptions): PageTransitionHandle {
  const html = document.documentElement;
  const overlay = document.querySelector<HTMLElement>("[data-pt-overlay]");
  const basePath = (options.basePath ?? "").replace(/\/+$/, "");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  type Destination = { path: string; href: string; toTop: boolean };

  let target = "";
  let holdStart = 0;
  let scrollToTop = true;
  /** A click made while the sheet was lifting: it runs once the sheet is up. */
  let queued: Destination | null = null;
  /** True from a cover this controller started until its reveal ends. */
  let owned = false;
  const timers = new Set<number>();
  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
  };
  const clearTimers = () => {
    timers.forEach((id) => window.clearTimeout(id));
    timers.clear();
  };

  // The phase lives on <html data-pt>: the boot script of a full page load writes it too.
  const phase = (): Phase => (html.dataset.pt as Phase | undefined) ?? "idle";
  const setPhase = (next: Phase) => {
    if (next === "idle") delete html.dataset.pt;
    else html.dataset.pt = next;
  };

  const writeLabel = (path: string) => {
    if (!overlay) return;
    const label = options.labelFor(path);
    overlay.dataset.ptTone = label.tone;
    const eyebrow = overlay.querySelector<HTMLElement>("[data-pt-eyebrow]");
    const title = overlay.querySelector<HTMLElement>("[data-pt-title]");
    if (eyebrow) eyebrow.textContent = label.eyebrow;
    if (title) {
      title.textContent = label.title;
      title.lang = label.lang;
    }
  };

  /** Where a click on a link goes, or null if the transition should stay out of it. */
  const destination = (event: MouseEvent): Destination | null => {
    if (event.defaultPrevented || event.button !== 0) return null;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
    const start = event.target instanceof Element ? event.target : null;
    const link = start?.closest<HTMLAnchorElement>("a[href]");
    if (!link || link.closest("[data-no-transition]")) return null;
    if (link.target && link.target !== "_self") return null;
    if (link.hasAttribute("download")) return null;
    const url = new URL(link.href, window.location.href);
    if (url.origin !== window.location.origin) return null;
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    // Files (a PDF, an image) are not pages.
    if (/\.[a-z0-9]{2,5}$/i.test(url.pathname) && !/\.html?$/i.test(url.pathname)) return null;
    const there = cleanPath(url.pathname);
    // The page you are on: a #hash or ?query link stays with the browser and the page's own code.
    if (there === cleanPath(window.location.pathname)) return null;
    if (basePath && !there.startsWith(`${basePath}/`)) return null;
    // The href keeps the address the link asked for ("/about/index.html" in a plain-HTML preview).
    const asked = basePath ? url.pathname.slice(basePath.length) || "/" : url.pathname;
    return {
      path: basePath ? there.slice(basePath.length) : there,
      href: `${asked}${url.search}${url.hash}`,
      toTop: !url.hash,
    };
  };

  const start = (dest: Destination) => {
    clearTimers();
    owned = true;
    target = dest.href;
    scrollToTop = dest.toTop;
    writeLabel(dest.path);
    options.prefetch?.(target);
    const l = lenis();
    l?.reset?.();
    l?.lock?.();
    setPhase("cover");
    later(held, COVER_FALLBACK);
  };

  const onClick = (event: MouseEvent) => {
    if (reduced.matches) return;
    const dest = destination(event);
    if (!dest) return;
    event.preventDefault();
    const now = phase();
    if (now === "idle") start(dest);
    else if (now === "reveal") {
      // The sheet is on its way up: go as soon as it is.
      queued = dest;
      later(finish, REVEAL_FALLBACK);
    }
    // "cover", "hold", "arrive": the first click wins.
  };

  const held = () => {
    if (phase() !== "cover") return;
    clearTimers();
    setPhase("hold");
    holdStart = performance.now();
    // If this ends in a full page load, the next page starts covered (PT_BOOT_SCRIPT).
    handOver(String(Date.now()));
    const href = target;
    options.navigate(href);
    // A soft navigation that never lands (offline, a missing payload): load the page the old way.
    later(() => {
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- the fallback when the router's soft navigation never lands
      if (phase() === "hold") window.location.assign(`${basePath}${href}`);
    }, NAV_TIMEOUT);
  };

  const arrived = () => {
    const now = phase();
    if (now !== "hold" && now !== "cover") return;
    clearTimers();
    handOver(null);
    lenis()?.reset?.();
    if (scrollToTop) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    const wait = Math.max(0, MIN_HOLD - (performance.now() - holdStart));
    later(() => {
      // Two frames: the new page has painted under the sheet before it lifts.
      requestAnimationFrame(() => requestAnimationFrame(reveal));
    }, wait);
  };

  const reveal = () => {
    const now = phase();
    if (now !== "hold" && now !== "cover") return;
    setPhase("reveal");
    lenis()?.unlock?.();
    window.dispatchEvent(new Event(PT_REVEAL_EVENT));
    later(finish, REVEAL_FALLBACK);
  };

  const finish = () => {
    const now = phase();
    // A newer transition is under way (or a page is still arriving).
    if (now !== "reveal" && now !== "idle") return;
    clearTimers();
    owned = false;
    lenis()?.unlock?.();
    if (now === "reveal") setPhase("idle");
    const next = queued;
    queued = null;
    if (next) start(next);
  };

  const onAnimationEnd = (event: AnimationEvent) => {
    if (event.target !== overlay) return;
    if (event.animationName === "pt-cover") held();
    else if (event.animationName === "pt-reveal") finish();
  };

  // Back to this page from the back/forward cache (it left with a full page
  // load, e.g. a switch of language): lift the sheet it left under.
  const onPageShow = (event: PageTransitionEvent) => {
    if (!event.persisted) return;
    const now = phase();
    if (now === "cover" || now === "hold") reveal();
    else if (now === "reveal") finish();
  };

  document.addEventListener("click", onClick, true);
  overlay?.addEventListener("animationend", onAnimationEnd);
  window.addEventListener("pageshow", onPageShow);

  return {
    arrived,
    cleanup() {
      document.removeEventListener("click", onClick, true);
      overlay?.removeEventListener("animationend", onAnimationEnd);
      window.removeEventListener("pageshow", onPageShow);
      clearTimers();
      queued = null;
      // Only undo a transition this controller started (the boot script owns "arrive").
      if (owned) {
        owned = false;
        lenis()?.unlock?.();
        setPhase("idle");
      }
    },
  };
}
