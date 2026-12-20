import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { closingCopy } from "@/content/copy/closing";
import { commonCopy } from "@/content/copy/common";
import { contactCopy } from "@/content/copy/contact";
import { ROUTES, localePath, type Lang } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { channel, contactHref, site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { footerPlatforms } from "../chrome/SiteFooter";
import { Spoken } from "../text/Spoken";
import { ContactText, contactLine } from "../ui/ContactText";
import { ClauseLines } from "../inner/ClauseLines";
import { MaskWords } from "../inner/MaskWords";
import { Rich } from "../inner/Rich";
import { FadeUp, RiseTitle } from "../inner/RiseTitle";
import styles from "../inner/inner.module.css";
import { ArrowRight, ArrowUpRight, PlatformIcon } from "../ui/Icons";
import { CardCta, Eyebrow, RollText, SmartLink } from "../ui/primitives";

/*
 * Contact (reference: novapharm inner/contact-*): h1 top-left, a short
 * intro at mid-height and a jump chip at the bottom of the left column; on
 * the right a 2×2 grid of solid tiles (spec): espresso "Be a guest",
 * terracotta "Schools & teachers", paper "Everything else" and sand
 * "Follow", whose platform links are small action tiles like the
 * reference's wide card. Every tile ends with the contact line: the email
 * address, or while site.json has none, an Instagram message to @yield_tyea
 * (lib/site.ts). Then the "what to include" block where the reference has
 * its form. No backend, no <form>, no closing band. The schools tile is the
 * page's one terracotta accent: every word on it is at least 19px bold.
 *
 * Motion (inner.module.css and the shared vocabulary in src/app/motion.css):
 * the title rises and the tiles come up one after another on load (on
 * phones, the tiles below the first screen come up as they scroll into
 * view); as the hero leaves, the left column rises a little faster than the
 * tiles. A soft light follows the pointer across each tile and the email
 * box, and the arrows of the tile links lean towards the pointer. The guide
 * title rises word by word and its three boxes come in one after another.
 */

export function contactMetadata(lang: Lang): Metadata {
  const c = contactCopy[lang].meta;
  return pageMetadata({ lang, path: ROUTES.contact, title: c.title, description: channel(c.description) });
}

type Tone = "dark" | "accent" | "paper" | "sand";

/* spot: the colour of the light that follows the pointer (data-spotlight), a little lighter than the tile */
const toneStyles: Record<Tone, { tile: string; rule: string; muted: string; spot: string }> = {
  dark: { tile: "y-dark", rule: "border-line-dark", muted: "text-muted-cream", spot: styles.spotDark },
  accent: { tile: "bg-terracotta text-espresso", rule: "border-espresso/35", muted: "", spot: styles.spotAccent },
  paper: { tile: "bg-paper ring-1 ring-line ring-inset", rule: "border-line", muted: "text-muted-ink", spot: styles.spotPaper },
  sand: { tile: "bg-sand", rule: "border-espresso/15", muted: "text-muted-ink", spot: styles.spotSand },
};

const tileTitle = "font-display text-[1.625rem] leading-[1.05] font-bold tracking-[-0.025em] md:text-[1.875rem]";

/** A link row inside a tile: label left, arrow right (up and out for a link that leaves the site), rule on top. */
function TileRow({ href, tone, newTabLabel, children }: { href: string; tone: Tone; newTabLabel: string; children: ReactNode }) {
  return (
    <SmartLink
      href={href}
      newTabLabel={newTabLabel}
      className={cn(
        "group flex min-h-12 items-center justify-between gap-4 border-t py-3",
        toneStyles[tone].rule,
        tone === "accent" ? "text-[1.1875rem] leading-snug font-bold" : "text-[1.0625rem] font-medium",
      )}
    >
      <RollText className="min-w-0">{children}</RollText>
      {/* the arrow leans towards the pointer (data-magnetic); the 44px box keeps the row's layout (-m-3) */}
      <span data-magnetic="0.35" className="-m-3 grid size-11 shrink-0 place-items-center">
        {/^https?:/.test(href) ? <ArrowUpRight size={20} className="y-arrow" /> : <ArrowRight size={20} className="y-arrow" />}
      </span>
    </SmartLink>
  );
}

/**
 * The contact line every tile ends with: a small label ("Email", or
 * "Instagram") over the address or handle; the accent tile shows the line
 * alone, at 19px bold. Screen readers get one hidden copy of the whole name,
 * with what the message is about (`context`).
 */
function ContactRow({
  tone,
  subject,
  context,
  lang,
  newTabLabel,
}: {
  tone: Tone;
  subject?: string;
  context: string;
  lang: Lang;
  newTabLabel: string;
}) {
  const label = channel(commonCopy[lang].reach.label);
  const accent = tone === "accent";
  const name = accent ? contactLine(lang) + context : `${label} ${contactLine(lang, true)}${context}`;
  return (
    <TileRow href={contactHref(subject)} tone={tone} newTabLabel={newTabLabel}>
      <Spoken text={<Rich text={name} lang={lang} />} block={!accent}>
        {accent ? (
          <ContactText lang={lang} />
        ) : (
          <span className="flex flex-col">
            <span className={cn("y-label", toneStyles[tone].muted)}>{label}</span>
            <span>
              <ContactText lang={lang} bare />
            </span>
          </span>
        )}
      </Spoken>
    </TileRow>
  );
}

/**
 * One solid tile: title and a short line at the top, its links and the email
 * line at the bottom. `index` (0–3) staggers its entrance: the tile comes up
 * on load (transform only, so it is painted from the start); the wrapper
 * reveals the tiles that start below the first screen (phones) as they
 * scroll into view. Two elements, so the two movements never meet; under
 * the page transition's sheet, where both would start together, the
 * wrapper's reveal plays alone (tileIn).
 */
function Tile({
  id,
  tone,
  title,
  text,
  lang,
  index,
  children,
}: {
  id: string;
  tone: Tone;
  title: string;
  text: string;
  lang: Lang;
  index: number;
  children: ReactNode;
}) {
  const t = toneStyles[tone];
  return (
    <div
      data-reveal
      className={cn(styles.tileIn, "flex")}
      style={{ "--reveal-delay": `${(index % 2) * 90}ms` } as CSSProperties}
    >
      <article
        aria-labelledby={id}
        className={cn(
          styles.fadeUp,
          t.spot,
          "flex min-h-[18rem] w-full flex-col justify-between gap-10 rounded-[4px] p-5 sm:p-6 lg:min-h-[20rem]",
          t.tile,
        )}
        style={{ "--d": `${260 + index * 80}ms`, "--fade-y": "2.5rem" } as CSSProperties}
        data-spotlight
      >
        <div className="flex flex-col gap-3">
          <h2 id={id} className={tileTitle}>
            <ClauseLines text={title} lang={lang} />
          </h2>
          <p
            className={cn(
              "max-w-[24rem]",
              tone === "accent" ? "text-[1.1875rem] leading-snug font-bold" : cn("text-[1rem] leading-relaxed", t.muted),
            )}
          >
            <Rich text={text} lang={lang} />
          </p>
        </div>
        <div className="flex flex-col">{children}</div>
      </article>
    </div>
  );
}

export function ContactPage({ lang }: { lang: Lang }) {
  const c = contactCopy[lang];
  const newTab = commonCopy[lang].opensInNewTab;
  const subjects = {
    guest: closingCopy.guests[lang].emailSubject,
    schools: closingCopy.schools[lang].emailSubject,
    other: closingCopy.contact[lang].emailSubject,
  };
  const platforms = footerPlatforms(lang);
  const rich = (items: string[]) => items.map((text) => <Rich key={text} text={text} lang={lang} />);
  const pageLink =
    "inline-flex min-h-11 items-center underline decoration-line-strong underline-offset-4 hover:decoration-espresso";

  return (
    <>
      {/* ---------- h1 + tiles (reference: contact hero) ---------- */}
      <section aria-labelledby="contact-title" className={styles.heroScene}>
        <div className="y-container grid gap-12 pt-8 pb-[var(--section-y)] md:pt-10 lg:min-h-[calc(100svh_-_var(--header-h)_-_2.75rem)] lg:grid-cols-12 lg:gap-x-[var(--gutter)] lg:pb-10">
          <div className={cn("fx-hero-out", styles.heroLift, "flex flex-col gap-10 lg:col-span-5 lg:justify-between")}>
            <div className="flex flex-col gap-6">
              <FadeUp delay={60}>
                <Eyebrow items={rich(c.hero.eyebrow)} className="text-muted-ink" />
              </FadeUp>
              <RiseTitle id="contact-title" lang={lang} lines={[c.hero.title]} delay={100} className="y-h1" />
            </div>
            <FadeUp delay={420} className="flex flex-col items-start gap-4">
              <p className="max-w-[24rem] font-display text-[clamp(1.25rem,1.05rem+0.6vw,1.625rem)] leading-[1.18] font-bold tracking-[-0.02em]">
                <ClauseLines text={channel(c.hero.lead)} lang={lang} />
              </p>
              <p className="max-w-[28rem] text-[1rem] leading-relaxed text-muted-ink">
                <Rich text={channel(c.hero.body)} lang={lang} />
              </p>
              {site.googleFormUrl ? (
                <SmartLink
                  href={site.googleFormUrl}
                  newTabLabel={newTab}
                  className="group inline-flex min-h-11 items-center gap-2 font-display font-bold underline decoration-line-strong underline-offset-[6px] hover:decoration-espresso"
                >
                  {c.hero.formLink}
                  <ArrowUpRight size={18} className="y-arrow" />
                </SmartLink>
              ) : null}
            </FadeUp>
            <FadeUp delay={520} className="flex lg:justify-end">
              <a
                href="#email-guide"
                data-magnetic="0.25"
                className="group inline-flex min-h-11 items-center gap-3 rounded-[4px] bg-sand py-2 pr-4 pl-3 font-display text-[0.9375rem] font-semibold transition-colors duration-500 hover:bg-espresso hover:text-cream"
              >
                <ArrowRight size={18} className="y-arrow rotate-90" />
                <RollText>{channel(c.hero.scrollCue)}</RollText>
              </a>
            </FadeUp>
          </div>

          {/* 2×2: two solid tiles over a paper tile and the sand Follow tile */}
          <div className="grid gap-[var(--gutter)] sm:grid-cols-2 lg:col-span-7">
            <Tile id="contact-guest" tone="dark" title={c.tiles.guest.title} text={c.tiles.guest.text} lang={lang} index={0}>
              <TileRow href={localePath(lang, ROUTES.guests)} tone="dark" newTabLabel={newTab}>
                {c.tiles.guest.more}
              </TileRow>
              <ContactRow lang={lang} tone="dark" subject={subjects.guest} context={c.tiles.emailContext.guest} newTabLabel={newTab} />
            </Tile>
            <Tile id="contact-schools" tone="accent" title={c.tiles.schools.title} text={c.tiles.schools.text} lang={lang} index={1}>
              <TileRow href={localePath(lang, ROUTES.schools)} tone="accent" newTabLabel={newTab}>
                {c.tiles.schools.more}
              </TileRow>
              <ContactRow lang={lang} tone="accent" subject={subjects.schools} context={c.tiles.emailContext.schools} newTabLabel={newTab} />
            </Tile>
            <Tile id="contact-other" tone="paper" title={c.tiles.other.title} text={c.tiles.other.text} lang={lang} index={2}>
              <ContactRow lang={lang} tone="paper" subject={subjects.other} context={c.tiles.emailContext.other} newTabLabel={newTab} />
            </Tile>
            <Tile id="contact-follow" tone="sand" title={c.tiles.follow.title} text={c.tiles.follow.text} lang={lang} index={3}>
              {/* the platforms as small action tiles (reference: the wide card's two tiles); two
                  across when each gets 8.5rem, so "Instagram" never clips (one across in a narrow tile) */}
              <ul className="mb-5 grid grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))] gap-2">
                {platforms.map((p) => (
                  <li key={p.key}>
                    <SmartLink
                      href={p.href}
                      newTabLabel={newTab}
                      className="group flex h-full min-h-[4.25rem] flex-col justify-between gap-3 rounded-[3px] bg-cream p-3 transition-colors duration-500 hover:bg-espresso hover:text-cream"
                    >
                      <span className="flex min-w-0 items-center gap-2 text-[0.9375rem] font-medium">
                        <PlatformIcon platform={p.key} size={18} className="shrink-0" />
                        <RollText className="min-w-0">{p.label}</RollText>
                      </span>
                      <ArrowUpRight size={18} className="y-arrow self-end" />
                    </SmartLink>
                  </li>
                ))}
              </ul>
              <ContactRow lang={lang} tone="sand" subject={subjects.other} context={c.tiles.emailContext.other} newTabLabel={newTab} />
            </Tile>
          </div>
        </div>
      </section>

      {/* ---------- what to include (where the reference has its form) ---------- */}
      <section id="email-guide" aria-labelledby="contact-guide" className="y-section border-t border-line">
        <div className="y-container y-grid gap-y-12">
          <div className="col-span-12 flex flex-col items-start gap-5 lg:col-span-4" data-lag="0.1">
            <Eyebrow items={rich([channel(c.guide.eyebrow)])} className="text-muted-ink" />
            <h2 id="contact-guide" className="y-h2 max-w-[12ch]" data-reveal data-reveal-fx="mask">
              <MaskWords text={channel(c.guide.title)} lang={lang} />
            </h2>
            <p className="y-lead max-w-[26rem] text-muted-ink">
              <Rich text={c.guide.intro} lang={lang} />
            </p>
          </div>
          <div className="col-span-12 flex flex-col gap-[var(--gutter)] lg:col-span-7 lg:col-start-6">
            {/* the three boxes come in one after another */}
            <div className="grid gap-[var(--gutter)] md:grid-cols-3" data-reveal data-reveal-fx="stagger">
              {c.guide.boxes.map((box) => (
                <div key={box.label} className="flex flex-col gap-5 rounded-[4px] bg-sand p-5 sm:p-6">
                  <h3 className="y-label">
                    <Rich text={box.label} lang={lang} />
                  </h3>
                  <ul className="flex flex-col gap-3">
                    {box.items.map((item) => (
                      <li key={item} className="flex gap-3 text-[0.9375rem] leading-snug">
                        <span aria-hidden="true" className="mt-[0.45rem] size-1.5 shrink-0 rounded-full bg-espresso" />
                        <span>
                          <Rich text={item} lang={lang} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="grid gap-[var(--gutter)] md:grid-cols-[minmax(0,1fr)_minmax(16rem,auto)]">
              {/* The address to copy; while site.json has none, the Instagram handle to look up.
                  (#email: older "email us" links landed here.) */}
              <div
                id="email"
                className={cn(
                  styles.spotPaper,
                  "flex scroll-mt-28 flex-col justify-center gap-2 rounded-[4px] bg-paper p-5 ring-1 ring-line ring-inset sm:p-6",
                )}
                data-spotlight
              >
                <p className="y-label text-muted-ink">{channel(c.guide.copyLabel)}</p>
                <p className="font-display text-[clamp(1.25rem,1rem+1vw,1.75rem)] leading-tight font-bold tracking-[-0.02em] select-all">
                  <ContactText lang={lang} bare />
                </p>
              </div>
              <CardCta
                href={contactHref(subjects.other)}
                variant="dark"
                label={channel(c.guide.writeCta)}
                meta={<ContactText lang={lang} />}
                newTabLabel={newTab}
              />
            </div>
            <ul className="flex flex-wrap gap-x-6 text-sm text-muted-ink">
              <li>
                <Link href={localePath(lang, ROUTES.guests)} className={pageLink}>
                  {c.tiles.guest.more}
                </Link>
              </li>
              <li>
                <Link href={localePath(lang, ROUTES.schools)} className={pageLink}>
                  {c.tiles.schools.more}
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
