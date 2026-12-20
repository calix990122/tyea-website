"use client";

import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { requestSeek } from "./YouTubePlayer";

/**
 * A link to a moment in the video. With the on-page player available it
 * jumps the player there; otherwise (no JS, artifact preview) it opens
 * YouTube at that timestamp. Other attributes (e.g. data-magnetic for the
 * pointer effects) are passed on to the link.
 */
export function SeekLink({
  youtubeId,
  t,
  href,
  className,
  children,
  linkOutOnly = false,
  ...rest
}: {
  youtubeId: string;
  t: number;
  href: string;
  className?: string;
  children: ReactNode;
  linkOutOnly?: boolean;
} & Omit<ComponentPropsWithoutRef<"a">, "href" | "className" | "children" | "target" | "rel" | "onClick">) {
  return (
    <a
      {...rest}
      href={href}
      className={className}
      target={linkOutOnly ? "_blank" : undefined}
      rel={linkOutOnly ? "noopener noreferrer" : undefined}
      onClick={(e) => {
        if (linkOutOnly) return;
        // Ctrl/Cmd/Shift/Alt-click or a middle click: let the browser open YouTube in a new tab or window.
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        if (requestSeek({ youtubeId, t })) e.preventDefault();
      }}
    >
      {children}
    </a>
  );
}
