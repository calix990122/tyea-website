"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HTML_LANG, localePath, neutralPath, otherLang, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * Visible EN / 中 toggle. Every page exists in both languages at mirrored
 * paths (/about/ <-> /zh/about/), so the other-language URL is derived
 * from the current path.
 */
export function LanguageSwitch({
  lang,
  tone = "light",
  className,
  labels,
}: {
  lang: Lang;
  tone?: "light" | "dark";
  className?: string;
  labels: { group: string; switchTo: string };
}) {
  const pathname = usePathname() ?? "/";
  const target = localePath(otherLang(lang), neutralPath(pathname));
  const dark = tone === "dark";

  const pill = "grid min-h-11 min-w-11 place-items-center px-2.5 font-display text-[0.8125rem] font-semibold";
  const current = (code: Lang) => (
    <span
      aria-current="true"
      lang={HTML_LANG[code]}
      className={cn(pill, "rounded-[3px]", dark ? "bg-cream text-espresso" : "bg-espresso text-cream")}
    >
      {code === "en" ? "EN" : "中"}
    </span>
  );
  const link = (code: Lang) => (
    <Link
      href={target}
      prefetch={false}
      data-cursor-snap
      hrefLang={HTML_LANG[code]}
      lang={HTML_LANG[code]}
      className={cn(pill, "rounded-[3px] transition-colors", dark ? "hover:bg-cream/10" : "hover:bg-sand")}
    >
      {/* The visible code starts the name ("EN, Read in English"), so speech
          users can say what they see (WCAG 2.5.3). The link's lang is the
          target language, hence its comma. The whole name is in the hidden
          copy: a visible part beside it would get a space before the comma. */}
      <span aria-hidden="true">{code === "en" ? "EN" : "中"}</span>
      <span className="sr-only">
        {code === "en" ? "EN, " : "中，"}
        {labels.switchTo}
      </span>
    </Link>
  );

  return (
    <nav
      aria-label={labels.group}
      className={cn(
        "flex items-center gap-0.5 rounded-[4px] p-0.5",
        dark ? "ring-1 ring-cream/25" : "bg-paper ring-1 ring-line",
        className,
      )}
    >
      {lang === "en" ? current("en") : link("en")}
      {lang === "zh" ? current("zh") : link("zh")}
    </nav>
  );
}
