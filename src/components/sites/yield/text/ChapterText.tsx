import { HTML_LANG, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Rich } from "../inner/Rich";
import { ZhText } from "./ZhText";

/**
 * A chapter or question title in one language. Chinese breaks only between
 * words, never inside one; English keeps number groups whole. Server-only,
 * like ZhText.
 */
export function ChapterTitle({ text, textLang, className }: { text: string; textLang: Lang; className?: string }) {
  return textLang === "zh" ? (
    <span lang={HTML_LANG.zh} className={cn(className, "break-keep text-pretty")}>
      <ZhText text={text} />
    </span>
  ) : (
    <span lang={HTML_LANG.en} className={cn(className, "text-pretty")}>
      <Rich text={text} lang="en" />
    </span>
  );
}
