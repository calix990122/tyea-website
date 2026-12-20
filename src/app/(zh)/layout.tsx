import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "../globals.css";
import { RootDocument } from "@/components/sites/yield/chrome/RootDocument";
import { rootMetadata, rootViewport } from "@/components/sites/yield/chrome/layoutMetadata";

export const metadata: Metadata = rootMetadata;
export const viewport: Viewport = rootViewport;

/** 繁體中文 root layout: <html lang="zh-Hant-TW">. Chinese pages live under /zh/. */
export default function ChineseLayout({ children }: { children: ReactNode }) {
  return <RootDocument lang="zh">{children}</RootDocument>;
}
