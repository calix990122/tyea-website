import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { Logo } from "@/components/sites/yield/chrome/Logo";
import { rootViewport } from "@/components/sites/yield/chrome/layoutMetadata";
import { NotoTcActivation, fontVariables } from "@/components/sites/yield/fonts";
import { commonCopy } from "@/content/copy/common";
import { HTML_LANG } from "@/lib/i18n";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Page not found · 找不到頁面 · TYEA",
  description: "This page does not exist. 這個頁面不存在。",
};

/** The same theme colour (browser bar) and viewport as every other page. */
export const viewport = rootViewport;

/**
 * One 404 for both languages (the site has two root layouts). It bypasses the
 * layouts, so it brings its own small header and footer: the logo, the
 * disclaimer in both languages and the © line. No JavaScript needed.
 */
export default function GlobalNotFound() {
  // Evaluated at build time (static export), like the site footer's year.
  const year = new Date().getFullYear();
  const { disclaimer } = commonCopy.en;

  return (
    <html lang="en" className={fontVariables}>
      <body>
        <NotoTcActivation />
        <div className="flex min-h-svh flex-col">
          <header className="y-container flex h-[var(--header-h)] shrink-0 items-center">
            <Logo lang="en" />
          </header>

          <main className="y-container flex flex-1 flex-col justify-center gap-10 py-14 md:py-20">
            <p className="y-label text-muted-ink">404</p>
            <div className="flex flex-col gap-4">
              <h1 className="y-h1">Page not found.</h1>
              <p lang="zh-Hant-TW" className="font-display text-[clamp(1.75rem,1.2rem+2vw,3rem)] leading-tight font-bold">
                找不到這個頁面。
              </p>
            </div>
            <p className="max-w-[36rem] text-muted-ink">
              The link may be old, or the page may have moved.{" "}
              {/* Breaks only between the two clauses, never inside a word such as 頁面. */}
              <span lang="zh-Hant-TW" className="break-keep">
                連結可能已經過期，
                <wbr aria-hidden="true" />
                或頁面已經移動。
              </span>
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/"
                className="y-wipe inline-flex min-h-11 items-center rounded-[4px] bg-espresso px-5 font-display font-semibold text-cream"
              >
                Back to TYEA
              </Link>
              <Link
                href="/zh/"
                lang="zh-Hant-TW"
                className="y-wipe inline-flex min-h-11 items-center rounded-[4px] border border-espresso px-5 font-display font-semibold hover:text-cream focus-visible:text-cream [--wipe:var(--color-espresso)]"
              >
                回到中文首頁
              </Link>
            </div>
          </main>

          <footer className="y-container">
            <div className="flex flex-col gap-1 border-t border-line py-8 text-sm text-muted-ink">
              <p lang={HTML_LANG.en}>{disclaimer.en}</p>
              <p lang={HTML_LANG.zh}>{disclaimer.zh}</p>
              <p className="mt-3">
                © {year} {site.org.shortName} · {site.org.name}
              </p>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
