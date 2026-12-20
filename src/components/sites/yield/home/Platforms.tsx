import type { CSSProperties } from "react";
import { commonCopy } from "@/content/copy/common";
import { fill, homeBCopy } from "@/content/copy/home-b";
import { asset } from "@/lib/assets";
import { HTML_LANG, ROUTES, localePath, type Lang } from "@/lib/i18n";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Rich } from "../inner/Rich";
import { RevealWords } from "../motion/RevealWords";
import { ArrowRight, ArrowUpRight, PlatformIcon, type PlatformKey } from "../ui/Icons";
import { Eyebrow, SmartLink } from "../ui/primitives";
import styles from "./b/Platforms.module.css";

/*
 * Reference: "The partner of choice for large grocery retailers." (home vp-12,
 * desktop-sec-partners). Heading starting on the second tile column, then a
 * grid of light tiles (glyph centred, small label bottom-left) with empty
 * cells between them and one solid tile with an arrow at the end.
 * From lg up the grid rows carry the tile shape (b/Platforms.module.css).
 *
 * Motion: the heading's words rise out of their masks, the line under it
 * fades up, and the tiles grow in one after another in reading order
 * (reveal "scale", 70 ms apart). On hover or keyboard focus a tile's fill
 * wipes up, its glyph grows a little and its arrow nudges.
 */

type Tile =
  | { kind: "platform"; key: PlatformKey; label: string; handle: string | null; href: string }
  | { kind: "related"; name: string; handle: string; href: string }
  | { kind: "subscribe"; href: string };

/* From xl up the tiles sit in a 4 x 2 grid. These cells stay empty, in this
   order, when there are fewer than 8 tiles (6 tiles: the reference pattern). */
const HOLE_ORDER = [2, 4, 5];
const XL_COL = ["xl:col-start-1", "xl:col-start-2", "xl:col-start-3", "xl:col-start-4"];
const XL_ROW = ["xl:row-start-1", "xl:row-start-2"];

function xlCells(count: number): number[] | null {
  if (count < 5 || count > 8) return null;
  const holes = new Set(HOLE_ORDER.slice(0, 8 - count));
  const cells: number[] = [];
  for (let cell = 0; cells.length < count; cell++) if (!holes.has(cell)) cells.push(cell);
  return cells;
}

/* YouTube's own "subscribe" prompt opens when this parameter is on the channel link. */
function subscribeUrl(channel: string): string {
  return `${channel}${channel.includes("?") ? "&" : "?"}sub_confirmation=1`;
}

export function Platforms({ lang }: { lang: Lang }) {
  const c = homeBCopy[lang].platforms;
  const common = commonCopy[lang];
  const newTab = common.opensInNewTab;
  const related = site.eightBitMoney;

  const platforms: Tile[] = [
    { kind: "platform", key: "youtube", label: common.platforms.youtube, handle: site.handle, href: site.links.youtube },
    { kind: "platform", key: "instagram", label: common.platforms.instagram, handle: site.handle, href: site.links.instagram },
    { kind: "platform", key: "tiktok", label: common.platforms.tiktok, handle: site.handle, href: site.links.tiktok },
  ];
  if (site.links.threads) {
    platforms.push({ kind: "platform", key: "threads", label: common.platforms.threads, handle: site.handle, href: site.links.threads });
  }
  if (site.links.linkedin) {
    platforms.push({ kind: "platform", key: "linkedin", label: common.platforms.linkedin, handle: null, href: site.links.linkedin });
  }
  const tiles: Tile[] = [
    ...platforms,
    { kind: "related", name: related.name, handle: related.handle, href: localePath(lang, ROUTES.eightBitMoney) } as const,
    { kind: "subscribe", href: subscribeUrl(site.links.youtube) },
  ];
  const cells = xlCells(tiles.length);
  const oddPlatforms = platforms.length % 2 === 1;

  return (
    <section aria-labelledby="home-platforms-title" className="py-[var(--section-y)]">
      <div className="y-container">
        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-3 xl:grid-cols-4">
          <div className="col-span-2 flex flex-col gap-5 lg:col-start-2 xl:col-start-2">
            <Eyebrow items={[c.eyebrow, site.handle]} className="text-muted-ink" />
            <h2 id="home-platforms-title" className="y-h2" data-reveal data-reveal-fx="mask">
              <RevealWords text={c.title} />
            </h2>
            <p
              className="y-lead max-w-[34rem] text-muted-ink"
              data-reveal
              style={{ "--reveal-delay": "160ms" } as CSSProperties}
            >
              <Rich text={fill(c.intro, { handle: site.handle })} lang={lang} />
            </p>
          </div>
        </div>

        <div className={cn("mt-14 md:mt-20", styles.tiles)}>
          <ul className={cn("grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4", styles.grid)}>
            {tiles.map((tile, i) => {
              const cell = cells?.[i];
              const place = cell === undefined ? "" : cn(XL_COL[cell % 4], XL_ROW[Math.floor(cell / 4)]);
              const delay = { "--reveal-delay": `${(cell ?? i) * 70}ms` } as CSSProperties;

              if (tile.kind === "platform") {
                const wide = oddPlatforms && i === platforms.length - 1;
                return (
                  <li key={tile.key} className={cn(wide && "col-span-2 lg:col-span-1", place)} data-reveal data-reveal-fx="scale" style={delay}>
                    <SmartLink
                      href={tile.href}
                      newTabLabel={newTab}
                      className="y-wipe group flex aspect-[4/3] h-full flex-col rounded-[4px] bg-sand p-3 [--wipe:var(--color-line)] sm:p-4 lg:aspect-auto"
                    >
                      <span className="grid flex-1 place-items-center py-2">
                        <PlatformIcon
                          platform={tile.key}
                          size={56}
                          className="size-10 transition-transform duration-700 ease-[var(--ease-out-quart)] group-hover:scale-[1.06] group-focus-visible:scale-[1.06] sm:size-12 xl:size-14"
                        />
                      </span>
                      <span className="flex items-end justify-between gap-3">
                        <span className="flex min-w-0 flex-col gap-1">
                          <span className="y-label">{tile.label}</span>
                          {tile.handle ? <span className="truncate text-[0.8125rem] text-muted-ink">{tile.handle}</span> : null}
                        </span>
                        <ArrowUpRight size={18} className="y-arrow mb-0.5 shrink-0" />
                      </span>
                    </SmartLink>
                  </li>
                );
              }

              if (tile.kind === "related") {
                return (
                  <li key="related" className={cn("col-span-2 lg:col-span-1", place)} data-reveal data-reveal-fx="scale" style={delay}>
                    <SmartLink
                      href={tile.href}
                      newTabLabel={newTab}
                      className="y-wipe group flex h-full flex-col justify-between gap-5 rounded-[4px] bg-sand p-3 [--wipe:var(--color-line)] sm:p-4"
                    >
                      <span className="flex items-start justify-between gap-3">
                        <span className="y-label text-muted-ink">{c.alsoFrom}</span>
                        <ArrowRight size={18} className="y-arrow shrink-0" />
                      </span>
                      <span className="flex items-end gap-4">
                        {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-optimised file */}
                        <img
                          src={asset("/sites/yield/8bit/8bit-money-profile.webp")}
                          width={72}
                          height={72}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className="size-[72px] shrink-0 rounded-[3px] [image-rendering:pixelated]"
                        />
                        <span className="flex min-w-0 flex-col gap-1">
                          <span lang="en" className="font-display text-[1.125rem] leading-tight font-bold">
                            {tile.name}
                          </span>
                          <span className="text-[0.8125rem] text-muted-ink">{tile.handle}</span>
                          <span className="text-[0.8125rem] leading-snug" lang={HTML_LANG[lang]}>
                            {common.footer.eightBitBlurb}
                          </span>
                        </span>
                      </span>
                    </SmartLink>
                  </li>
                );
              }

              return (
                <li key="subscribe" className={cn("col-span-2 lg:col-span-1", place)} data-reveal data-reveal-fx="scale" style={delay}>
                  {/* Espresso focus ring: the default ring takes the tile's cream text colour, invisible on the cream page. */}
                  <SmartLink
                    href={tile.href}
                    newTabLabel={newTab}
                    className="y-wipe group flex h-full min-h-[10rem] flex-col justify-between gap-8 rounded-[4px] bg-espresso p-3 text-cream [--wipe:var(--color-espresso-soft)] focus-visible:outline-espresso sm:p-4"
                  >
                    <span className="y-label text-muted-cream">
                      {common.platforms.youtube} · {site.handle}
                    </span>
                    <span className="flex items-end justify-between gap-4">
                      {/* keep-all: 繁中 breaks only at the spaces, never inside a word like 訂閱 */}
                      <span className="font-display text-[clamp(1.625rem,1.1rem+1.1vw,2.125rem)] leading-[1.05] font-bold tracking-[-0.03em] [word-break:keep-all]">
                        {c.subscribe}
                      </span>
                      <ArrowUpRight size={24} className="y-arrow mb-1 shrink-0" />
                    </span>
                  </SmartLink>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
