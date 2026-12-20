import Script from "next/script";
import { site } from "@/lib/site";

/**
 * Optional, cookie-free analytics. Off by default: set site.json -> analytics
 * to { "provider": "plausible" | "umami" | "cloudflare", "domain": "…" }
 * (see README). With analytics null, a null provider or no domain, nothing
 * loads. src/lib/site.ts stops the build on any other provider name.
 */
export function Analytics() {
  const a = site.analytics;
  if (!a?.provider || !a.domain) return null;
  if (a.provider === "plausible") {
    return <Script defer data-domain={a.domain} src="https://plausible.io/js/script.js" strategy="afterInteractive" />;
  }
  if (a.provider === "umami") {
    return <Script defer data-website-id={a.domain} src="https://cloud.umami.is/script.js" strategy="afterInteractive" />;
  }
  if (a.provider === "cloudflare") {
    return (
      <Script
        defer
        src="https://static.cloudflareinsights.com/beacon.min.js"
        data-cf-beacon={JSON.stringify({ token: a.domain })}
        strategy="afterInteractive"
      />
    );
  }
  return null;
}
