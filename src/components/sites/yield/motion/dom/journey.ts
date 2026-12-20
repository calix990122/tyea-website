/**
 * The close-up view of a place in the videos (tyea/GlobeJourney.tsx).
 *
 * A pin on the home globe opens it (globe.ts fires GLOBE_OPEN_EVENT with the
 * globe's turn, centre and radius). This draws the same dotted globe on a
 * canvas that covers the screen, starting exactly where the hero's globe
 * is, then flies in: the globe turns to bring the place to the middle and
 * grows until the place fills the view, diving a little past it while the
 * clouds (CSS, in the dialog) rush by, then settles with its centre at the
 * left of the screen (above the panel on phones) while the panel of videos
 * comes in on the right. Close up, it switches to a finer map
 * (globe-land-fine.json, 90,000 dots on 1:50m land), loaded with this file
 * only when someone opens a place. Moving to another place turns the globe
 * there, pulling back a little on the way.
 *
 * The place being shown is the orange pin (the screen's one accent), with
 * a slow pulse; the other places are ink pins with their names. A click or
 * tap on a pin moves there (onSelect); the panel's buttons do the same for
 * keyboards and screen readers. Under reduced motion it opens on the place
 * at once, without the flight, the clouds or the pulse.
 *
 * Framework-free like the other motion/dom controllers.
 */
import fineData from "@/content/globe-land-fine.json";
import landData from "@/content/globe-land.json";
import { clamp, landDots, wrap } from "./globe";

const DEG = Math.PI / 180;
const INK = "10, 10, 10";
const ORANGE = "255, 117, 31";
const PITCH_MAX = 60 * DEG;
const FLY = 2200;
const HOP = 1500;
const CLOSE = 650;
/** Above this radius (CSS px) the fine map is drawn. */
const FINE_FROM = 900;
const PULSE = 2.4;

export interface JourneyPin {
  id: string;
  lat: number;
  lon: number;
  name: string;
}

export interface JourneyFrom {
  cx: number;
  cy: number;
  r: number;
  lon: number;
  lat: number;
}

export interface Journey {
  /** Turn to another place. */
  flyTo(id: string): void;
  /** Pull back and fade; resolves when done. */
  close(): Promise<void>;
  destroy(): void;
}

interface View {
  cx: number;
  cy: number;
  r: number;
  lon: number;
  lat: number;
}

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const easeInOutQuart = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

let coarse: Float32Array | null = null;
let fine: Float32Array | null = null;

/** Where the globe rests for a place: centre and radius for this screen. */
export function restingView(w: number, h: number): Pick<View, "cx" | "cy" | "r"> {
  if (w >= 1024) {
    // the left part of the screen, beside the panel (which takes about 42%)
    const left = w * 0.58;
    return { cx: left * 0.5, cy: h * 0.52, r: Math.max(h * 1.05, left * 0.95) };
  }
  // phones and tablets: the top of the screen, above the panel
  const top = Math.round(h * 0.42);
  return { cx: w / 2, cy: top * 0.55, r: Math.max(w * 1.15, top * 1.4) };
}

export function startJourney(opts: {
  canvas: HTMLCanvasElement;
  host: HTMLElement;
  pins: JourneyPin[];
  from: JourneyFrom;
  to: string;
  onSelect?: (id: string) => void;
}): Journey {
  const { canvas, host, pins, from } = opts;
  const ctx = canvas.getContext("2d");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  coarse ??= landDots(landData.points, landData.land);
  fine ??= landDots(fineData.points, fineData.land);
  const pinV = pins.map((p) => {
    const lt = p.lat * DEG;
    const ln = p.lon * DEG;
    return { ...p, lt, ln, v: [Math.cos(lt) * Math.sin(ln), Math.sin(lt), Math.cos(lt) * Math.cos(ln)] as const };
  });
  const font = getComputedStyle(host).fontFamily || "sans-serif";

  let w = 0;
  let h = 0;
  let dpr = 1;
  let raf = 0;
  let gone = false;
  let active = opts.to;
  let fade = 1;
  const born = performance.now();
  let view: View = { ...from };
  let anim: { from: View; to: View; start: number; time: number; kind: "fly" | "hop" | "close" } | null = null;
  let closing: (() => void) | null = null;
  /** Pins on screen this frame, for clicks. */
  const hits: { id: string; x: number; y: number }[] = [];

  function size() {
    w = window.innerWidth;
    h = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
  }

  function placeView(id: string): View {
    const p = pinV.find((q) => q.id === id) ?? pinV[0];
    return { ...restingView(w, h), lon: p.ln, lat: clamp(p.lt, -PITCH_MAX, PITCH_MAX) };
  }

  function draw(now: number) {
    if (!ctx) return;
    const { cx, cy, r, lon, lat } = view;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = fade;

    // the sphere: white paper lit from the top left
    const shade = ctx.createRadialGradient(cx - r * 0.4, cy - r * 0.46, r * 0.02, cx - r * 0.1, cy - r * 0.12, r * 1.2);
    shade.addColorStop(0, "#ffffff");
    shade.addColorStop(0.5, "#faf9f7");
    shade.addColorStop(0.84, "#ebe9e4");
    shade.addColorStop(1, "#dedcd6");
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = shade;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = `rgba(${INK}, 0.18)`;
    ctx.stroke();

    const cl = Math.cos(lon);
    const sl = Math.sin(lon);
    const cp = Math.cos(lat);
    const sp = Math.sin(lat);
    const project = (x: number, y: number, z: number) => {
      const xr = x * cl - z * sl;
      const zr = x * sl + z * cl;
      return [cx + r * xr, cy - r * (y * cp - zr * sp), y * sp + zr * cp] as const;
    };

    // a faint grid of latitude and longitude, every 15°, once close in
    if (r > 600) {
      ctx.beginPath();
      for (let m = -180; m < 180; m += 15) {
        const ln = m * DEG;
        let pen = false;
        for (let a = -84; a <= 84; a += 3) {
          const lt = a * DEG;
          const [x, y, z] = project(Math.cos(lt) * Math.sin(ln), Math.sin(lt), Math.cos(lt) * Math.cos(ln));
          if (z <= 0) {
            pen = false;
            continue;
          }
          if (pen) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
          pen = true;
        }
      }
      for (let a = -75; a <= 75; a += 15) {
        const lt = a * DEG;
        let pen = false;
        for (let m = -180; m <= 180; m += 3) {
          const ln = m * DEG;
          const [x, y, z] = project(Math.cos(lt) * Math.sin(ln), Math.sin(lt), Math.cos(lt) * Math.cos(ln));
          if (z <= 0) {
            pen = false;
            continue;
          }
          if (pen) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
          pen = true;
        }
      }
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(${INK}, ${clamp((r - 600) / 1200, 0, 0.07).toFixed(3)})`;
      ctx.stroke();
    }

    // land
    const dots = r >= FINE_FROM ? fine! : coarse!;
    const base = r >= FINE_FROM ? clamp(r * 0.0031, 1.2, 6) : clamp(r * 0.0068, 1.05, 2.4);
    const STEPS = 8;
    const paths: Path2D[] = Array.from({ length: STEPS }, () => new Path2D());
    const counts = new Int32Array(STEPS);
    const n = dots.length / 3;
    const m = base * 2;
    for (let i = 0; i < n; i++) {
      const [x, y, z] = project(dots[i * 3], dots[i * 3 + 1], dots[i * 3 + 2]);
      if (z <= 0.02 || x < -m || y < -m || x > w + m || y > h + m) continue;
      const b = Math.min(STEPS - 1, (z * STEPS) | 0);
      const d = base * (0.55 + 0.45 * ((b + 0.5) / STEPS));
      paths[b].moveTo(x + d, y);
      paths[b].arc(x, y, d, 0, Math.PI * 2);
      counts[b]++;
    }
    for (let b = 0; b < STEPS; b++) {
      if (!counts[b]) continue;
      const z = (b + 0.5) / STEPS;
      ctx.fillStyle = `rgba(${INK}, ${(0.14 + 0.72 * z ** 0.95).toFixed(3)})`;
      ctx.fill(paths[b]);
    }

    // the places: ink pins with names, the one shown in orange with a pulse
    hits.length = 0;
    const labelSize = clamp(r * 0.0085, 11, 13);
    ctx.font = `600 ${labelSize}px ${font}`;
    ctx.textBaseline = "middle";
    const shown: { p: (typeof pinV)[number]; x: number; y: number; on: boolean; a: number; pr: number }[] = [];
    for (const p of pinV) {
      const [x, y, z] = project(p.v[0], p.v[1], p.v[2]);
      if (z < 0.08 || x < -40 || y < -40 || x > w + 40 || y > h + 40) continue;
      const on = p.id === active;
      shown.push({ p, x, y, on, a: clamp((z - 0.08) / 0.2, 0, 1) * fade, pr: on ? 7 : 5 });
    }
    // the shown place last, so its pin is on top
    shown.sort((m, n) => Number(m.on) - Number(n.on));
    for (const { p, x, y, on, a, pr } of shown) {
      ctx.globalAlpha = a;
      if (on && !reduced) {
        const t = (((now - born) / 1000) % PULSE) / PULSE;
        ctx.beginPath();
        ctx.arc(x, y, pr + 3 + easeOutCubic(t) * 26, 0, Math.PI * 2);
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = `rgba(${ORANGE}, ${(0.7 * (1 - t) ** 1.6).toFixed(3)})`;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(x, y, pr + 2.5, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, pr, 0, Math.PI * 2);
      ctx.fillStyle = on ? `rgb(${ORANGE})` : `rgb(${INK})`;
      ctx.fill();
      hits.push({ id: p.id, x, y });
    }

    // the names, on small plates so they read over the dots: the shown
    // place's first, then each other one on the first side (right, left,
    // above, below) where it covers no other name or pin; none if none fits
    const ph = labelSize + 10;
    const taken: { x: number; y: number; w: number; h: number }[] = [];
    const clash = (b: { x: number; y: number; w: number; h: number }, self: string) =>
      taken.some((t) => b.x < t.x + t.w + 4 && b.x + b.w + 4 > t.x && b.y < t.y + t.h + 2 && b.y + b.h + 2 > t.y) ||
      shown.some(
        (o) =>
          o.p.id !== self &&
          o.x + o.pr + 3 > b.x &&
          o.x - o.pr - 3 < b.x + b.w &&
          o.y + o.pr + 3 > b.y &&
          o.y - o.pr - 3 < b.y + b.h,
      );
    const plates: { label: string; on: boolean; a: number; b: { x: number; y: number; w: number; h: number } }[] = [];
    for (const { p, x, y, on, a, pr } of [...shown].reverse()) {
      const label = p.name.toUpperCase();
      const bw = ctx.measureText(label).width + 12;
      const gap = pr + 4;
      const sides = [
        { x: x + gap, y: y - ph / 2 },
        { x: x - gap - bw, y: y - ph / 2 },
        { x: x - bw / 2, y: y - gap - ph },
        { x: x - bw / 2, y: y + gap },
      ];
      const boxes = sides.map((c) => ({ ...c, w: bw, h: ph }));
      const pick = boxes.find((c) => !clash(c, p.id)) ?? (on ? boxes[0] : undefined);
      if (!pick) continue;
      taken.push(pick);
      plates.push({ label, on, a, b: pick });
    }
    // drawn so the shown place's name ends on top
    for (const { label, on, a, b } of plates.reverse()) {
      ctx.globalAlpha = a;
      ctx.fillStyle = on ? `rgb(${INK})` : "rgba(255, 255, 255, 0.92)";
      ctx.beginPath();
      ctx.roundRect(b.x, b.y, b.w, b.h, 3);
      ctx.fill();
      ctx.fillStyle = on ? "#ffffff" : `rgb(${INK})`;
      ctx.fillText(label, b.x + 6, b.y + ph / 2 + 0.5);
    }
    ctx.globalAlpha = 1;
  }

  function tick(now: number) {
    raf = 0;
    if (gone) return;
    if (anim) {
      const t = clamp((now - anim.start) / anim.time, 0, 1);
      const a = anim.from;
      const b = anim.to;
      const turn = easeInOutCubic(t);
      const lon = a.lon + wrap(b.lon - a.lon) * turn;
      const lat = lerp(a.lat, b.lat, turn);
      if (anim.kind === "fly") {
        // grow geometrically (it feels like flying in), diving a little past the place mid-way
        const zoom = easeInOutQuart(t);
        const r = a.r * (b.r / a.r) ** zoom * (1 + 0.45 * Math.sin(Math.PI * clamp(t * 1.15, 0, 1)));
        const move = easeInOutCubic(clamp((t - 0.3) / 0.7, 0, 1));
        view = { cx: lerp(a.cx, b.cx, move), cy: lerp(a.cy, b.cy, move), r, lon, lat };
      } else if (anim.kind === "hop") {
        // pull back a little on the way to the next place
        view = { cx: b.cx, cy: b.cy, r: b.r * (1 - 0.32 * Math.sin(Math.PI * t)), lon, lat };
      } else {
        view = { ...a, r: a.r * (1 - 0.25 * easeInOutCubic(t)) };
        fade = 1 - t;
      }
      if (t >= 1) {
        const done = anim.kind === "close" ? closing : null;
        anim = null;
        if (done) {
          draw(now);
          done();
          return;
        }
      }
    }
    draw(now);
    // keep drawing while it moves, and (motion allowed) for the pulse, about 30 a second
    if (anim) raf = requestAnimationFrame(tick);
    else if (!reduced) {
      window.setTimeout(() => {
        if (!gone && !raf) raf = requestAnimationFrame(tick);
      }, 28);
    }
  }

  function go() {
    if (!raf && !gone) raf = requestAnimationFrame(tick);
  }

  function onResize() {
    size();
    if (anim && anim.kind !== "close") anim.to = { ...anim.to, ...restingView(w, h) };
    else if (!anim) view = { ...view, ...restingView(w, h) };
    go();
  }

  /** The pin under the pointer, if any (within 22px). */
  function pinAt(e: MouseEvent) {
    let best: string | null = null;
    let bestD = 22;
    for (const hit of hits) {
      const d = Math.hypot(hit.x - e.clientX, hit.y - e.clientY);
      if (d < bestD) {
        bestD = d;
        best = hit.id;
      }
    }
    return best;
  }

  function onClick(e: MouseEvent) {
    const best = pinAt(e);
    if (best && best !== active) opts.onSelect?.(best);
  }

  // a pointing hand over another place's pin (globe.css)
  function onMove(e: PointerEvent) {
    const best = pinAt(e);
    if (best && best !== active) canvas.dataset.overPin = "";
    else delete canvas.dataset.overPin;
  }

  size();
  const target = placeView(active);
  if (reduced) view = target;
  else anim = { from: { ...from }, to: target, start: performance.now(), time: FLY, kind: "fly" };
  window.addEventListener("resize", onResize);
  canvas.addEventListener("click", onClick);
  canvas.addEventListener("pointermove", onMove);
  go();

  return {
    flyTo(id: string) {
      if (gone || id === active) return;
      active = id;
      const next = placeView(id);
      if (reduced) {
        view = next;
        anim = null;
      } else anim = { from: { ...view }, to: next, start: performance.now(), time: HOP, kind: "hop" };
      go();
    },
    close() {
      return new Promise<void>((resolve) => {
        if (gone || reduced) {
          resolve();
          return;
        }
        closing = resolve;
        anim = { from: { ...view }, to: { ...view }, start: performance.now(), time: CLOSE, kind: "close" };
        go();
      });
    },
    destroy() {
      gone = true;
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      canvas.removeEventListener("click", onClick);
      canvas.removeEventListener("pointermove", onMove);
      delete canvas.dataset.overPin;
      closing?.();
    },
  };
}
