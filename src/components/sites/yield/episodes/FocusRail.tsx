"use client";

import type { FocusEvent, ReactNode } from "react";
import { keepInRow } from "./keepInRow";

/**
 * The list element of a Shorts row. On phones the row swipes sideways with
 * scroll snapping; when a card inside it takes keyboard focus, the card is
 * brought fully into view (aligned to its snap position) instead of being
 * left cut off at the screen edge. From md up the row is a grid and this
 * does nothing.
 */
export function FocusRail({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  const onFocus = (e: FocusEvent<HTMLUListElement>) => {
    const target = e.target;
    if (!(target instanceof Element)) return;
    const item = target.closest("li");
    if (item && item.parentElement === e.currentTarget) keepInRow(e.currentTarget, item, "start");
  };
  return (
    <ul aria-label={label} className={className} onFocus={onFocus}>
      {children}
    </ul>
  );
}
