import type { MetadataRoute } from "next";
import { getEpisodes } from "@/lib/episodes";
import { HTML_LANG, ROUTES, localePath } from "@/lib/i18n";
import { absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const episodes = getEpisodes();
  const latest = episodes[0]?.publishedAt ?? undefined;
  const pages: { path: string; lastModified?: string; priority: number }[] = [
    { path: ROUTES.home, lastModified: latest, priority: 1 },
    { path: ROUTES.yield, lastModified: latest, priority: 0.9 },
    { path: ROUTES.episodes, lastModified: latest, priority: 0.9 },
    ...episodes.map((ep) => ({ path: ROUTES.episode(ep.slug), lastModified: ep.publishedAt ?? undefined, priority: 0.8 })),
    { path: ROUTES.eightBitMoney, priority: 0.8 },
    { path: ROUTES.about, priority: 0.7 },
    { path: ROUTES.guests, priority: 0.6 },
    { path: ROUTES.schools, priority: 0.6 },
    { path: ROUTES.contact, priority: 0.5 },
  ];

  return pages.flatMap(({ path, lastModified, priority }) =>
    (["en", "zh"] as const).map((lang) => ({
      url: absoluteUrl(localePath(lang, path)),
      ...(lastModified ? { lastModified } : {}),
      priority: lang === "en" ? priority : Math.round(priority * 90) / 100,
      alternates: {
        languages: {
          [HTML_LANG.en]: absoluteUrl(localePath("en", path)),
          [HTML_LANG.zh]: absoluteUrl(localePath("zh", path)),
        },
      },
    })),
  );
}
