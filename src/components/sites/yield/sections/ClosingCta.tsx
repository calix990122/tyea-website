import { closingCopy, type ClosingVariant } from "@/content/copy/closing";
import { commonCopy } from "@/content/copy/common";
import { getLatestEpisode } from "@/lib/episodes";
import { ROUTES, localePath, type Lang } from "@/lib/i18n";
import { channel, contactHref, hasEmail, site } from "@/lib/site";
import { cn } from "@/lib/utils";
import type { CSSProperties } from "react";
import { Rich } from "../inner/Rich";
import { RevealWords } from "../motion/RevealWords";
import { Spoken } from "../text/Spoken";
import { ZhText } from "../text/ZhText";
import { ContactText } from "../ui/ContactText";
import { CardCta, Eyebrow } from "../ui/primitives";

/**
 * 繁中 heading set clause by clause: each clause (ending in ，？。！) is one
 * inline block that wraps only between words, so a line breaks after the
 * comma first (有一堂學校沒教的理財課，｜想讓學生聽到？) and never inside 理財.
 * Each clause's words rise out of their masks a beat after the clause before.
 * Assistive tech reads the heading from one hidden copy (text/Spoken).
 */
function Clauses({ text }: { text: string }) {
  const clauses = text.match(/[^，？。！]+[，？。！]?/g) ?? [text];
  return (
    <Spoken text={text}>
      {clauses.map((clause, i) => (
        <span key={i} className="inline-block" style={{ "--reveal-delay": `${i * 180}ms` } as CSSProperties}>
          <RevealWords text={clause} spoken={false} />
        </span>
      ))}
    </Spoken>
  );
}

/** Card labels and short lines: 繁中 wraps between words; numbers keep their units in both languages. */
function Words({ text, lang }: { text: string; lang: Lang }) {
  return lang === "zh" ? (
    <span className="break-keep">
      <ZhText text={text} />
    </span>
  ) : (
    <Rich text={text} lang={lang} />
  );
}

/**
 * Closing band above the footer (reference: the full-bleed "Together, We
 * Bring Medicine Closer" contact block). Sand surface so it separates from
 * the espresso footer. Holds the screen's single terracotta accent.
 * Contact cards write an email once site.json has "contactEmail"; until then
 * they open an Instagram message to @yield_tyea (lib/site.ts).
 * Motion: the band grows from an inset, rounded box as it scrolls in
 * (fx-expand), the heading rises word by word and the two cards follow.
 */
export function ClosingCta({ lang, variant = "default" }: { lang: Lang; variant?: ClosingVariant }) {
  const c = closingCopy[variant][lang];
  const latest = getLatestEpisode();
  const newTab = commonCopy[lang].opensInNewTab;
  const heading = channel(c.heading);
  const secondary = channel(c.secondary);

  const primaryHref =
    variant === "default" ? localePath(lang, ROUTES.guests) : contactHref(c.emailSubject);
  // contact: next to "Email YIELD" the second card is the Instagram profile; when the
  // first card is already the Instagram message, it leads to the Contact page instead.
  const secondaryHref =
    variant === "default"
      ? localePath(lang, ROUTES.schools)
      : variant === "contact"
        ? hasEmail
          ? site.links.instagram
          : localePath(lang, ROUTES.contact)
        : variant === "guests" && latest
          ? localePath(lang, ROUTES.episode(latest.slug))
          : localePath(lang, ROUTES.episodes);

  return (
    <section aria-labelledby={`closing-${variant}`} className="fx-expand bg-sand">
      <div className="y-container grid min-h-[min(80svh,46rem)] gap-12 py-[var(--section-y)] md:grid-cols-12 md:gap-x-[var(--gutter)]">
        <div className="flex flex-col justify-between gap-10 md:col-span-7">
          <Eyebrow items={[c.eyebrow]} className="text-muted-ink" />
          <div className="flex flex-col gap-6">
            <h2
              id={`closing-${variant}`}
              className={cn("y-h2", lang === "zh" ? "max-w-[12.5em] break-keep" : "max-w-[18ch]")}
              data-reveal
              data-reveal-fx="mask"
            >
              {lang === "zh" ? <Clauses text={heading} /> : <RevealWords text={heading} />}
            </h2>
            <p
              className="y-lead max-w-[38rem] text-muted-ink"
              data-reveal
              style={{ "--reveal-delay": "200ms" } as CSSProperties}
            >
              <Rich text={channel(c.body)} lang={lang} />
            </p>
          </div>
        </div>
        <div
          className="grid content-end gap-[var(--gutter)] sm:grid-cols-2 md:col-span-5 md:grid-cols-1 lg:grid-cols-2"
          data-reveal
          data-reveal-fx="stagger"
        >
          {/* data-lag: with a mouse, the two cards trail the page's glide and settle one after the other (motion/dom/depth.ts). */}
          <div data-lag="0.14" className="grid">
            <CardCta
              href={primaryHref}
              variant="accent"
              label={<Words text={channel(c.primary.label)} lang={lang} />}
              meta={c.primary.meta ? <Words text={c.primary.meta} lang={lang} /> : <ContactText lang={lang} />}
              className="min-h-[10rem]"
              newTabLabel={newTab}
            />
          </div>
          <div data-lag="0.28" className="grid">
            <CardCta
              href={secondaryHref}
              variant="dark"
              label={<Words text={secondary.label} lang={lang} />}
              meta={<Words text={secondary.meta} lang={lang} />}
              className="min-h-[10rem]"
              newTabLabel={newTab}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
