import type { CSSProperties } from "react";

/**
 * Pixel art drawn from a text map: one string per row, one character per
 * pixel, "." for empty. Each colour becomes one <path> of unit squares, so a
 * sprite stays crisp at any size. Decorative only (aria-hidden).
 */
export function PixelArt({
  rows,
  palette,
  size,
  className,
  style,
}: {
  rows: string[];
  palette: Record<string, string>;
  /** CSS width; the height follows the map's proportions. */
  size?: string;
  className?: string;
  style?: CSSProperties;
}) {
  const width = Math.max(...rows.map((r) => r.length));
  const height = rows.length;
  const paths = new Map<string, string>();
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const key = row[x];
      if (key === "." || !palette[key]) {
        x += 1;
        continue;
      }
      let run = 1;
      while (row[x + run] === key) run += 1;
      paths.set(key, `${paths.get(key) ?? ""}M${x} ${y}h${run}v1h-${run}z`);
      x += run;
    }
  });
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox={`0 0 ${width} ${height}`}
      shapeRendering="crispEdges"
      className={className}
      style={{ width: size, height: "auto", ...style }}
    >
      {Array.from(paths, ([key, d]) => (
        <path key={key} d={d} fill={palette[key]} />
      ))}
    </svg>
  );
}

/** The colours of 8.bit.money's videos (PICO-8 palette). */
export const PX = {
  k: "#000000",
  n: "#1d2b53",
  N: "#0c1026",
  g: "#ffec27",
  o: "#ffa300",
  b: "#783c14",
  w: "#fff1e8",
  l: "#83769c",
  r: "#ff004d",
  G: "#00e436",
  B: "#29adff",
  s: "#c2c3c7",
} as const;

/** One small icon per step of "How it's made" (12 × 12). */
export const LEVEL_ICONS: string[][] = [
  // research and write: a magnifying glass over a page
  [
    "wwwwwww.....",
    "w.....w.....",
    "w.sss.w.....",
    "w.....w.....",
    "w.ss.gggg...",
    "w...g....g..",
    "w..g.ww...g.",
    "w..g.w....g.",
    "wwwg......g.",
    "....g....g..",
    ".....ggggoo.",
    ".........ooo",
  ],
  // draw: a pencil
  [
    "..........rr",
    ".........rrr",
    "........wwr.",
    ".......gww..",
    "......ggo...",
    ".....ggo....",
    "....ggo.....",
    "...ggo......",
    "..ggo.......",
    ".bbo........",
    ".bb.........",
    "k...........",
  ],
  // voice: a speaker and its sound
  [
    "............",
    ".....g....l.",
    "....gg..l..l",
    "...ggg...l.l",
    "gggggg.l.l.l",
    "gwgggg.l.l.l",
    "gggggg.l.l.l",
    "gggggg.l.l.l",
    "...ggg...l.l",
    "....gg..l..l",
    ".....g....l.",
    "............",
  ],
  // render and publish: a play button on a screen
  [
    "ssssssssssss",
    "s..........s",
    "s...G......s",
    "s...GG.....s",
    "s...GGG....s",
    "s...GGGG...s",
    "s...GGG....s",
    "s...GG.....s",
    "s...G......s",
    "s..........s",
    "ssssssssssss",
    "....ss.ss...",
  ],
];

/** A four-point sparkle (5 × 5). */
export const SPARKLE = ["..w..", "..w..", "wwwww", "..w..", "..w.."];

/** A play triangle for the video cards (5 × 7). */
export const PLAY = ["N....", "NN...", "NNN..", "NNNN.", "NNN..", "NN...", "N...."];
