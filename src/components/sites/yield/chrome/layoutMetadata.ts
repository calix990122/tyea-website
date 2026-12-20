import type { Metadata, Viewport } from "next";
import { site } from "@/lib/site";

/** Shared defaults for both root layouts; each page adds its own title/description/alternates. */
export const rootMetadata: Metadata = {
  metadataBase: new URL(`${site.url}/`),
  applicationName: site.name,
  authors: [{ name: site.founder.display.en }],
  creator: site.founder.display.en,
  publisher: site.org.name,
  keywords: [
    "TYEA",
    "YIELD by TYEA",
    "YIELD TYEA",
    "Taiwan Youth Economics Academy",
    "8.bit.money",
    "Cheng-Hsi Lu",
    "Calix Lu",
    "呂乘曦",
    "financial literacy Taiwan",
    "personal finance for students",
    "學校沒教的理財課",
    "理財教育",
    "高中生理財",
  ],
  formatDetection: { telephone: false, email: false, address: false },
  robots: { index: true, follow: true },
  // Google Search Console ownership check for https://tyea-website.vercel.app/ (URL-prefix property).
  // Keep it while that property is in use; a custom domain gets its own property and token.
  verification: { google: "gK-7-HVVE7ePW5QH8vPAZPMXdXZOGP1MhOgWpFIyvUU" },
};

export const rootViewport: Viewport = {
  themeColor: "#f6f4f1",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};
