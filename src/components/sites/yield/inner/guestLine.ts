import { HAN } from "@/lib/cjk";
import type { Lang, Localized } from "@/lib/i18n";

/**
 * Joins 繁中 phrases the way Taiwan typesetting does: no space between two
 * Chinese characters or marks (總經理林超驊), a half-width space between
 * Chinese and Latin letters or numerals (樂富一號 REIT 總經理).
 */
export function joinZh(parts: string[]): string {
  return parts.filter(Boolean).reduce((acc, part) => {
    if (!acc) return part;
    const tight = HAN.test(acc.slice(-1)) && HAN.test(part.charAt(0));
    return acc + (tight ? "" : " ") + part;
  }, "");
}

/** "Eric Lin, General Manager, Millerful No.1 REIT" / "樂富一號 REIT 總經理林超驊" */
export function guestLine(guest: { name: Localized; role: Localized; org: Localized }, lang: Lang): string {
  const { name, role, org } = guest;
  return lang === "zh" ? joinZh([org.zh, role.zh, name.zh]) : `${name.en}, ${role.en}, ${org.en}`;
}
