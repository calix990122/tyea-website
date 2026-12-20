"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { startDepth, type DepthHandle } from "./dom/depth";

/**
 * Runs the layered-depth controller (dom/depth.ts): elements marked
 * data-speed or data-lag move at their own rate as the page glides. Looks
 * for them again on every route change. Mouse and trackpad only; off under
 * reduced motion. Render it once, in RootDocument.
 */
export function Depth() {
  const pathname = usePathname();
  const handle = useRef<DepthHandle | null>(null);

  useEffect(() => {
    const controller = startDepth();
    handle.current = controller;
    return () => {
      controller.cleanup();
      handle.current = null;
    };
  }, []);

  useEffect(() => {
    handle.current?.rescan();
  }, [pathname]);

  return null;
}
