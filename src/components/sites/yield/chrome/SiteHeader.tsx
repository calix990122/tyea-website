"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { ROUTES, localePath, neutralPath, normalizePath, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { BrandCase } from "../text/BrandCase";
import { EmailText } from "../ui/EmailText";
import { ArrowRight, ArrowUpRight, Close, MenuDots, PlatformIcon, type PlatformKey } from "../ui/Icons";
import { RollText } from "../ui/primitives";
import styles from "./chrome.module.css";
import { LanguageSwitch } from "./LanguageSwitch";

export interface HeaderProps {
  lang: Lang;
  logo: ReactNode;
  logoDark: ReactNode;
  copy: {
    skip: string;
    nav: { yield: string; eightBitMoney: string; about: string; guests: string; schools: string; contact: string };
    primaryNavLabel: string;
    menu: { open: string; close: string; heading: string; watch: string; alsoFrom: string; getInTouch: string };
    language: { label: string; switchTo: string };
    contactButton: string;
    opensInNewTab: string;
  };
  /** `region`: accessible name of the bar's landmark ("Announcement"). */
  announcement: { label: string; region: string; text: ReactNode; cta: string; href: string } | null;
  platforms: { key: PlatformKey; label: string; href: string; handle: string }[];
  related: { name: string; handle: string; href: string } | null;
  /**
   * "Get in touch": TYEA's address and its mailto: link, or while site.json
   * has no address, "@yield_tyea on Instagram" and an Instagram message link
   * (lib/site.ts contactHref).
   */
  contact: { email: string | null; text: string; href: string };
}

const NAV_KEYS = ["yield", "eightBitMoney", "about", "guests", "schools", "contact"] as const;
/** Elements left out when the open menu makes the rest of the page inert. */
const NEVER_INERT = new Set(["SCRIPT", "STYLE", "LINK", "META", "NOSCRIPT", "TEMPLATE", "NEXT-ROUTE-ANNOUNCER"]);
/** The desktop bar leaves out Contact: the button beside it is the same link. */
const BAR_KEYS = NAV_KEYS.filter((key) => key !== "contact");
type NavKey = (typeof NAV_KEYS)[number];

/** The nav item for a page: the longest route that contains it, so /yield/guests/ is "For Guests", not "YIELD". */
function activeNavKey(current: string): NavKey | undefined {
  let best: NavKey | undefined;
  for (const key of NAV_KEYS) {
    if (current.startsWith(ROUTES[key]) && (!best || ROUTES[key].length > ROUTES[best].length)) best = key;
  }
  return best;
}

export function SiteHeader({ lang, logo, logoDark, copy, announcement, platforms, related, contact }: HeaderProps) {
  const pathname = usePathname() ?? "/";
  const current = neutralPath(pathname);
  // usePathname() and the hrefs given here both leave out the deploy basePath,
  // so trailing-slash-normalised paths compare directly.
  const onAnnouncedPage = announcement !== null && normalizePath(pathname) === normalizePath(announcement.href);
  const [open, setOpen] = useState(false);
  // True while the closing animation plays: the menu stays on screen (inert) until it ends.
  const [closing, setClosing] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [lastPath, setLastPath] = useState(pathname);

  // Close the menu after navigating, at once (state adjusted during render, not in an effect).
  if (lastPath !== pathname) {
    setLastPath(pathname);
    if (open) setOpen(false);
    if (closing) setClosing(false);
  }

  // The announcement bar's height, for the masthead's slide and its spacer.
  const mastRef = useRef<HTMLDivElement>(null);
  const annRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const ann = annRef.current;
    const root = document.documentElement;
    if (!ann) {
      root.style.setProperty("--ann-h", "0px");
      return;
    }
    const set = () => root.style.setProperty("--ann-h", `${ann.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(ann);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const openMenu = useCallback(() => {
    // On touch screens the menu opens as a circle growing from this button.
    const button = toggleRef.current?.getBoundingClientRect();
    if (button) {
      menuRef.current?.style.setProperty("--menu-x", `${button.left + button.width / 2}px`);
      menuRef.current?.style.setProperty("--menu-y", `${button.top + button.height / 2}px`);
    }
    setClosing(false);
    setOpen(true);
  }, [setOpen, setClosing]);

  // While the menu is open the rest of the page is inert: out of the tab order,
  // and out of reach of a screen reader's virtual cursor (aria-modal alone
  // doesn't hide it in every reader). releasePage() undoes it; it runs on every
  // way the menu closes (close() below, the open effect's cleanup, a page back
  // from the back/forward cache), and before focus goes back to the menu
  // button, which an inert header couldn't take.
  const inertRef = useRef<HTMLElement[]>([]);
  const releasePage = useCallback(() => {
    for (const el of inertRef.current) el.inert = false;
    inertRef.current = [];
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setClosing(true);
    releasePage();
    toggleRef.current?.focus();
  }, [setOpen, setClosing, releasePage]);

  // The closing animation ends the closing state (onAnimationEnd below); this
  // is the fallback if no animation runs.
  useEffect(() => {
    if (!closing) return;
    const timer = window.setTimeout(() => setClosing(false), 1000);
    return () => window.clearTimeout(timer);
  }, [closing]);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    const panel = menuRef.current;
    // Everything beside the menu, up to <body>, except what is already hidden
    // from assistive tech or already inert, and the route announcer (live).
    for (let node: HTMLElement | null = panel; node && node !== document.body; node = node.parentElement) {
      for (const sibling of Array.from(node.parentElement?.children ?? [])) {
        if (sibling === node || !(sibling instanceof HTMLElement) || sibling.inert) continue;
        if (NEVER_INERT.has(sibling.tagName) || sibling.getAttribute("aria-hidden") === "true") continue;
        sibling.inert = true;
        inertRef.current.push(sibling);
      }
    }
    const focusables = () =>
      Array.from(panel?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? []);
    focusables()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
      releasePage();
    };
  }, [open, close, releasePage]);

  // Back (or forward) to this page from the back/forward cache: it comes back
  // exactly as it was left, so a menu that was open then (its language switch
  // is a full page load) would still be open and hold the page still. Close it
  // at once, without its closing animation; flushSync runs the effect above's
  // cleanup before the page is shown, which gives the page its scroll back and
  // drops the menu's key handling. Focus left inside the menu goes back to the
  // menu button, as when the menu is closed by hand.
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      const focusInMenu = menuRef.current?.contains(document.activeElement) ?? false;
      flushSync(() => {
        setOpen(false);
        setClosing(false);
      });
      // The effect's cleanup has let the page go already; this makes sure of
      // it before focus moves to the button.
      releasePage();
      if (focusInMenu) toggleRef.current?.focus({ preventScroll: true });
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, [releasePage]);

  const activeKey = activeNavKey(current);
  const isActive = (key: NavKey) => key === activeKey;
  // On the 8.bit.money page the header, the bar above it and the menu take
  // the night of its videos (the page itself sets data-theme="8bit").
  const px = current === ROUTES.eightBitMoney;

  return (
    <>
      <a
        href="#main"
        // Padding as focus: utilities, after not-sr-only (which resets padding to 0): a 44px+ target.
        // Two-tone ring (cream between espresso): it shows on cream, espresso and 8.bit.money's navy bar.
        className="sr-only z-[100] rounded-[4px] bg-espresso text-cream focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:px-4 focus:py-3 focus:shadow-[0_0_0_7px_var(--color-espresso)] focus-visible:outline-cream"
      >
        {copy.skip}
      </a>

      {/* The masthead (the announcement bar and the header) is fixed at the
          top once scripts run, with this spacer holding its place in the
          page, and slides the announcement out of view once the page is
          scrolled (globals.css, .y-masthead). A sticky header's links could
          stop taking clicks after a scripted (smooth) scroll in some
          browsers and embedded frames; a fixed one does not. */}
      <div
        aria-hidden="true"
        className="y-masthead-spacer"
        style={{ "--ann-h-start": announcement ? "2.75rem" : "0px" } as CSSProperties}
      />
      <div ref={mastRef} className="y-masthead" data-scrolled={scrolled ? "" : undefined}>
      {announcement ? (
        <aside ref={annRef} aria-label={announcement.region} className={cn(px ? "y-night" : "y-dark", "relative z-40")}>
          {/* The ring is drawn inside the bar: outside it would fall off the
              screen edges and onto the cream header, where it can't be seen. */}
          <Link
            href={announcement.href}
            aria-current={onAnnouncedPage ? "page" : undefined}
            className="y-container group flex min-h-11 items-center justify-center gap-3 py-2 text-center focus-visible:outline-offset-[-4px]"
          >
            <span className="y-label flex min-w-0 items-center gap-2">
              <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-cream" />
              <span className="shrink-0">{announcement.label}</span>
              <span aria-hidden="true" className="opacity-50">
                ·
              </span>
              <span className="truncate normal-case tracking-normal font-medium">{announcement.text}</span>
            </span>
            <span className="y-label hidden shrink-0 items-center gap-1.5 sm:inline-flex">
              <RollText>{announcement.cta}</RollText>
              <ArrowRight className="y-arrow" size={14} />
            </span>
          </Link>
        </aside>
      ) : null}

      <header
        className={cn(
          // Opaque cream once scrolled: a see-through header over the espresso
          // sections mixes an off-palette colour and shows the logo's cream box.
          "y-header sticky top-0 z-50 transition-[background-color,box-shadow,color] duration-500",
          px && "y-header-px text-cream [--focus-ring:var(--color-cream)]",
          scrolled
            ? px
              ? "bg-px-night shadow-[0_2px_0_#26335f]"
              : "bg-cream shadow-[0_1px_0_var(--color-line)]"
            : "bg-transparent",
        )}
      >
        <div className="y-container grid h-[var(--header-h)] grid-cols-[1fr_auto] items-center gap-4 lg:grid-cols-[1fr_auto_1fr]">
          <div className="flex items-center">{px ? logoDark : logo}</div>

          <nav aria-label={copy.primaryNavLabel} className="hidden lg:block">
            <ul
              className={cn(
                "flex items-center gap-0.5 rounded-[4px] p-1 ring-1 transition-colors duration-500",
                px ? "bg-px-navy ring-[#33427a]" : "bg-paper ring-line",
              )}
            >
              {BAR_KEYS.map((key) => (
                <li key={key}>
                  <Link
                    href={localePath(lang, ROUTES[key])}
                    aria-current={isActive(key) ? "page" : undefined}
                    className={cn(
                      "relative flex min-h-11 items-center rounded-[3px] px-3.5 text-[0.8125rem] font-medium transition-colors",
                      // Forced colours drop the pill's fill: the current page then takes the
                      // system highlight, as the selected tab and episode filter do.
                      isActive(key)
                        ? cn(
                            px ? "bg-px-night text-px-gold" : "bg-sand",
                            "forced-colors:bg-[color:Highlight] forced-colors:text-[color:HighlightText] forced-colors:forced-color-adjust-none forced-colors:focus-visible:outline-[color:CanvasText]",
                          )
                        : px
                          ? "hover:bg-px-night/70"
                          : "hover:bg-sand/70",
                    )}
                  >
                    <RollText>{copy.nav[key]}</RollText>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center justify-end gap-2">
            <LanguageSwitch
              lang={lang}
              tone={px ? "dark" : "light"}
              labels={{ group: copy.language.label, switchTo: copy.language.switchTo }}
            />
            <Link
              href={localePath(lang, ROUTES.contact)}
              aria-current={current === ROUTES.contact ? "page" : undefined}
              className={cn(
                "y-wipe hidden min-h-11 items-center rounded-[4px] px-4 font-display text-[0.875rem] font-semibold md:inline-flex",
                px ? "bg-px-gold text-px-night [--wipe:var(--color-cream)]" : "bg-espresso text-cream",
              )}
            >
              <RollText>{copy.contactButton}</RollText>
            </Link>
            <button
              ref={toggleRef}
              type="button"
              data-cursor-snap
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={open ? copy.menu.close : copy.menu.open}
              onClick={() => (open ? close() : openMenu())}
              className={cn(
                "y-js-only y-wipe grid size-11 place-items-center rounded-[4px] ring-1",
                px
                  ? "bg-px-navy text-cream ring-[#33427a] [--wipe:var(--color-px-night)]"
                  : "bg-paper text-espresso ring-line [--wipe:var(--color-sand)]",
              )}
            >
              {open ? <Close size={20} /> : <MenuDots size={20} />}
            </button>
            {/* Without JavaScript the menu can't open, so the same button jumps
                to the footer's page links instead (shown only then). */}
            <a
              href="#footer-nav"
              aria-label={copy.menu.heading}
              className={cn(
                "y-nojs-only size-11 place-items-center rounded-[4px] ring-1",
                px ? "bg-px-navy text-cream ring-[#33427a]" : "bg-paper text-espresso ring-line",
              )}
            >
              <MenuDots size={20} />
            </a>
          </div>
        </div>
      </header>
      </div>

      <div
        id="site-menu"
        ref={menuRef}
        role="dialog"
        aria-modal="true"
        aria-label={copy.menu.heading}
        hidden={!open && !closing}
        inert={closing}
        data-state={open ? "open" : closing ? "closing" : "closed"}
        onAnimationEnd={(e) => {
          if (closing && e.target === e.currentTarget) setClosing(false);
        }}
        data-lenis-prevent
        className={cn(px ? "y-night" : "y-dark", styles.menu, "fixed inset-0 z-[60] overflow-y-auto")}
      >
        <div className={cn(styles.inner, "y-container flex min-h-full flex-col")}>
          <div className="flex h-[var(--header-h)] items-center justify-between gap-4">
            {logoDark}
            <div className="flex items-center gap-2">
              <LanguageSwitch
                lang={lang}
                tone="dark"
                labels={{ group: copy.language.label, switchTo: copy.language.switchTo }}
              />
              <button
                type="button"
                data-cursor-snap
                onClick={close}
                aria-label={copy.menu.close}
                className="y-wipe grid size-11 place-items-center rounded-[4px] text-cream ring-1 ring-cream/30 hover:text-espresso focus-visible:text-espresso [--wipe:var(--color-cream)]"
              >
                <Close size={20} />
              </button>
            </div>
          </div>

          <div className="grid flex-1 gap-12 py-10 md:grid-cols-12 md:gap-6 md:py-16">
            <nav aria-label={copy.primaryNavLabel} className="md:col-span-7">
              <ol className={cn(styles.menuList, "flex flex-col")}>
                {NAV_KEYS.map((key, i) => (
                  <li key={key} className="border-t border-line-dark last:border-b">
                    <Link
                      href={localePath(lang, ROUTES[key])}
                      aria-current={isActive(key) ? "page" : undefined}
                      // When the page transition takes the click (defaultPrevented), the menu
                      // stays open under its sheet and closes with the route change.
                      onClick={(e) => {
                        if (!e.defaultPrevented) setOpen(false);
                      }}
                      className={cn(styles.menuLink, "group flex min-h-16 items-center py-3 md:min-h-20")}
                    >
                      {/* The name rises out of its own mask as the menu opens. */}
                      <span className={styles.mask}>
                        <span className={cn(styles.rise, "items-center gap-5")} style={{ "--i": i } as CSSProperties}>
                          <span className="y-label w-8 text-muted-cream tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                          <span className="y-h2 !text-[clamp(2rem,1.4rem+2.6vw,3.5rem)]">
                            <RollText>{copy.nav[key]}</RollText>
                          </span>
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            </nav>

            <div className="flex flex-col gap-10 md:col-span-4 md:col-start-9">
              <div className={styles.fade} style={{ "--i": 0 } as CSSProperties}>
                <p className="y-label mb-4 text-muted-cream">{copy.menu.watch}</p>
                <ul className="flex flex-col">
                  {platforms.map((p) => (
                    <li key={p.key} className="border-t border-line-dark last:border-b">
                      <a
                        href={p.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex min-h-12 items-center justify-between gap-4 [--icon-cutout:var(--color-espresso)]"
                      >
                        <span className="flex items-center gap-3">
                          <PlatformIcon platform={p.key} size={18} />
                          <RollText>{p.label}</RollText>
                        </span>
                        <span className="flex items-center gap-2 text-sm text-muted-cream">
                          {p.handle}
                          <ArrowUpRight className="y-arrow" size={16} />
                        </span>
                        <span className="sr-only">{copy.opensInNewTab}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              {related ? (
                <div className={styles.fade} style={{ "--i": 1 } as CSSProperties}>
                  <p className="y-label mb-4 text-muted-cream">
                    <BrandCase text={copy.menu.alsoFrom} />
                  </p>
                  <a
                    href={related.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-12 items-center justify-between gap-4 border-y border-line-dark [--icon-cutout:var(--color-espresso)]"
                  >
                    <span className="flex items-center gap-3">
                      <PlatformIcon platform="instagram" size={18} />
                      <RollText>{related.name}</RollText>
                    </span>
                    <span className="flex items-center gap-2 text-sm text-muted-cream">
                      {related.handle}
                      <ArrowUpRight className="y-arrow" size={16} />
                    </span>
                    <span className="sr-only">{copy.opensInNewTab}</span>
                  </a>
                </div>
              ) : null}

              <div className={styles.fade} style={{ "--i": 2 } as CSSProperties}>
                <p className="y-label mb-4 text-muted-cream">{copy.menu.getInTouch}</p>
                <a
                  href={contact.href}
                  {...(contact.email ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                  className="inline-flex min-h-11 items-center text-lg font-medium underline-offset-4 hover:underline"
                >
                  {/* One flex item, so the address can still wrap after the "@" */}
                  <span className="[overflow-wrap:anywhere]">
                    {contact.email ? <EmailText email={contact.email} /> : contact.text}
                  </span>
                  {contact.email ? null : <span className="sr-only"> {copy.opensInNewTab}</span>}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
