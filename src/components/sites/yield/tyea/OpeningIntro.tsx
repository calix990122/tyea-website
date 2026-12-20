"use client";

import { useEffect } from "react";
import { consumeIntroSkip, INTRO_BOOT_FLAG, openingAllowed, startIntro } from "../motion/dom/intro";
import "./intro.css";

/**
 * Plays the opening of the home page (motion/dom/intro.ts) on the empty
 * screen RootDocument renders at the top of <body> ([data-intro-overlay],
 * outside every stacking context so it covers the header too), and lands
 * the logo on the hero logo marked [data-intro-target].
 *
 * On a full load the boot script in RootDocument has already decided, before
 * the page painted (it leaves INTRO_BOOT_FLAG on window): play if it set
 * <html data-intro="on">. Coming back from another page of the site (no
 * boot script ran for this page) it plays too, unless motion is reduced:
 * the screen fades in over the page transition's sheet. Not after a switch
 * of language to the other home page (INTRO_SKIP_KEY). Renders nothing.
 */
export function OpeningIntro() {
  useEffect(() => {
    const overlay = document.querySelector<HTMLElement>("[data-intro-overlay]");
    if (!overlay) return;
    const html = document.documentElement;
    const w = window as unknown as Record<string, unknown>;
    let fadeIn = false;
    if (w[INTRO_BOOT_FLAG]) {
      // this full load's boot script decided
      w[INTRO_BOOT_FLAG] = 0;
    } else if (consumeIntroSkip()) {
      // a language switch: the visitor has just seen the home page
    } else if (openingAllowed() && !html.dataset.intro) {
      html.dataset.intro = "on";
      fadeIn = true;
    }
    return startIntro(overlay, document.querySelector<SVGSVGElement>("[data-intro-target]"), fadeIn);
  }, []);

  return null;
}
