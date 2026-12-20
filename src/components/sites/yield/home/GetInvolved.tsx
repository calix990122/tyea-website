import type { CSSProperties } from "react";
import { commonCopy } from "@/content/copy/common";
import { homeBCopy } from "@/content/copy/home-b";
import { getLatestEpisode } from "@/lib/episodes";
import { ROUTES, localePath, type Lang } from "@/lib/i18n";
import { channel, contactHref } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Rich } from "../inner/Rich";
import { RevealWords } from "../motion/RevealWords";
import { Spoken } from "../text/Spoken";
import { ContactText } from "../ui/ContactText";
import { ArrowRight, ArrowUpRight } from "../ui/Icons";
import { RollText, SmartLink } from "../ui/primitives";

/*
 * Reference: "For Patients" / "For Healthcare Professionals"
 * (desktop-sec-support): two tall cards side by side, light and dark, title
 * and one line at the top, ruled link rows and a small contact line at the
 * bottom.
 *
 * Motion: the label's words rise out of their masks and each card opens
 * from a rounded inset as it arrives (reveal "clip"; the second one a beat
 * later). With a mouse, a soft light follows the pointer across a card
 * (data-spotlight, drawn behind the text) and each row's arrow leans toward
 * a pointer that comes near it (data-magnetic), on top of its usual nudge.
 */

/**
 * `context` is read by screen readers only, after the visible label ("Email
 * us" + " about being a guest"): one hidden copy of the whole name, so 繁中
 * gets no break before its comma.
 */
type Row = { label: string; href: string; context?: string };

function LinkRows({ rows, tone, lang }: { rows: Row[]; tone: "light" | "dark"; lang: Lang }) {
  const rule = tone === "dark" ? "border-line-dark" : "border-line-strong/45";
  return (
    <ul className={cn("border-b", rule)}>
      {rows.map((row) => (
        <li key={row.label} className={cn("border-t", rule)}>
          <SmartLink
            href={row.href}
            newTabLabel={commonCopy[lang].opensInNewTab}
            className="group flex min-h-[3.25rem] items-center justify-between gap-4 py-2.5 text-[clamp(1.125rem,1rem+0.45vw,1.3125rem)] leading-snug tracking-[-0.01em]"
          >
            <span>
              {row.context ? (
                <Spoken text={<Rich text={row.label + row.context} lang={lang} />}>
                  <RollText>
                    <Rich text={row.label} lang={lang} />
                  </RollText>
                </Spoken>
              ) : (
                <RollText>
                  <Rich text={row.label} lang={lang} />
                </RollText>
              )}
            </span>
            {/* The arrow's 44px box (for the magnetic pull) takes no more room than the
                arrow itself: the negative margin gives the extra back. It points up and
                out for a link that leaves the site (an Instagram message). */}
            <span data-magnetic="0.35" className="-m-3 grid size-11 shrink-0 place-items-center">
              {/^https?:/.test(row.href) ? (
                <ArrowUpRight size={20} className="y-arrow" />
              ) : (
                <ArrowRight size={20} className="y-arrow" />
              )}
            </span>
          </SmartLink>
        </li>
      ))}
    </ul>
  );
}

function Card({
  title,
  body,
  rows,
  tone,
  lang,
}: {
  title: string;
  body: string;
  rows: Row[];
  tone: "light" | "dark";
  lang: Lang;
}) {
  const dark = tone === "dark";
  return (
    <article
      data-spotlight
      className={cn(
        "flex min-h-[27rem] flex-col justify-between gap-14 rounded-[4px] p-5 sm:p-6 lg:min-h-[min(40rem,74svh)]",
        // The light card's spotlight is cream on sand: a little lighter under the pointer.
        dark ? "y-dark" : "bg-sand [--spot:rgb(254_251_234/0.85)]",
      )}
    >
      <div className="flex flex-col gap-5">
        <h3 className="max-w-[14ch] text-[clamp(2rem,1.2rem+2.2vw,3rem)] leading-[1.02] tracking-[-0.04em]">{title}</h3>
        <p className={cn("max-w-[24rem] text-[0.9375rem] leading-relaxed", dark ? "text-muted-cream" : "text-muted-ink")}>
          <Rich text={body} lang={lang} />
        </p>
      </div>
      <div className="flex flex-col gap-5">
        <LinkRows rows={rows} tone={tone} lang={lang} />
        <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <span className={cn("y-label", dark ? "text-muted-cream" : "text-muted-ink")}>
            {channel(commonCopy[lang].reach.label)}
          </span>
          <span className="text-[0.875rem] tracking-[0.01em] [overflow-wrap:anywhere]">
            <ContactText lang={lang} bare />
          </span>
        </p>
      </div>
    </article>
  );
}

export function GetInvolved({ lang }: { lang: Lang }) {
  const c = homeBCopy[lang].involved;
  const latest = getLatestEpisode();

  return (
    <section aria-labelledby="home-involved-title" className="py-[var(--section-y)]">
      <div className="y-container">
        <h2 id="home-involved-title" className="y-label text-muted-ink" data-reveal data-reveal-fx="mask">
          <RevealWords text={c.heading} />
        </h2>
        <div className="mt-5 grid gap-2.5 lg:grid-cols-2">
          <div data-reveal data-reveal-fx="clip">
            <Card
              tone="light"
              lang={lang}
              title={c.guest.title}
              body={c.guest.body}
              rows={[
                { label: c.guest.ask, href: localePath(lang, ROUTES.guests) },
                {
                  label: c.guest.watch,
                  href: localePath(lang, latest ? ROUTES.episode(latest.slug) : ROUTES.episodes),
                },
                { label: channel(c.guest.email), href: contactHref(c.guest.emailSubject), context: c.guest.emailContext },
              ]}
            />
          </div>
          <div data-reveal data-reveal-fx="clip" style={{ "--reveal-delay": "120ms" } as CSSProperties}>
            <Card
              tone="dark"
              lang={lang}
              title={c.school.title}
              body={c.school.body}
              rows={[
                { label: c.school.free, href: localePath(lang, ROUTES.schools) },
                { label: c.school.browse, href: localePath(lang, ROUTES.episodes) },
                { label: channel(c.school.email), href: contactHref(c.school.emailSubject), context: c.school.emailContext },
              ]}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
