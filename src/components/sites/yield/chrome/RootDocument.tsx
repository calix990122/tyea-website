import type { ReactNode } from "react";
import { commonCopy } from "@/content/copy/common";
import { episodeLabel, getLatestEpisode } from "@/lib/episodes";
import { HTML_LANG, ROUTES, localePath, type Lang } from "@/lib/i18n";
import { contactHref, site } from "@/lib/site";
import { NotoTcActivation, fontVariables } from "../fonts";
import { CursorFx } from "../motion/CursorFx";
import { Depth } from "../motion/Depth";
import { PageTransition } from "../motion/PageTransition";
import { OpeningBoot } from "../motion/OpeningBoot";
import { PageTransitionBoot } from "../motion/PageTransitionBoot";
import { SmoothScroll } from "../motion/SmoothScroll";
import { RevealObserver } from "../ui/RevealObserver";
import { contactLine } from "../ui/ContactText";
import { Analytics } from "./Analytics";
import { Logo } from "./Logo";
import { SiteFooter, footerPlatforms } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

/** The page names on the page transition's sheet, in both languages (a link can switch language). */
const transitionLabels = {
  en: { nav: commonCopy.en.nav, tagline: commonCopy.en.tagline.en },
  zh: { nav: commonCopy.zh.nav, tagline: commonCopy.zh.tagline.zh },
};

/** <html>/<body> shell shared by the English and 繁中 root layouts. */
export function RootDocument({ lang, children }: { lang: Lang; children: ReactNode }) {
  const c = commonCopy[lang];
  const latest = getLatestEpisode();

  return (
    // suppressHydrationWarning: PageTransitionBoot and OpeningBoot may set data-pt / data-intro on <html> before React starts.
    <html lang={HTML_LANG[lang]} className={fontVariables} suppressHydrationWarning>
      <body>
        <NotoTcActivation />
        <PageTransitionBoot />
        <OpeningBoot />
        {/* the opening's screen (tyea/OpeningIntro.tsx plays it on the home page);
            shown only while <html data-intro> is set */}
        <div data-intro-overlay="" aria-hidden="true" />
        <PageTransition labels={transitionLabels} />
        <SiteHeader
          lang={lang}
          logo={<Logo lang={lang} mark />}
          logoDark={<Logo lang={lang} tone="dark" mark />}
          copy={{
            skip: c.skipToContent,
            nav: c.nav,
            primaryNavLabel: c.primaryNavLabel,
            menu: c.menu,
            language: { label: c.language.label, switchTo: c.language.switchTo },
            contactButton: c.contactButton,
            opensInNewTab: c.opensInNewTab,
          }}
          announcement={
            latest
              ? {
                  label: c.announcement.label,
                  region: c.announcement.region,
                  text: (
                    <>
                      {episodeLabel(latest)} · <span lang={HTML_LANG.zh}>{latest.guest.name.zh}</span>{" "}
                      <span lang={HTML_LANG.en}>{latest.guest.name.en}</span>
                    </>
                  ),
                  cta: c.announcement.cta,
                  href: localePath(lang, ROUTES.episode(latest.slug)),
                }
              : null
          }
          platforms={footerPlatforms(lang)}
          related={{ name: c.platforms.instagram, handle: site.eightBitMoney.handle, href: site.eightBitMoney.url }}
          contact={{ email: site.contactEmail, text: contactLine(lang), href: contactHref() }}
        />
        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <SiteFooter lang={lang} />
        <RevealObserver />
        <SmoothScroll />
        <Depth />
        <CursorFx />
        <Analytics />
      </body>
    </html>
  );
}
