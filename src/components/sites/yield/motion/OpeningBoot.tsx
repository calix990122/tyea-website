import { openingBootScript } from "./dom/intro";

/**
 * Decides, before the page paints, whether a full load of the home page
 * opens with the logo's opening (motion/dom/intro.ts, tyea/OpeningIntro.tsx):
 * on the home page in either language, every time, never under reduced
 * motion or forced colours. It only sets <html data-intro> (and a flag for
 * OpeningIntro). Render it inside <body> right after PageTransitionBoot.
 */
export function OpeningBoot() {
  return (
    <script
      id="tyea-intro-boot"
      dangerouslySetInnerHTML={{ __html: openingBootScript(process.env.NEXT_PUBLIC_BASE_PATH ?? "") }}
    />
  );
}
