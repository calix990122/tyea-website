import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { SmartLink } from "../ui/primitives";
import styles from "./eightbit.module.css";
import { PX, PixelArt } from "./PixelArt";

const ARROW = ["...g...", "...gg..", "gggggg.", "ggggggg", "gggggg.", "...gg..", "...g..."];
const OUT = ["..ggggg", "....ggg", "...gggg", "..ggg.g", ".ggg...", "ggg....", "gg....."];

/**
 * 8.bit.money's button: flat colour, a bevel and a hard black shadow; it
 * presses down when clicked. "gold" for the main action, "ghost" (navy)
 * for the second. At least 48px tall.
 */
export function PixelButton({
  href,
  children,
  tone = "gold",
  newTabLabel,
  className,
}: {
  href: string;
  children: ReactNode;
  tone?: "gold" | "ghost";
  newTabLabel?: string;
  className?: string;
}) {
  const external = /^https?:\/\//.test(href);
  return (
    <SmartLink
      href={href}
      newTabLabel={newTabLabel}
      className={cn(styles.pxButton, tone === "ghost" && styles.pxButtonGhost, className)}
    >
      <span>{children}</span>
      <PixelArt
        rows={external ? OUT : ARROW}
        palette={{ g: tone === "gold" ? PX.N : "#fefbea" }}
        className={styles.pxButtonIcon}
      />
    </SmartLink>
  );
}
