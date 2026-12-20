/**
 * Prefix a file from /public with the deploy basePath (GitHub Pages project
 * sites). next/link handles basePath for page links on its own; plain <img>
 * and <a href> to files do not, so route every public file through this.
 */
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function asset(path: string): string {
  if (/^(https?:)?\/\//.test(path) || path.startsWith("data:")) return path;
  return `${BASE_PATH}${path.startsWith("/") ? path : `/${path}`}`;
}

/**
 * Preview builds (the private Claude artifact preview) cannot embed YouTube
 * iframes, so the player links out instead. Production builds leave this unset.
 */
export const IS_ARTIFACT_PREVIEW = process.env.NEXT_PUBLIC_PREVIEW_MODE === "artifact";
