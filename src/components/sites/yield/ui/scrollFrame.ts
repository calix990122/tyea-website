/**
 * One shared frame loop for the small scroll-linked scripts that write a CSS
 * variable from where an element is (ScrollVar, useScrollProgress, LitText,
 * StackedCards). Each used to listen for scroll and read its own
 * getBoundingClientRect in a frame of its own: with a handful on a page that
 * was five to eight reads in every scrolling frame, each one forcing the
 * style and layout the writes before it had dirtied, for elements that were
 * screens away from view.
 *
 * Now there is one scroll listener and one requestAnimationFrame. A tracked
 * element is only looked at while it is within a screen of the viewport
 * (one IntersectionObserver); when it leaves it gets one last look, so the
 * variable rests at its end value. In a frame every `read` runs first, then
 * every `apply` it returned, so the frame has a single layout read phase.
 *
 * `read` returns the function that writes (or nothing, when there is
 * nothing to write); it never writes itself.
 */

type Read = () => (() => void) | void;

type Entry = { el: Element; read: Read; near: boolean };

const entries = new Set<Entry>();
let observer: IntersectionObserver | null = null;
let frame = 0;
let listening = false;
const pending = new Set<Entry>();

function run() {
  frame = 0;
  const writes: (() => void)[] = [];
  for (const entry of pending) {
    if (!entries.has(entry)) continue;
    const write = entry.read();
    if (write) writes.push(write);
  }
  pending.clear();
  for (const write of writes) write();
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(run);
}

function onScroll() {
  for (const entry of entries) if (entry.near) pending.add(entry);
  if (pending.size) schedule();
}

function onResize() {
  for (const entry of entries) pending.add(entry);
  schedule();
}

function watch() {
  if (listening) return;
  listening = true;
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);
  observer = new IntersectionObserver(
    (changes) => {
      for (const change of changes) {
        const entry = lookup.get(change.target);
        if (!entry) continue;
        const was = entry.near;
        entry.near = change.isIntersecting;
        // coming near: catch up now; leaving: one last look, to rest at the end
        if (was !== entry.near) pending.add(entry);
      }
      if (pending.size) schedule();
    },
    { rootMargin: "100% 0px 100% 0px" },
  );
}

function unwatch() {
  if (!listening || entries.size) return;
  listening = false;
  window.removeEventListener("scroll", onScroll);
  window.removeEventListener("resize", onResize);
  observer?.disconnect();
  observer = null;
  if (frame) cancelAnimationFrame(frame);
  frame = 0;
  pending.clear();
}

const lookup = new WeakMap<Element, Entry>();

/**
 * Look at `el` (through `read`) on first sight, whenever the page scrolls
 * while it is within a screen of the viewport, on resize, and once more as it
 * leaves. Returns the stop function.
 */
export function trackScroll(el: Element, read: Read): () => void {
  watch();
  const entry: Entry = { el, read, near: false };
  entries.add(entry);
  lookup.set(el, entry);
  observer?.observe(el);
  // the first look, before the observer reports
  pending.add(entry);
  schedule();
  return () => {
    entries.delete(entry);
    pending.delete(entry);
    lookup.delete(el);
    observer?.unobserve(el);
    unwatch();
  };
}
