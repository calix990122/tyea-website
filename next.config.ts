import type { NextConfig } from "next";

/**
 * Static export: `npm run build` writes a plain HTML/CSS/JS site to `out/`
 * that any free static host can serve (Vercel, Cloudflare Pages, Netlify,
 * GitHub Pages). No server, database or login.
 *
 * GitHub Pages project sites live under a sub-path (e.g. /yield-site). Set
 * BASE_PATH=/yield-site when building for that case; leave it unset for a
 * custom domain or a *.vercel.app / *.pages.dev / *.netlify.app address.
 */
const basePath = (process.env.BASE_PATH ?? "").replace(/\/+$/, "");

/**
 * The public address used in canonical links, the sitemap, share cards and
 * JSON-LD. SITE_URL wins (e.g. SITE_URL=https://<user>.github.io/yield-site).
 * Otherwise, on Vercel, the project's production domain is used automatically.
 * Vercel picks the shortest custom domain. Its docs do not say whether a
 * domain that only redirects counts, so set SITE_URL in Vercel whenever www
 * is the main address (it is the safe choice in any case).
 * Empty means "url" in src/content/site.json (see src/lib/site.ts).
 */
const siteUrl = (
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "")
).replace(/\/+$/, "");

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  ...(basePath ? { basePath } : {}),
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath, NEXT_PUBLIC_SITE_URL: siteUrl },
  experimental: {
    // Two root layouts (English + 繁中) need one shared 404 page.
    globalNotFound: true,
  },
};

export default nextConfig;
