import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "../globals.css";
import { RootDocument } from "@/components/sites/yield/chrome/RootDocument";
import { rootMetadata, rootViewport } from "@/components/sites/yield/chrome/layoutMetadata";

export const metadata: Metadata = rootMetadata;
export const viewport: Viewport = rootViewport;

/** English root layout: <html lang="en">. English pages live at the site root. */
export default function EnglishLayout({ children }: { children: ReactNode }) {
  return <RootDocument lang="en">{children}</RootDocument>;
}
