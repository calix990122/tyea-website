import type { CSSProperties } from "react";
import { commonCopy } from "@/content/copy/common";
import { homeBCopy, type FaqItem } from "@/content/copy/home-b";
import { HTML_LANG, type Lang } from "@/lib/i18n";
import { contactHref, hasEmail } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Rich } from "../inner/Rich";
import { RevealWords } from "../motion/RevealWords";
import { ContactText } from "../ui/ContactText";
import { Mail, PlatformIcon, Plus } from "../ui/Icons";
import { SmartLink } from "../ui/primitives";
import { Tabs } from "../ui/Tabs";
import styles from "./b/Faq.module.css";

/*
 * Reference: "FAQs" (desktop-sec-faq): h2 and a short line on the left half,
 * tab chips and ruled "+" rows on the right half. Answers use only facts
 * from the project brief. Without JavaScript the three groups stack.
 *
 * Motion: the heading's words rise out of their masks, then the tabs fade
 * up and the rows follow one after another (b/Faq.module.css). The "+" box
 * fills on hover and, for the keyboard, when its question has focus.
 */

function FaqList({
  group,
  items,
  disclaimer,
  lang,
}: {
  group: string;
  items: FaqItem[];
  disclaimer: { en: string; zh: string };
  lang: Lang;
}) {
  return (
    <ul className="border-t border-line">
      {items.map((item, i) => (
        <li key={item.q} className={cn("border-b border-line", styles.row)} style={{ "--i": i } as CSSProperties}>
          <details name={`home-faq-${group}`} className="y-accordion group/faq">
            <summary className="flex min-h-[3.375rem] items-center justify-between gap-6 py-1.5">
              <span className="text-[1.0625rem] leading-snug md:text-[1.125rem]">{item.q}</span>
              <span
                aria-hidden="true"
                className="grid size-10 shrink-0 place-items-center rounded-[4px] transition-colors duration-300 group-hover/faq:bg-espresso group-hover/faq:text-cream group-has-[summary:focus-visible]/faq:bg-espresso group-has-[summary:focus-visible]/faq:text-cream"
              >
                <Plus size={18} className="y-plus" />
              </span>
            </summary>
            <div className="max-w-[36rem] pr-14 pb-7 text-[0.9375rem] leading-relaxed text-muted-ink">
              <p>
                <Rich text={item.a} lang={lang} />
              </p>
              {item.email ? (
                <p className="mt-2">
                  {/* the address (mailto, with the subject), or an Instagram message to @yield_tyea */}
                  <SmartLink
                    href={contactHref(item.email)}
                    newTabLabel={commonCopy[lang].opensInNewTab}
                    className="inline-flex min-h-11 items-center gap-2.5 text-espresso underline decoration-1 underline-offset-4 hover:decoration-2"
                  >
                    {hasEmail ? (
                      <Mail size={18} className="shrink-0" />
                    ) : (
                      <PlatformIcon platform="instagram" size={18} className="shrink-0" />
                    )}
                    <ContactText lang={lang} />
                  </SmartLink>
                </p>
              ) : null}
              {item.disclaimer ? (
                <p className="mt-4 flex flex-col gap-1 border-l-2 border-line-strong pl-4 text-sm text-espresso">
                  <span lang={HTML_LANG.en}>{disclaimer.en}</span>
                  <span lang={HTML_LANG.zh}>{disclaimer.zh}</span>
                </p>
              ) : null}
            </div>
          </details>
        </li>
      ))}
    </ul>
  );
}

export function HomeFaq({ lang }: { lang: Lang }) {
  const c = homeBCopy[lang].faq;
  const disclaimer = commonCopy[lang].disclaimer;

  return (
    <section aria-labelledby="home-faq-title" className="py-[var(--section-y)]">
      <div className="y-container grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-x-[var(--gutter)]">
        <div className="flex flex-col gap-5">
          <h2 id="home-faq-title" className="y-h2" data-reveal data-reveal-fx="mask">
            <RevealWords text={c.title} />
          </h2>
          <p
            className="max-w-[21rem] text-[0.9375rem] leading-relaxed text-muted-ink"
            data-reveal
            style={{ "--reveal-delay": "80ms" } as CSSProperties}
          >
            {c.intro}
          </p>
        </div>
        <div className={styles.faq} data-reveal style={{ "--reveal-delay": "140ms" } as CSSProperties}>
          <Tabs
            label={c.tabsLabel}
            tabs={c.groups.map((group) => ({
              id: group.id,
              label: group.label,
              content: <FaqList group={group.id} items={group.items} disclaimer={disclaimer} lang={lang} />,
            }))}
          />
        </div>
      </div>
    </section>
  );
}
