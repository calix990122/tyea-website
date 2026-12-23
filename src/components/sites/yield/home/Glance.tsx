import Link from "next/link";
import type { CSSProperties } from "react";
import { commonCopy } from "@/content/copy/common";
import { homeACopy, type GlanceStatCopy } from "@/content/copy/home-a";
import { asset } from "@/lib/assets";
import {
  episodeLabel,
  getAllShorts,
  getEpisodes,
  shortThumbnail,
  youtubeShortUrl,
  type Short,
} from "@/lib/episodes";
import { HTML_LANG, ROUTES, localePath, type Lang } from "@/lib/i18n";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Rich } from "../inner/Rich";
import { RevealWords } from "../motion/RevealWords";
import { ZhText } from "../text/ZhText";
import { ArrowRight, ArrowUpRight } from "../ui/Icons";
import { RollText, SmartLink } from "../ui/primitives";
import { WordChunks } from "./a/WordChunks";
import styles from "./a/glance.module.css";

const delay = (ms: number) => ({ "--reveal-delay": `${ms}ms` }) as CSSProperties;

type Fact = GlanceStatCopy & { accent?: boolean };
type YouTubeShort = Short & { youtubeId: string };

/**
 * The Short in the tall panel, from the newest episode that has one on YouTube
 * (a new episode's Shorts go up later than the episode): its Short marked
 * `"featured": true` in yield-episodes.json, otherwise its first Short on YouTube.
 * Which Short to feature is an editorial call (some are still being
 * fact-checked), so it is made in the data, never here.
 */
function featuredShort(shorts: Short[]): YouTubeShort | undefined {
  const onYouTube = shorts.filter((s): s is YouTubeShort => s.youtubeId !== null);
  return onYouTube.find((s) => s.featured === true) ?? onYouTube[0];
}

/**
 * At a glance (reference vp-08: a tall picture on the left, big numbers in
 * two columns with hairlines on the right, a short paragraph at the bottom).
 * Every number is real: the two counts come from yield-episodes.json, the rest
 * from the brief. One small terracotta bar marks the last fact; no sage.
 * The heading comes first in the DOM (reading and tab order); from md the
 * grid puts the picture on its left, as in the reference.
 */
export function Glance({ lang }: { lang: Lang }) {
  const c = homeACopy[lang].glance;
  const episode = getEpisodes().find((ep) => featuredShort(ep.shorts));
  const short = episode ? featuredShort(episode.shorts) : undefined;
  const cover = short ? shortThumbnail(short.youtubeId) : null;

  const facts: Fact[] = [
    { value: String(getEpisodes().length), label: c.episodesLabel },
    { value: String(getAllShorts().length), label: c.shortsLabel },
    c.minutes,
    c.languages,
    c.ages,
    { ...c.free, accent: true },
  ];

  const [pitchStart, pitchEnd = ""] = c.pitch.split("{org}");
  const namesOrg = c.pitch.includes("{org}");
  /* 繁中 lines break between words only. */
  const words = (text: string) => (lang === "zh" ? <WordChunks text={text} /> : text);

  return (
    <section aria-labelledby="home-glance-title" className="pb-[var(--section-y)]">
      <div className="y-container grid gap-x-[var(--gutter)] md:grid-cols-12 md:grid-rows-[auto_1fr]">
        <h2
          id="home-glance-title"
          className="y-label text-muted-ink md:col-span-7 md:col-start-6 md:row-start-1 lg:col-span-8 lg:col-start-5"
          data-reveal
          data-reveal-fx="mask"
        >
          <RevealWords text={c.title} />
        </h2>

        {/* Left: the tall picture (reference lab photo), spanning both rows from md.
            It opens from a rounded inset as it arrives (clip) while the cover settles from a zoom. */}
        <div className="mt-5 md:col-span-5 md:col-start-1 md:row-span-2 md:row-start-1 md:mt-0 lg:col-span-4">
          {episode && short && cover ? (
            <SmartLink
              href={youtubeShortUrl(short.youtubeId)}
              newTabLabel={commonCopy[lang].opensInNewTab}
              className="group block focus-visible:outline-offset-4"
              data-cursor={commonCopy[lang].cursor.play}
            >
              <span
                data-reveal
                data-reveal-fx="clip"
                className={cn(
                  styles.panel,
                  "relative block aspect-[4/5] overflow-hidden rounded-[4px] bg-sand md:aspect-[9/16]",
                )}
              >
                <span className={styles.zoom}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-optimised file */}
                  <img
                    src={cover.src}
                    width={cover.width}
                    height={cover.height}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover object-top transition-transform duration-[900ms] ease-[var(--ease-out-quart)] group-hover:scale-[1.04]"
                  />
                </span>
                <span
                  aria-hidden="true"
                  className="absolute top-3 right-3 grid size-10 place-items-center rounded-[4px] bg-espresso text-cream opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100"
                >
                  <ArrowUpRight size={18} className="y-arrow" />
                </span>
              </span>
              <span className="mt-4 flex flex-col gap-1.5">
                <span className="sr-only">
                  {c.watchShort}
                  {lang === "zh" ? "：" : ": "}
                </span>
                <span className="y-label text-muted-ink">
                  {episodeLabel(episode)} · {c.shortWord}
                </span>
                <span lang={HTML_LANG[lang]} className="text-[0.9375rem] leading-snug text-pretty">
                  {/* An English phrase in a 繁中 title keeps lang="en" (as on the Short cards). */}
                  {lang === "zh" ? <ZhText text={short.title.zh} /> : <Rich text={short.title.en} lang="en" />}
                </span>
              </span>
            </SmartLink>
          ) : (
            <div className="grid aspect-[4/5] place-items-center rounded-[4px] bg-sand md:aspect-[9/16]">
              {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-optimised file */}
              <img
                src={asset("/sites/yield/brand/logo-mark-320.webp")}
                width={160}
                height={160}
                alt=""
                loading="lazy"
                decoding="async"
                className="size-40"
              />
            </div>
          )}
        </div>

        {/* Right, under the heading: the facts on top, the paragraph at the bottom. */}
        <div className="mt-12 flex flex-col justify-between gap-12 md:col-span-7 md:col-start-6 md:row-start-2 md:mt-5 lg:col-span-8 lg:col-start-5">
          <dl className="grid grid-cols-2 gap-x-[var(--gutter)]">
            {facts.map((fact, i) => (
              <div
                key={fact.label}
                data-reveal
                style={delay(i * 80)}
                className={cn(styles.stat, "flex flex-col-reverse justify-end gap-3 pt-5 pb-8 md:pb-10")}
              >
                <dt className="y-label max-w-[22rem] text-muted-ink">{fact.label}</dt>
                <dd className="y-num">
                  {fact.value}
                  {fact.accent ? <span aria-hidden="true" className={styles.accent} /> : null}
                </dd>
              </div>
            ))}
          </dl>

          <div data-reveal className="flex flex-col items-start gap-5">
            <p className={cn("max-w-[33rem] text-[1.0625rem] leading-[1.6] md:text-lg", lang === "zh" && "break-keep")}>
              {words(pitchStart)}
              {namesOrg ? (
                <>
                  <span lang={lang === "zh" ? HTML_LANG.en : undefined}>{site.org.name}</span>
                  {words(pitchEnd)}
                </>
              ) : null}
            </p>
            <Link
              href={localePath(lang, ROUTES.about)}
              className="inline-flex min-h-11 items-center gap-2 border-b border-espresso/25 font-display text-[0.9375rem] font-semibold transition-colors duration-300 hover:border-espresso"
            >
              <RollText>{c.more}</RollText>
              <ArrowRight className="y-arrow" size={18} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
