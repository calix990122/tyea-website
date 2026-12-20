import { Inter, Space_Grotesk } from "next/font/google";
import "./fonts/noto-tc.css";

/*
 * The only three typefaces allowed by the brand brief, all served by the site
 * itself (no request to Google from the visitor's browser).
 *
 * Space Grotesk and Inter: next/font downloads their Latin files at build time.
 *
 * Noto Sans TC (Chinese): one file with only the characters the site uses,
 * made by scripts/subset-noto.mjs before every `npm run dev` and `npm run build`.
 * fonts/noto-tc.css declares it and sets --font-noto-tc. NotoTcActivation,
 * rendered first in <body>, holds it back until the page has loaded, so it
 * never slows the first view.
 */
export const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export { NotoTcActivation } from "./fonts/NotoTcActivation";

/** Class names for <html>: they define --font-space-grotesk and --font-inter (noto-tc.css defines --font-noto-tc). */
export const fontVariables = `${spaceGrotesk.variable} ${inter.variable}`;
