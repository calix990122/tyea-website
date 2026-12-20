import type { CSSProperties } from "react";
import { tyeaCopy } from "@/content/copy/tyea";
import { asset } from "@/lib/assets";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Rich } from "../inner/Rich";
import { RevealWords } from "../motion/RevealWords";
import styles from "./eightbit.module.css";
import { LEVEL_ICONS, PX, PixelArt } from "./PixelArt";

/**
 * "How 8.bit.money is made", drawn as a game's level map: the four steps of
 * the code-and-AI pipeline are levels 01-04, each with a pixel icon. On wide
 * screens a dotted path runs above them and the coin travels along it as
 * the page scrolls. It says plainly that the voice is AI (the brief: be
 * open about the AI voice and the automation).
 */
export function HowItsMade({ lang }: { lang: Lang }) {
  const c = tyeaCopy[lang].eightBitPage.how;
  return (
    <section aria-labelledby="eightbit-how" className={styles.section}>
      <div className="y-container">
        <div className={styles.sectionHeadText} data-lag="0.1">
          <p className={styles.pxLabel}>
            <span aria-hidden="true" className={styles.pxDot} />
            {c.eyebrow}
          </p>
          <h2 id="eightbit-how" className={styles.pxTitle} data-reveal data-reveal-fx="mask">
            <RevealWords text={c.title} />
          </h2>
          <p className={cn(styles.lead, styles.muted, "max-w-[44rem]")} data-reveal>
            <Rich text={c.intro} lang={lang} />
          </p>
        </div>

        <div className={styles.levelMap}>
          <div aria-hidden="true" className={styles.track}>
            <span className={styles.trackLine} />
            <span className={styles.trackFill} />
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, 26 × 27 sprite */}
            <img src={asset("/sites/yield/8bit/coin.png")} width={26} height={27} alt="" className={styles.runner} />
          </div>
          <ol className={styles.levels}>
            {c.steps.map((step, i) => (
              <li
                key={step.title}
                className={styles.levelItem}
                data-reveal
                data-reveal-fx="pop"
                style={{ "--reveal-delay": `${i * 120}ms` } as CSSProperties}
              >
                <div className={styles.level}>
                  <div className={styles.levelTop}>
                    <p className={styles.levelTag}>
                      {c.level} {String(i + 1).padStart(2, "0")}
                    </p>
                    <PixelArt rows={LEVEL_ICONS[i % LEVEL_ICONS.length]} palette={PX} className={styles.levelIcon} />
                  </div>
                  <h3 className={styles.levelTitle}>{step.title}</h3>
                  <p className={styles.levelBody}>
                    <Rich text={step.body} lang={lang} />
                  </p>
                  <p className={styles.levelTools}>
                    <Rich text={step.tools} lang={lang} />
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
