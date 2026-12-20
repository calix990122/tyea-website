"use client";

import type { ReactNode } from "react";
import { useScrollProgress } from "../../ui/useScrollProgress";

/**
 * Client leaf for pinned scenes: writes the scroll progress (0 → 1) of this
 * tall wrapper to `--progress` on every frame, without re-rendering React.
 * The children are server-rendered; all motion is CSS that reads the number.
 * Under prefers-reduced-motion the hook writes 1 (the finished state).
 */
export function ScrollScene({ className, children }: { className?: string; children: ReactNode }) {
  const { ref } = useScrollProgress<HTMLDivElement>(1);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
