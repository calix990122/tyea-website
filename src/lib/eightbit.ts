import featuredJson from "@/content/8bitmoney-featured.json";

/**
 * 8.bit.money's featured videos, from src/content/8bitmoney-featured.json.
 * Featuring a new video is a one-entry edit there (README.md, "Feature an
 * 8.bit.money video"). The list is checked here, and a mistake stops `dev`
 * and `build` with one line per problem, like yield-episodes.json.
 */
export interface FeaturedVideo {
  /** The video's own English title (shown in English on both versions). */
  title: string;
  /** The post's Instagram link. null: the card links to the profile instead. */
  url: string | null;
  /** 9:16 cover image under public/ (site path). null: a plain pixel-style card. */
  poster: string | null;
  /** The whole video, MP4 under public/ (site path), played on the page with sound when someone presses Play. null: the card links to Instagram. */
  video: string | null;
  /** A few silent seconds of it, MP4 under public/ (site path), played over the cover on hover, focus or (phones) while most in view. null: none. */
  preview: string | null;
}

const isSitePath = (v: unknown) => typeof v === "string" && v.startsWith("/") && !v.startsWith("//");
const isMp4 = (v: unknown) => isSitePath(v) && String(v).toLowerCase().endsWith(".mp4");

function validate(raw: unknown): FeaturedVideo[] {
  const problems: string[] = [];
  const list = (raw as { videos?: unknown })?.videos;
  if (!Array.isArray(list)) {
    throw new Error('[8bitmoney-featured.json] needs a "videos" list.');
  }
  if (list.length > 6) problems.push(`has ${list.length} videos; feature 6 at most`);
  const videos = list.map((item, i): FeaturedVideo => {
    const v = (item ?? {}) as Record<string, unknown>;
    const at = `video ${i + 1}`;
    if (typeof v.title !== "string" || !v.title.trim()) problems.push(`${at}: "title" is missing`);
    if (v.url != null && !(typeof v.url === "string" && /^https:\/\/(www\.)?instagram\.com\//.test(v.url)))
      problems.push(`${at}: "url" must be an https://www.instagram.com/… link or null`);
    if (v.poster != null && !isSitePath(v.poster)) problems.push(`${at}: "poster" must be a path that starts with "/" or null`);
    if (v.video != null && !isMp4(v.video)) problems.push(`${at}: "video" must be an .mp4 path that starts with "/" or null`);
    if (v.preview != null && !isMp4(v.preview))
      problems.push(`${at}: "preview" must be an .mp4 path that starts with "/" or null`);
    else if (v.preview != null && v.video == null)
      problems.push(`${at}: "preview" needs a "video" too (the preview is a few seconds of it)`);
    return {
      title: String(v.title ?? ""),
      url: (v.url as string | null | undefined) ?? null,
      poster: (v.poster as string | null | undefined) ?? null,
      video: (v.video as string | null | undefined) ?? null,
      preview: (v.preview as string | null | undefined) ?? null,
    };
  });
  if (problems.length) {
    throw new Error(`[8bitmoney-featured.json] ${problems.length} problem(s):\n- ${problems.join("\n- ")}`);
  }
  return videos;
}

export const featuredVideos: FeaturedVideo[] = validate(featuredJson);
