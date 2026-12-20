import type { SVGProps } from "react";
import { commonCopy } from "@/content/copy/common";
import { homeACopy } from "@/content/copy/home-a";
import { asset } from "@/lib/assets";
import { HAN } from "@/lib/cjk";
import { HTML_LANG, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Play } from "../ui/Icons";
import { FilmScrub } from "./a/FilmScrub";
import styles from "./a/film.module.css";

/**
 * The opening titles: 1280×720 for most screens, 640×360 for phones, and the poster
 * (what plays without scrubbing), plus -scrub (1920 wide) and -scrub-1280 (phones):
 * short-GOP encodes for scrubbing.
 */
const FILM = "/sites/yield/video/yield-opening";
/** The poster is this moment of the film, and playback starts from it, so the picture never jumps. */
const FROM_POSTER = "#t=3.2";

function Pause(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width={14} height={14} viewBox="0 0 24 24" aria-hidden focusable={false} {...props}>
      <path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z" fill="currentColor" />
    </svg>
  );
}

/**
 * The film's words as the 繁中 transcript quotes them in English
 * (「Money lessons school skips.」) are marked lang="en", so a screen reader
 * reads them with an English voice.
 */
function Transcript({ text, lang }: { text: string; lang: Lang }) {
  if (lang === "en") return text;
  return text.split(/(?<=「)([^「」]*)(?=」)/u).map((part, i) =>
    i % 2 === 1 && /[A-Za-z]/.test(part) && !HAN.test(part) ? (
      <span key={i} lang={HTML_LANG.en}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}

/**
 * The opening titles of YIELD, right after the hero, as a scroll-scrubbed
 * pinned scene (like "Why YIELD"): the section is several screens tall, the
 * film's frame sticks to the screen and the page's scroll moves the film
 * itself, frame by frame, forward as you scroll down and backward as you
 * scroll up (motion/dom/scrub.ts; the CSS that pins it is film.module.css).
 * While pinned the film fills the whole screen (letterboxed on the film's own
 * cream) and the fixed header slides away until the scene has scrolled past.
 * Outside the pinned scene the frame opens from an inset box as it arrives (fx-expand).
 *
 * Under reduced motion, with Data Saver, on a short screen, or if the scrub
 * file will not play, the section is not tall: the poster waits for a Play
 * button (and a click on the film), then the film plays once, with Pause.
 * Without JavaScript it is a plain <video controls preload="none" poster>:
 * nothing downloads until someone presses play.
 *
 * The section's name (a hidden heading) and what the film shows (a hidden
 * caption, in the page's language) are for screen readers. The scrub files
 * have a key frame every 6 frames, so a seek to any moment is cheap;
 * only the controller names them, once the band is near the screen.
 */
export function FilmBand({ lang }: { lang: Lang }) {
  const c = homeACopy[lang].film;
  const named = (verb: string) => (lang === "en" ? `${verb} ${c.what}` : `${verb}${c.what}`);
  return (
    <section aria-labelledby="film-title" className={cn("bg-sand", styles.band)}>
      <FilmScrub className={styles.scene}>
        <div className={styles.stage}>
          <h2 id="film-title" className="sr-only">
            {c.label}
          </h2>
          <div className={styles.box}>
            <figure
              className={cn("fx-expand", styles.frame)}
              data-scrub-surface
              data-video-cursor={commonCopy[lang].cursor.play}
            >
              <video
                controls
                muted
                playsInline
                preload="none"
                poster={asset(`${FILM}.webp`)}
                width={1920}
                height={1080}
                aria-label={c.label}
                className={styles.video}
                data-scrub-src={asset(`${FILM}-scrub.mp4`)}
                data-scrub-src-small={asset(`${FILM}-scrub-1280.mp4`)}
              >
                <source src={asset(`${FILM}-640.mp4`) + FROM_POSTER} type="video/mp4" media="(max-width: 40rem)" />
                <source src={asset(`${FILM}-1280.mp4`) + FROM_POSTER} type="video/mp4" />
              </video>
              <figcaption className="sr-only">
                <Transcript text={c.transcript} lang={lang} />
              </figcaption>
            </figure>
            {/* Over the film's corner, outside the frame that opens (never clipped by it).
                Only in the fallback mode (the controller sets data-scrub-state="play"). */}
            <button type="button" data-scrub-toggle className={cn("y-js-only", styles.toggle)}>
              <span data-video-swap aria-hidden="true">
                <Pause data-video-when="on" />
                <Play data-video-when="off" size={14} />
              </span>
              <span data-video-swap aria-hidden="true" className={styles.label}>
                <span data-video-when="on">{c.pause}</span>
                <span data-video-when="off">{c.play}</span>
              </span>
              {/* The name in one piece ("Pause the opening titles"): the visible
                  word plus a hidden rest would be read with a gap in 繁中. */}
              <span className="sr-only">
                <span data-video-when="on">{named(c.pause)}</span>
                <span data-video-when="off">{named(c.play)}</span>
              </span>
            </button>
          </div>
          <p className={cn("y-label text-muted-ink", styles.hint)}>{c.hint}</p>
          <div aria-hidden="true" className={styles.meter}>
            <span className={styles.fill} />
          </div>
        </div>
      </FilmScrub>
    </section>
  );
}
