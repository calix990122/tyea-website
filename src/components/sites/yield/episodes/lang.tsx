import { HAN } from "@/lib/cjk";
import { HTML_LANG } from "@/lib/i18n";

/**
 * The `lang` value for a piece of episode text, read from its script rather
 * than from the field it sits in: a guest's own English line ("Don't phase
 * out. Don't burn out.") is stored as the 繁中 version too, and must still be
 * read with an English voice. Text with any Chinese character or mark is 繁中.
 * (Mixed-script copy on English pages goes through text/LangRuns instead.)
 */
export function textLang(text: string): string {
  return HAN.test(text) ? HTML_LANG.zh : HTML_LANG.en;
}
