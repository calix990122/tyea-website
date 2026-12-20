import { LOGO_ORANGE, WORDMARK } from "../chrome/logoPaths";

/**
 * The home hero's big TYEA logo. The opening (OpeningIntro,
 * motion/dom/intro.ts) builds the logo in the middle of the screen and lands
 * it here ([data-intro-target]); without JavaScript or under reduced motion
 * it is simply there.
 * Decorative: the heading's text says "TYEA" for screen readers.
 */
export function HeroLogo() {
  return (
    <svg
      data-intro-target=""
      viewBox={`0 0 ${WORDMARK.w} ${WORDMARK.h}`}
      aria-hidden="true"
      focusable="false"
      className="block h-auto w-full overflow-visible"
    >
      <path fill="currentColor" d={WORDMARK.ink} />
      <path fill={LOGO_ORANGE} d={WORDMARK.bars} />
    </svg>
  );
}
