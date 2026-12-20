import { cn } from "@/lib/utils";
import styles from "./eightbit.module.css";

/* A seeded random number generator, so the skyline is the same on every build. */
function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const W = 360; // units across (one unit = one pixel of the art)
const H = 64;

interface Building {
  x: number;
  w: number;
  h: number;
}

function buildings(seed: number, minH: number, maxH: number, minW: number, maxW: number): Building[] {
  const rand = seeded(seed);
  const list: Building[] = [];
  let x = -Math.floor(rand() * 8);
  while (x < W) {
    const w = minW + Math.floor(rand() * (maxW - minW + 1));
    const h = minH + Math.floor(rand() * (maxH - minH + 1));
    list.push({ x, w, h });
    x += w + Math.floor(rand() * 3);
  }
  return list;
}

const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h-${w}z`;

/**
 * The pixel city along the bottom of 8.bit.money's videos: a far row of
 * buildings, a near row with lit windows (a few blink), and the ground.
 * Drawn once at build time from a fixed seed. Decorative (aria-hidden).
 */
export function Skyline({ className, seed = 7 }: { className?: string; seed?: number }) {
  const far = buildings(seed * 31, 18, 40, 12, 26);
  const near = buildings(seed, 10, 34, 14, 30);
  const rand = seeded(seed * 97);

  let farPath = "";
  for (const b of far) farPath += rect(b.x, H - 6 - b.h - 10, b.w, b.h + 10);

  let nearPath = "";
  let antennaPath = "";
  let gold = "";
  let blue = "";
  const blinking: { x: number; y: number; tone: "gold" | "blue"; delay: number }[] = [];
  for (const b of near) {
    const top = H - 6 - b.h;
    nearPath += rect(b.x, top, b.w, b.h);
    if (b.w > 18 && rand() > 0.55) antennaPath += rect(b.x + Math.floor(b.w / 2), top - 4, 1, 4);
    // windows: 2 × 2 on a 5-unit grid, some lit
    for (let wy = top + 3; wy < H - 9; wy += 5) {
      for (let wx = b.x + 3; wx < b.x + b.w - 3; wx += 5) {
        const r = rand();
        if (r < 0.62) continue;
        if (blinking.length < 10 && r > 0.975) {
          blinking.push({ x: wx, y: wy, tone: rand() > 0.5 ? "gold" : "blue", delay: Math.floor(rand() * 9) });
          continue;
        }
        if (r > 0.86) blue += rect(wx, wy, 2, 2);
        else gold += rect(wx, wy, 2, 2);
      }
    }
  }

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMax slice"
      shapeRendering="crispEdges"
      className={cn(styles.skyline, className)}
    >
      <g className={styles.skylineFar}>
        <path d={farPath} fill="#131a37" />
      </g>
      <g>
        <path d={nearPath + antennaPath} fill="#1a2242" />
        <path d={gold} fill="#786834" />
        <path d={blue} fill="#465a82" />
        {blinking.map((win, i) => (
          <rect
            key={i}
            x={win.x}
            y={win.y}
            width={2}
            height={2}
            fill={win.tone === "gold" ? "#ffec27" : "#29adff"}
            className={cn(styles.window, styles.loop)}
            style={{ animationDelay: `${win.delay * 0.7}s` }}
          />
        ))}
      </g>
      <path d={rect(0, H - 6, W, 6)} fill="#101428" />
    </svg>
  );
}
