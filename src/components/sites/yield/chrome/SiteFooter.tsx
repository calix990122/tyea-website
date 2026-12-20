import Link from "next/link";
import { commonCopy } from "@/content/copy/common";
import { HTML_LANG, ROUTES, localePath, type Lang } from "@/lib/i18n";
import { contactHref, site } from "@/lib/site";
import { Rich } from "../inner/Rich";
import { BrandCase } from "../text/BrandCase";
import { ContactText } from "../ui/ContactText";
import { ArrowUpRight, PlatformIcon, type PlatformKey } from "../ui/Icons";
import { RollText, SmartLink } from "../ui/primitives";
import styles from "./chrome.module.css";
import { Logo } from "./Logo";
import { FooterLanguageLink } from "./FooterLanguageLink";

type PlatformLink = { key: PlatformKey; label: string; href: string; handle: string };

/** YIELD's accounts (site.json "links"), in the order the header menu and the home page list them. */
export function footerPlatforms(lang: Lang): PlatformLink[] {
  const c = commonCopy[lang].platforms;
  const list: PlatformLink[] = [
    { key: "youtube", label: c.youtube, href: site.links.youtube, handle: site.handle },
    { key: "instagram", label: c.instagram, href: site.links.instagram, handle: site.handle },
    { key: "tiktok", label: c.tiktok, href: site.links.tiktok, handle: site.handle },
  ];
  if (site.links.threads) list.push({ key: "threads", label: c.threads, href: site.links.threads, handle: site.handle });
  if (site.links.linkedin) list.push({ key: "linkedin", label: c.linkedin, href: site.links.linkedin, handle: "LinkedIn" });
  return list;
}

/** 8.bit.money's account (site.json "eightBitMoney"). */
export function eightBitPlatforms(lang: Lang): PlatformLink[] {
  return [
    {
      key: "instagram",
      label: commonCopy[lang].platforms.instagram,
      href: site.eightBitMoney.url,
      handle: site.eightBitMoney.handle,
    },
  ];
}

function FollowColumn({ title, links, newTab, note }: { title: string; links: PlatformLink[]; newTab: string; note?: string }) {
  return (
    <div>
      <p className="y-label mb-4 text-muted-cream">
        <BrandCase text={title} />
      </p>
      <ul className="flex flex-col">
        {links.map((p) => (
          <li key={p.key}>
            <a
              href={p.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2.5 text-[0.9375rem] [--icon-cutout:var(--color-espresso)]"
            >
              <PlatformIcon platform={p.key} size={18} />
              <RollText>{p.label}</RollText>
              <ArrowUpRight size={14} className="opacity-70" />
              <span className="sr-only">{newTab}</span>
            </a>
          </li>
        ))}
      </ul>
      {note ? <p className="mt-1 text-sm text-muted-cream">{note}</p> : null}
    </div>
  );
}

export function SiteFooter({ lang }: { lang: Lang }) {
  const c = commonCopy[lang];
  // Server component: evaluated once at build time (static export), so it never
  // differs between server and client. A rebuild in a new year updates it.
  const year = new Date().getFullYear();
  const explore = [
    { href: ROUTES.home, label: c.nav.home },
    { href: ROUTES.yield, label: c.nav.yield },
    { href: ROUTES.episodes, label: c.nav.episodes },
    { href: ROUTES.eightBitMoney, label: c.nav.eightBitMoney },
    { href: ROUTES.about, label: c.nav.about },
    { href: ROUTES.guests, label: c.nav.guests },
    { href: ROUTES.schools, label: c.nav.schools },
    { href: ROUTES.contact, label: c.nav.contact },
  ];

  return (
    // overflow-clip, not overflow-hidden: a hidden box is a scroll container,
    // and the wordmark's scroll-linked rise would follow the footer (which
    // never scrolls) instead of the page.
    <footer className="y-dark relative overflow-clip">
      <div className="y-container pt-16 pb-10 md:pt-24">
        {/* Brand + three link columns side by side only from xl: below that the
            columns are too narrow for the email address and the headings.
            The columns come in one after another as the footer arrives. */}
        <div className="grid gap-12 md:grid-cols-12 md:gap-6" data-reveal data-reveal-fx="stagger">
          <div className="flex flex-col gap-6 md:col-span-12 xl:col-span-4">
            <Logo lang={lang} tone="dark" size="lg" className="self-start" />
            <p className="max-w-[30rem] text-[0.9375rem] leading-relaxed text-muted-cream">
              <Rich text={c.footer.blurb} lang={lang} />
            </p>
          </div>

          {/* id: target of the header's no-JavaScript menu link. */}
          <nav id="footer-nav" aria-label={c.footer.explore} className="md:col-span-4 xl:col-span-2 xl:col-start-6">
            <p className="y-label mb-4 text-muted-cream">{c.footer.explore}</p>
            <ul className="flex flex-col">
              {explore.map((item) => (
                <li key={item.href}>
                  <Link
                    href={localePath(lang, item.href)}
                    className="inline-flex min-h-11 min-w-11 items-center text-[0.9375rem]"
                  >
                    <RollText>{item.label}</RollText>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-4 xl:col-span-2">
            <FollowColumn title={c.footer.watch} links={footerPlatforms(lang)} newTab={c.opensInNewTab} />
          </div>

          <div className="flex flex-col gap-8 md:col-span-4 xl:col-span-3">
            <FollowColumn
              title={c.footer.alsoFrom}
              links={eightBitPlatforms(lang)}
              newTab={c.opensInNewTab}
              note={c.footer.eightBitBlurb}
            />
            <div>
              <p className="y-label mb-4 text-muted-cream">{c.footer.contact}</p>
              {/* the address, or while site.json has none, an Instagram message to @yield_tyea */}
              <SmartLink
                href={contactHref()}
                newTabLabel={c.opensInNewTab}
                className="inline-flex min-h-11 items-center text-[0.9375rem] underline decoration-cream/40 underline-offset-4 hover:decoration-cream"
              >
                {/* One flex item; if it ever has to wrap, it breaks after the "@". */}
                <span className="[overflow-wrap:anywhere]">
                  <ContactText lang={lang} />
                </span>
              </SmartLink>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-1 border-t border-line-dark pt-6 text-sm text-muted-cream" data-reveal>
          <p lang={HTML_LANG.en}>{c.disclaimer.en}</p>
          <p lang={HTML_LANG.zh}>{c.disclaimer.zh}</p>
        </div>

        <div className="mt-6 flex flex-col gap-4 border-t border-line-dark pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="y-label text-muted-cream">
            © {year} {site.org.shortName} · <span lang={HTML_LANG.en}>{site.org.name}</span> · {c.footer.rights}
          </p>
          <div className="flex shrink-0 items-center gap-6">
            <FooterLanguageLink lang={lang} label={c.language.switchTo} />
            <a href="#main" className="y-label inline-flex min-h-11 items-center">
              <RollText>{c.footer.backToTop}</RollText>
            </a>
          </div>
        </div>
      </div>

      {/* Closing wordmark (decorative), echoing the reference's under-footer
          reveal. SVG text, so contrast checkers don't read it as body text.
          It sits on the page's bottom edge: the viewBox ends at the baseline,
          so every letter stays whole. Font size 380 in a 1000-wide box; the
          baseline is at 0.746em (Space Grotesk), so the box is 283.5 tall.
          It rises out of that edge as the page's end scrolls in. */}
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 1000 223.8"
        className={`${styles.wordmark} pointer-events-none block h-auto w-full text-cream/[0.07] select-none`}
      >
        <text
          x="500"
          y="223.8"
          fill="currentColor"
          fontSize="300"
          textAnchor="middle"
          className="font-display font-bold tracking-[-0.02em]"
        >
          TYEA
        </text>
      </svg>
    </footer>
  );
}
