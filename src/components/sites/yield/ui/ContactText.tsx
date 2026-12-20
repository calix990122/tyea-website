import { commonCopy } from "@/content/copy/common";
import type { Lang } from "@/lib/i18n";
import { site } from "@/lib/site";
import { EmailText } from "./EmailText";

/**
 * The line that goes with a call to get in touch: TYEA's email address once
 * site.json has one, until then YIELD's Instagram handle, with its platform
 * ("@yield_tyea on Instagram") unless a label next to it already says
 * Instagram (`bare`). The links themselves come from contactHref (lib/site.ts).
 */
export function ContactText({ lang, bare = false }: { lang: Lang; bare?: boolean }) {
  if (site.contactEmail) return <EmailText email={site.contactEmail} />;
  return <>{contactLine(lang, bare)}</>;
}

/** The same line as plain text, for an accessible name. */
export function contactLine(lang: Lang, bare = false): string {
  if (site.contactEmail) return site.contactEmail;
  return bare ? site.handle : commonCopy[lang].reach.dm(site.handle);
}
