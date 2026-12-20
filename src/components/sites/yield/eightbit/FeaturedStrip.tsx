import type { CSSProperties } from "react";
import { commonCopy } from "@/content/copy/common";
import { tyeaCopy } from "@/content/copy/tyea";
import { asset } from "@/lib/assets";
import { featuredVideos, type FeaturedVideo } from "@/lib/eightbit";
import { HTML_LANG, type Lang } from "@/lib/i18n";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Rich } from "../inner/Rich";
import { RevealWords } from "../motion/RevealWords";
import { SmartLink } from "../ui/primitives";
import { VideoScope } from "../ui/VideoScope";
import styles from "./eightbit.module.css";
import { PLAY, PX, PixelArt } from "./PixelArt";
import { PixelButton } from "./PixelButton";

type CardCopy = {
  watch: string;
  cursor: string;
  /** "Play with sound", and the cursor's "Play" over a card that plays here. */
  play: string;
  playCursor: string;
  /** English puts a space before the title read after the button's label. */
  space: boolean;
};

/**
 * One featured video: its real cover (9:16) in a pixel frame, its title and
 * "Watch on Instagram". Hover: the frame lifts in steps, the card leans
 * toward the pointer and a label follows it.
 *
 * With an MP4 the video plays here instead. The cover stays until then:
 * hovering the card (or tabbing to it) plays a few silent seconds over it
 * (on a phone: while it is the card most in view), and the card's button
 * plays the whole video with sound and shows its controls, one video at a
 * time (motion/dom/video.ts); on a phone it opens full screen, where the
 * captions can be read. Nothing downloads before. Without JavaScript
 * it is a plain <video controls preload="none"> with the cover as poster.
 * Under that figure (a sibling in the same list item, see ReelLink, so the
 * button's overlay doesn't cover it) a plain "Watch on Instagram" link opens
 * the video's reel in a new tab, when the data file has its link; it works
 * without JavaScript too. Without an MP4 the whole card links to the post on
 * Instagram, or the profile until the post's link is in the data file.
 */
function VideoCard({ video, copy, newTab }: { video: FeaturedVideo; copy: CardCopy; newTab: string }) {
  const poster = video.poster ? asset(video.poster) : undefined;
  if (video.video) {
    return (
      <figure className={cn(styles.coverLink, styles.coverPlayer)} data-video-host data-tilt="5">
        <span className={styles.coverFrame}>
          <span data-video="full" className={styles.coverLayer}>
            {/* No playsinline: an iPhone plays it in its own full-screen player,
                where the captions (part of the picture) can be read. */}
            <video
              controls
              preload="none"
              poster={poster}
              lang={HTML_LANG.en}
              aria-label={video.title}
              className={styles.coverImg}
            >
              <source src={asset(video.video)} type="video/mp4" />
            </video>
          </span>
          {video.preview ? (
            <span data-video="hover" data-video-touch="visible" aria-hidden="true" className={styles.coverLayer}>
              <video muted loop playsInline preload="none" tabIndex={-1} disablePictureInPicture disableRemotePlayback>
                <source data-src={asset(video.preview)} type="video/mp4" />
              </video>
            </span>
          ) : null}
          <span aria-hidden="true" className={cn(styles.coverGlare, "fx-glare")} />
          <span aria-hidden="true" className={cn("y-js-only", styles.playBadge)}>
            <PixelArt rows={PLAY} palette={{ N: PX.N }} className={styles.playIcon} />
          </span>
        </span>
        <figcaption lang={HTML_LANG.en} className={styles.coverTitle}>
          {video.title}
        </figcaption>
        {/* The whole card is this button's target (its ::after covers the card) until the video starts. */}
        <button
          type="button"
          data-video-start
          data-cursor={copy.playCursor}
          data-cursor-tone="px"
          className={cn("y-js-only", styles.coverCta, styles.coverStart)}
        >
          {/* The name in one piece ("Play with sound: …"), as in MotionToggle. */}
          <span aria-hidden="true">{copy.play}</span>
          <span className="sr-only">
            {copy.play}
            {copy.space ? ": " : "："}
            <span lang={HTML_LANG.en}>{video.title}</span>
          </span>
        </button>
      </figure>
    );
  }
  return (
    <SmartLink
      href={video.url ?? site.eightBitMoney.url}
      newTabLabel={newTab}
      className={styles.coverLink}
      data-tilt="5"
      data-cursor={copy.cursor}
      data-cursor-tone="px"
    >
      <span className={styles.coverFrame}>
        {poster ? (
          // eslint-disable-next-line @next/next/no-img-element -- static export, pre-optimised file (lossless WebP, ~5 KB)
          <img
            src={poster}
            width={1080}
            height={1920}
            alt=""
            loading="lazy"
            decoding="async"
            className={cn(styles.coverImg, "fx-zoom")}
          />
        ) : (
          // No cover yet: the coin on the navy of the videos.
          // eslint-disable-next-line @next/next/no-img-element -- static export, pre-optimised file
          <img
            src={asset("/sites/yield/8bit/coin.png")}
            width={26}
            height={27}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-0 m-auto w-1/2 [image-rendering:pixelated]"
          />
        )}
        <span aria-hidden="true" className={cn(styles.coverGlare, "fx-glare")} />
        <span aria-hidden="true" className={styles.playBadge}>
          <PixelArt rows={PLAY} palette={{ N: PX.N }} className={styles.playIcon} />
        </span>
      </span>
      <span lang={HTML_LANG.en} className={styles.coverTitle}>
        {video.title}
      </span>
      <span className={styles.coverCta}>{copy.watch}</span>
    </SmartLink>
  );
}

/** The reel link under a card that plays here (the figure's ::after overlay would cover it inside). */
function ReelLink({ video, copy, newTab }: { video: FeaturedVideo; copy: CardCopy; newTab: string }) {
  if (!video.video || !video.url) return null;
  return (
    <SmartLink href={video.url} newTabLabel={newTab} className={styles.coverReel}>
      <span>{copy.watch}</span>
      {/* The name in one piece ("Watch on Instagram: …"), as on the Play button. */}
      <span className="sr-only">
        {copy.space ? ": " : "："}
        <span lang={HTML_LANG.en}>{video.title}</span>
      </span>
    </SmartLink>
  );
}

/** "Featured": the videos in src/content/8bitmoney-featured.json, plus a link to the full feed. */
export function FeaturedStrip({ lang }: { lang: Lang }) {
  const c = tyeaCopy[lang].eightBitPage.featured;
  const newTab = commonCopy[lang].opensInNewTab;
  const card: CardCopy = {
    watch: c.watch,
    cursor: c.cursor,
    play: c.play,
    playCursor: commonCopy[lang].cursor.play,
    space: lang === "en",
  };
  if (featuredVideos.length === 0) return null;
  return (
    <section aria-labelledby="eightbit-featured" className={styles.section}>
      <div className="y-container">
        <div className={styles.sectionHead}>
          <div className={styles.sectionHeadText} data-lag="0.1">
            <p className={styles.pxLabel}>
              <span aria-hidden="true" className={styles.pxDot} />
              {c.eyebrow}
            </p>
            <h2 id="eightbit-featured" className={styles.pxTitle} data-reveal data-reveal-fx="mask">
              <RevealWords text={c.title} />
            </h2>
            <p className={cn(styles.lead, styles.muted, "max-w-[40rem]")} data-reveal>
              <Rich text={c.intro} lang={lang} />
            </p>
          </div>
          <div className="shrink-0" data-reveal>
            <PixelButton href={site.eightBitMoney.url} tone="ghost" newTabLabel={newTab}>
              {c.all}
            </PixelButton>
          </div>
        </div>
        <VideoScope>
          <ul className={styles.covers}>
            {featuredVideos.map((video, i) => (
              <li
                key={video.title}
                className={video.video && video.url ? styles.coverItem : undefined}
                data-reveal
                data-reveal-fx="pop"
                style={{ "--reveal-delay": `${(i % 4) * 110}ms` } as CSSProperties}
              >
                <VideoCard video={video} copy={card} newTab={newTab} />
                <ReelLink video={video} copy={card} newTab={newTab} />
              </li>
            ))}
          </ul>
        </VideoScope>
        {featuredVideos.some((video) => video.video) ? (
          <p className={cn(styles.muted, styles.coverNote)}>{c.note}</p>
        ) : null}
      </div>
    </section>
  );
}
