"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import "./cursor.css";

type CursorModule = typeof import("./dom/cursor");

const FINE = "(hover: hover) and (pointer: fine)";
const REDUCED = "(prefers-reduced-motion: reduce)";

/** dom/cursor.ts, fetched the first time a mouse or trackpad (with motion allowed) is there. */
let cursorModule: Promise<CursorModule> | null = null;

/**
 * The custom cursor and the pointer effects (data-tilt, data-magnetic,
 * data-spotlight, data-cursor, data-cursor-snap), for mouse and trackpad
 * users. The behaviour lives in dom/cursor.ts (no React, so a plain-HTML page
 * can run it too) and its look in cursor.css; tilt, magnetic and spotlight
 * are styled in src/app/motion.css. The script is only downloaded where it
 * can run: touch screens and reduced motion never fetch it, and keyboard use
 * is untouched.
 */
export function CursorFx() {
  const pathname = usePathname();

  useEffect(() => {
    const fine = window.matchMedia(FINE);
    const reduced = window.matchMedia(REDUCED);
    let stop: (() => void) | null = null;
    let live = true;
    // Once started, the module follows these settings itself.
    const want = () => {
      if (stop || !fine.matches || reduced.matches) return;
      cursorModule ??= import("./dom/cursor");
      cursorModule
        .then((m) => {
          if (live && !stop) stop = m.startCursor();
        })
        .catch(() => {
          // Offline, say: the native cursor stays, and the next change of setting tries again.
          cursorModule = null;
        });
    };
    want();
    fine.addEventListener("change", want);
    reduced.addEventListener("change", want);
    return () => {
      live = false;
      fine.removeEventListener("change", want);
      reduced.removeEventListener("change", want);
      stop?.();
    };
  }, []);

  // A new page under a still pointer: drop the last page's effects and look again.
  useEffect(() => {
    cursorModule?.then((m) => m.refreshCursor()).catch(() => {});
  }, [pathname]);

  return null;
}
