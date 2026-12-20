import { Silkscreen } from "next/font/google";

/**
 * The one exception to the three brand typefaces: a pixel font, allowed by
 * the brief for 8.bit.money's titles, labels and buttons (never body text).
 * Latin only (Chinese falls back to Noto Sans TC). Only the 8.bit.money page
 * imports it, so no other page downloads it. `variable` sets --font-pixel on
 * the page, for its CSS module.
 *
 * Regular weight only: Silkscreen's bold fills in W and M at large sizes, and
 * the page's hard shadows and outlines already give the weight. Pixel text sets
 * `font-synthesis: none`, so a bold request stays crisp in Latin while the
 * Chinese in the same label still gets Noto Sans TC's real bold.
 */
export const pixelFont = Silkscreen({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-pixel",
});
