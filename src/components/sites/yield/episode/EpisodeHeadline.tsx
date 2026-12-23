import { episodeHeadline, type Episode } from "@/lib/episodes";
import { HTML_LANG, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Rich } from "../inner/Rich";
import { WordChunks } from "../home/a/WordChunks";

/**
 * An episode's title in the page's language: the English title on English
 * pages, the headline of the published 繁中 YouTube title on 繁中 pages.
 */
export function EpisodeHeadline({ ep, lang, className }: { ep: Pick<Episode, "title">; lang: Lang; className?: string }) {
  return lang === "zh" ? (
    <span lang={HTML_LANG.zh} className={cn("y-zh break-keep", className)}>
      <WordChunks text={episodeHeadline(ep)} />
    </span>
  ) : (
    <span lang={HTML_LANG.en} className={cn("text-pretty", className)}>
      <Rich text={ep.title.en} />
    </span>
  );
}
