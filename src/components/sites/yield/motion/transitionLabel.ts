import type { CommonCopy } from "@/content/copy/common";
import { HTML_LANG, neutralPath, type Lang } from "@/lib/i18n";
import type { TransitionLabel } from "./dom/transition";

/** What the sheet says, per language: the page names from the menu and the tagline. */
export type TransitionLabels = Record<Lang, { nav: CommonCopy["nav"]; tagline: string }>;

/** The name written on the sheet for a page (paths as usePathname gives them, without basePath). */
export function transitionLabel(labels: TransitionLabels, pathname: string): TransitionLabel {
  const path = pathname.endsWith("/") ? pathname : `${pathname}/`;
  const lang: Lang = path === "/zh/" || path.startsWith("/zh/") ? "zh" : "en";
  const { nav, tagline } = labels[lang];
  const page = neutralPath(path);
  const label = (eyebrow: string, title: string, tone: TransitionLabel["tone"] = "brand"): TransitionLabel => ({
    eyebrow,
    title,
    lang: HTML_LANG[lang],
    tone,
  });
  if (page === "/") return label("TYEA", tagline);
  if (page === "/yield/") return label("TYEA", nav.yield);
  if (page.startsWith("/yield/episodes/")) return label("YIELD", nav.episodes);
  if (page === "/yield/guests/") return label("YIELD", nav.guests);
  if (page === "/8bitmoney/") return label("TYEA", nav.eightBitMoney, "px");
  if (page === "/about/") return label("TYEA", nav.about);
  if (page === "/schools/") return label("TYEA", nav.schools);
  if (page === "/contact/") return label("TYEA", nav.contact);
  return label("", "TYEA");
}
