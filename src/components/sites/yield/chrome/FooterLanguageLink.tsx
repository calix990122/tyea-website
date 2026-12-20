"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HTML_LANG, localePath, neutralPath, otherLang, type Lang } from "@/lib/i18n";
import { RollText } from "../ui/primitives";

/** "閱讀中文版" / "Read in English" text link for the footer. */
export function FooterLanguageLink({ lang, label }: { lang: Lang; label: string }) {
  const pathname = usePathname() ?? "/";
  const target = otherLang(lang);
  return (
    <Link
      href={localePath(target, neutralPath(pathname))}
      prefetch={false}
      hrefLang={HTML_LANG[target]}
      lang={HTML_LANG[target]}
      className="y-label inline-flex min-h-11 items-center normal-case"
    >
      <RollText>{label}</RollText>
    </Link>
  );
}
