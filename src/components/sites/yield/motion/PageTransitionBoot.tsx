import { PT_BOOT_SCRIPT } from "./dom/transition";

/**
 * Opens a page covered by the transition's sheet when it was reached by a
 * transition that ended in a full page load (a switch of language), so the
 * sheet lifts off the new page instead of the page just appearing
 * (motion/dom/transition.ts). Render it inside <body>, right before
 * <PageTransition>: it has to run before anything is painted. It only sets an
 * attribute on <html>; without JavaScript, with reduced motion or on a plain
 * visit it does nothing.
 */
export function PageTransitionBoot() {
  return <script id="tyea-pt-boot" dangerouslySetInnerHTML={{ __html: PT_BOOT_SCRIPT }} />;
}
