"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";
import { startVideo } from "../motion/dom/video";
import "./video.css";

/**
 * Looks after the videos inside it (motion/dom/video.ts): a muted loop that
 * plays while it is on screen ([data-video="view"]), previews that play on
 * hover or keyboard focus ([data-video="hover"]) and videos with sound that
 * a button starts ([data-video="full"]). A plain <div>: give it the class
 * the layout needs. Everything inside is server-rendered and works without
 * JavaScript (the videos then keep their own controls or their covers).
 */
export function VideoScope({ children, ...rest }: ComponentPropsWithoutRef<"div">) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    return startVideo(root);
  }, []);

  return (
    <div ref={ref} {...rest}>
      {children}
    </div>
  );
}
