"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";
import { startScrub } from "../../motion/dom/scrub";
import "../../ui/video.css";

/**
 * Client leaf of the film band: runs the scrub controller (motion/dom/scrub.ts)
 * on the tall wrapper it renders. A plain <div>; everything inside is
 * server-rendered and works without JavaScript (a <video controls> on its poster).
 */
export function FilmScrub({ children, ...rest }: ComponentPropsWithoutRef<"div">) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    return startScrub(root);
  }, []);

  return (
    <div ref={ref} data-scrub {...rest}>
      {children}
    </div>
  );
}
