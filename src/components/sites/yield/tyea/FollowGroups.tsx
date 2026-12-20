import type { CSSProperties } from "react";
import { commonCopy } from "@/content/copy/common";
import { tyeaCopy } from "@/content/copy/tyea";
import { HTML_LANG, type Lang } from "@/lib/i18n";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { footerPlatforms } from "../chrome/SiteFooter";
import { ArrowUpRight, PlatformIcon, type PlatformKey } from "../ui/Icons";
import { RollText } from "../ui/primitives";
import { SectionHeader } from "../ui/SectionHeader";
import motion from "./tyea.module.css";

const delay = (ms: number) => ({ "--reveal-delay": `${ms}ms` }) as CSSProperties;

/**
 * Every social account, grouped by series (YIELD's from site.json "links", 8.bit.money's Instagram).
 *
 * Motion: the hairline above draws itself in; each series' name slides in
 * from the side and its rows follow one after another, from the side too
 * (reference: list items). On hover or keyboard focus a sand tint wipes in
 * under the row, the platform icon grows a little, the label rolls and the
 * arrow nudges.
 */
export function FollowGroups({ lang }: { lang: Lang }) {
  const c = tyeaCopy[lang].follow;
  const common = commonCopy[lang];
  const groups: { name: string; links: { key: PlatformKey; label: string; href: string; handle: string }[] }[] = [
    { name: site.seriesName, links: footerPlatforms(lang) },
    {
      name: site.eightBitMoney.name,
      links: [
        { key: "instagram", label: common.platforms.instagram, href: site.eightBitMoney.url, handle: site.eightBitMoney.handle },
      ],
    },
  ];

  return (
    <section aria-labelledby="follow-title" className="y-section relative border-t border-transparent">
      {/* The section's top rule, drawn from the left as it comes into view. */}
      <span aria-hidden="true" className="absolute inset-x-0 -top-px h-px bg-line" data-reveal data-reveal-fx="line" />
      <div className="y-container">
        <SectionHeader id="follow-title" eyebrow={[c.eyebrow]} title={c.title} />
        <div className="mt-10 grid gap-10 md:grid-cols-2 md:gap-x-[var(--gutter)]">
          {groups.map((group, g) => (
            <div key={group.name}>
              <h3
                lang={HTML_LANG.en}
                className="mb-4 font-display text-[1.5rem] leading-none font-bold tracking-[-0.02em]"
                data-reveal
                data-reveal-fx="left"
                style={delay(g * 120)}
              >
                {group.name}
              </h3>
              {/* The closing rule sits on the last row (not on the list), so it comes in with it. */}
              <ul className={motion.fromSide} data-reveal data-reveal-fx="stagger" style={delay(g * 120 + 100)}>
                {group.links.map((p) => (
                  <li key={p.key} className="border-t border-line last:border-b">
                    <a
                      href={p.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        "group flex min-h-14 items-center justify-between gap-4 [--icon-cutout:var(--color-cream)]",
                        motion.row,
                      )}
                    >
                      <span className="flex items-center gap-3">
                        <span className={motion.icon}>
                          <PlatformIcon platform={p.key} size={20} />
                        </span>
                        <RollText>{p.label}</RollText>
                      </span>
                      <span className="flex items-center gap-2 text-sm text-muted-ink">
                        {p.handle}
                        <ArrowUpRight className="y-arrow" size={16} />
                      </span>
                      <span className="sr-only">{common.opensInNewTab}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
