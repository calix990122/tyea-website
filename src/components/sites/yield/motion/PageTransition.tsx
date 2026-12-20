"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { startPageTransition, type PageTransitionHandle } from "./dom/transition";
import { transitionLabel, type TransitionLabels } from "./transitionLabel";

/**
 * The page transition's sheet, and the controller that runs it on every
 * click to another page of the site (motion/dom/transition.ts; styles in
 * app/transition.css). Next's router does the navigating, so the header,
 * footer and fonts stay put; a switch of language (another root layout) is
 * a full page load, which PageTransitionBoot picks up on the other side.
 * Render it near the top of <body>, right after PageTransitionBoot.
 * The sheet is decorative (aria-hidden): screen readers hear Next's own
 * route announcement.
 */
export function PageTransition({ labels }: { labels: TransitionLabels }) {
  const router = useRouter();
  const pathname = usePathname();
  const handle = useRef<PageTransitionHandle | null>(null);
  // Refs, so the controller starts once and is never torn down mid-transition.
  const routerRef = useRef(router);
  const labelsRef = useRef(labels);
  // The sheet first shows this page's own name (a page that opens covered);
  // after that the controller writes each destination's name itself, so
  // React never re-renders the label.
  const [initial] = useState(() => transitionLabel(labels, pathname));

  useEffect(() => {
    routerRef.current = router;
    labelsRef.current = labels;
  }, [router, labels]);

  useEffect(() => {
    const controller = startPageTransition({
      navigate: (href) => routerRef.current.push(href),
      prefetch: (href) => routerRef.current.prefetch(href),
      labelFor: (path) => transitionLabel(labelsRef.current, path),
      basePath: process.env.NEXT_PUBLIC_BASE_PATH ?? "",
    });
    handle.current = controller;
    return () => {
      controller.cleanup();
      handle.current = null;
    };
  }, []);

  // The new page is in place: lift the sheet.
  useEffect(() => {
    handle.current?.arrived();
  }, [pathname]);

  return (
    <div className="pt" data-pt-overlay="" data-pt-tone={initial.tone} aria-hidden="true">
      <div className="pt__sheet">
        <div className="pt__label">
          <span className="pt__eyebrow y-label" data-pt-eyebrow="">
            {initial.eyebrow}
          </span>
          <span className="pt__mask">
            <span className="pt__title" data-pt-title="" lang={initial.lang}>
              {initial.title}
            </span>
          </span>
          <span className="pt__rule" />
        </div>
      </div>
      <span className="pt__dither" />
    </div>
  );
}
