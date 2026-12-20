import { cn } from "@/lib/utils";
import styles from "./eightbit.module.css";

/**
 * The black band that runs across every 8.bit.money video, with its name on
 * repeat. Here it slides sideways as the page scrolls (it never moves on its
 * own). Decorative (aria-hidden): the name is already in the page's title.
 */
export function Ticker({ text, reverse = false }: { text: string; reverse?: boolean }) {
  return (
    <div aria-hidden="true" className={cn(styles.ticker, reverse && styles.tickerReverse)}>
      <div className={styles.tickerTrack}>
        {Array.from({ length: 14 }, (_, i) => (
          <span key={i} className={styles.tickerItem}>
            {text}
          </span>
        ))}
      </div>
    </div>
  );
}
