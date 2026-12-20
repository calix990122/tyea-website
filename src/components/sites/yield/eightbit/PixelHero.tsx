import type { CSSProperties } from "react";
import { commonCopy } from "@/content/copy/common";
import { tyeaCopy } from "@/content/copy/tyea";
import { asset } from "@/lib/assets";
import { HTML_LANG, type Lang } from "@/lib/i18n";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Rich } from "../inner/Rich";
import styles from "./eightbit.module.css";
import { MotionToggle } from "./MotionToggle";
import { PX, PixelArt, SPARKLE } from "./PixelArt";
import { PixelButton } from "./PixelButton";
import { Skyline } from "./Skyline";
import { Sky } from "./Sky";

/**
 * The top of the 8.bit.money page, drawn like one of its videos: a dithered
 * night sky with stars, the name in chunky gold pixel letters, "What if…?",
 * the intro in a game's dialog box, the coin floating and the pixel city
 * below. The letters drop in on load (transform only: the title is painted
 * at once); the text lifts away and the sky and city move at their own
 * speeds as the page scrolls.
 */
export function PixelHero({ lang }: { lang: Lang }) {
  const c = tyeaCopy[lang].eightBitPage;
  const s = site.eightBitMoney;
  const newTab = commonCopy[lang].opensInNewTab;
  const letters = Array.from(s.name);

  return (
    <section aria-labelledby="eightbit-title" className={styles.hero}>
      <Sky />

      <div className={cn("y-container", styles.heroInner)}>
        <div className={styles.heroText}>
          <p className={styles.pxLabel}>
            {c.eyebrow.map((item, i) => (
              <span key={item} className="inline-flex items-center gap-3">
                {i > 0 ? <span aria-hidden="true" className={styles.pxDot} /> : null}
                {item}
              </span>
            ))}
          </p>

          {/* The letters are split for the drop-in, so screen readers get the name whole. */}
          <h1 id="eightbit-title" lang={HTML_LANG.en} className={styles.logoTitle}>
            <span className="sr-only">{s.name}</span>
            <span aria-hidden="true">
              {letters.map((ch, i) => (
                <span key={i} className={styles.letter} style={{ "--i": i } as CSSProperties}>
                  {ch}
                </span>
              ))}
            </span>
          </h1>

          {/* The pixel font has no "…", so the motif uses three dots. */}
          <p aria-hidden="true" lang={HTML_LANG.en} className={styles.whatIf}>
            <span>
              <span className={styles.whatIfMark}>{c.whatIf.replace(/…\?$/u, "")}</span>
              {c.whatIf.endsWith("…?") ? "...?" : null}
            </span>
            <span className={cn(styles.caret, styles.loop)} />
        {/* Rides with the line, so it never lands on the text at any screen size. */}
        <PixelArt
          rows={SPARKLE}
          palette={{ w: PX.g }}
          className={cn(styles.whatIfSparkle, styles.twinkle, styles.loop)}
          style={{ "--d": "1.8s" } as CSSProperties}
        />
          </p>

          <div className={styles.dialog}>
            <p className={styles.lead}>
              <Rich text={c.intro} lang={lang} />
            </p>
            <p className={cn("mt-3 text-[1rem] leading-relaxed", styles.muted)}>
              <Rich text={c.audience} lang={lang} />
            </p>
          </div>

          <div className={styles.heroActions}>
            <PixelButton href={s.url} newTabLabel={newTab}>
              {c.follow}
            </PixelButton>
            <span className={styles.handle}>{s.handle}</span>
          </div>
        </div>

        <div aria-hidden="true" className={styles.coinParallax}>
          <div className={styles.coinStage} data-magnetic="0.12">
            <span className={styles.coinFlip}>
              {/* eslint-disable-next-line @next/next/no-img-element -- static export, 26 × 27 sprite cut from the profile picture */}
              <img
                src={asset("/sites/yield/8bit/coin.png")}
                width={26}
                height={27}
                alt=""
                className={cn(styles.coin, styles.loop)}
              />
            </span>
            <span className={cn(styles.coinShadow, styles.loop)} />
            <PixelArt
              rows={SPARKLE}
              palette={{ w: PX.w }}
              className={cn(styles.coinSparkle, styles.twinkle, styles.loop)}
              style={{ right: "2%", top: "4%", "--d": "0.4s" } as CSSProperties}
            />
            <PixelArt
              rows={SPARKLE}
              palette={{ w: PX.g }}
              className={cn(styles.coinSparkle, styles.twinkle, styles.loop)}
              style={{ left: "0%", bottom: "26%", "--d": "1.7s" } as CSSProperties}
            />
          </div>
        </div>
      </div>

      <div className={styles.skylineWrap}>
        <Skyline />
        <MotionToggle labels={{ ...c.pause, space: lang === "en" }} />
      </div>
    </section>
  );
}
