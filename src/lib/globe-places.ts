import { GLOBE_PLACES } from "@/content/globe-places";
import { asset } from "@/lib/assets";
import { featuredVideos } from "@/lib/eightbit";
import {
  episodeLabel,
  episodeThumbnail,
  formatTimestamp,
  getEpisodeBySlug,
  youtubeWatchUrl,
} from "@/lib/episodes";
import { ROUTES, localePath, type Lang } from "@/lib/i18n";
import { site } from "@/lib/site";

/**
 * The globe's places with everything the close-up view shows, resolved at
 * build time (episodes and 8.bit.money videos are read from their JSON
 * files, which client components can't import). A slug or title that
 * doesn't exist stops the build with one line per problem.
 */
export interface JourneyMoment {
  key: string;
  series: "yield" | "8bit";
  /** "YIELD · EP 1" or "8.bit.money". */
  label: string;
  title: string;
  /** The language of `title` (8.bit.money's titles are English on both versions). */
  titleLang: Lang;
  line: string;
  /** Where the mention starts (YIELD), in seconds, and as "9:22". */
  t?: number;
  stamp?: string;
  youtubeId?: string;
  image: { src: string; srcSet?: string; width: number; height: number } | null;
  /** The episode's page on this site, or the reel on Instagram. */
  href: string;
  /** YouTube at that second (YIELD only). */
  watch?: string;
}

export interface JourneyPlace {
  id: string;
  name: string;
  /** The name in the other language, shown small under it. */
  otherName: string;
  lat: number;
  lon: number;
  moments: JourneyMoment[];
}

export function journeyPlaces(lang: Lang): JourneyPlace[] {
  const problems: string[] = [];
  const places = GLOBE_PLACES.map((p) => {
    const moments: JourneyMoment[] = [];
    p.moments.forEach((m, i) => {
      const key = `${p.id}-${i}`;
      if (m.episode) {
        const ep = getEpisodeBySlug(m.episode.slug);
        if (!ep) {
          problems.push(`globe-places.ts, ${p.id}: no episode "${m.episode.slug}"`);
          return;
        }
        moments.push({
          key,
          series: "yield",
          label: `${site.seriesName} · ${episodeLabel(ep)}`,
          title: ep.cardLine[lang],
          titleLang: lang,
          line: m.line[lang],
          t: m.episode.t,
          stamp: formatTimestamp(m.episode.t),
          youtubeId: ep.youtubeId,
          image: episodeThumbnail(ep),
          href: localePath(lang, ROUTES.episode(ep.slug)),
          watch: youtubeWatchUrl(ep.youtubeId, m.episode.t),
        });
      } else if (m.eightBit) {
        const v = featuredVideos.find((f) => f.title === m.eightBit!.title);
        if (!v) {
          problems.push(`globe-places.ts, ${p.id}: no 8.bit.money video titled "${m.eightBit.title}"`);
          return;
        }
        moments.push({
          key,
          series: "8bit",
          label: "8.bit.money",
          title: v.title,
          titleLang: "en",
          line: m.line[lang],
          image: v.poster ? { src: asset(v.poster), width: 540, height: 960 } : null,
          href: v.url ?? site.eightBitMoney.url,
        });
      }
    });
    return {
      id: p.id,
      name: p.name[lang],
      otherName: p.name[lang === "en" ? "zh" : "en"],
      lat: p.lat,
      lon: p.lon,
      moments,
    };
  });
  if (problems.length) throw new Error(`[globe] ${problems.join("\n[globe] ")}`);
  return places;
}
