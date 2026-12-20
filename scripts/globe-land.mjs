#!/usr/bin/env node
/**
 * Makes src/content/globe-land.json: the map behind the dotted globe in the
 * home hero (tyea/HeroGlobe.tsx draws it with motion/dom/globe.ts).
 *
 * The globe is POINTS dots spread evenly over a sphere (a "Fibonacci
 * sphere": dot i sits at height 1 - (2i + 1) / POINTS, from the north pole
 * down, and turns by the golden angle from the dot before it). This script
 * checks which of those dots fall on land and stores the answer as one bit
 * per dot, in base64. The browser rebuilds the dots from the same two rules,
 * so it never loads a map: the whole file is about 2 KB.
 *
 *   node scripts/globe-land.mjs          make the file again
 *   node scripts/globe-land.mjs --fine   make src/content/globe-land-fine.json:
 *                                        90,000 dots on Natural Earth 1:50m land,
 *                                        for the close-up view of a place in the
 *                                        videos (motion/dom/journey.ts), loaded
 *                                        only when someone opens a place
 *
 * Run it only to change the globe's density (POINTS below; 12,000 dots give
 * about 3,500 on land). The site reads the count from the file.
 *
 * Source: Natural Earth 1:110m land (public domain), as TopoJSON from the
 * world-atlas package, read with topojson-client. d3-geo decides land or sea
 * on the sphere itself, so shapes that cross the 180° line (Russia, Fiji,
 * Antarctica) come out right. These three are devDependencies used only by
 * this script; none of them is part of the site's code.
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { geoBounds, geoContains } from "d3-geo";
import { feature } from "topojson-client";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FINE = process.argv.includes("--fine");
const OUT = path.join(root, FINE ? "src/content/globe-land-fine.json" : "src/content/globe-land.json");
/** Dots on the whole sphere, land and sea. */
const POINTS = FINE ? 90000 : 12000;
/** The golden angle, in radians: how far each dot turns from the one before. */
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const DEG = 180 / Math.PI;

const require = createRequire(import.meta.url);
const atlas = require("world-atlas/package.json");
const topology = require(FINE ? "world-atlas/land-50m.json" : "world-atlas/land-110m.json");
const land = feature(topology, topology.objects.land);

// One shape at a time, each with its bounding box, so most dots skip most shapes.
const shapes = land.features
  .flatMap(({ geometry }) =>
    geometry.type === "MultiPolygon"
      ? geometry.coordinates.map((coordinates) => ({ type: "Polygon", coordinates }))
      : [geometry],
  )
  .map((polygon) => {
    const [[west, south], [east, north]] = geoBounds(polygon);
    return { polygon, west, south, east, north };
  });

/** Longitude in (-180, 180] and latitude of dot i, in degrees (the browser uses the same rules, in radians). */
function dot(i) {
  const lat = Math.asin(1 - (2 * i + 1) / POINTS) * DEG;
  let lon = ((i * GOLDEN) % (2 * Math.PI)) * DEG;
  if (lon > 180) lon -= 360;
  return [lon, lat];
}

function onLand([lon, lat]) {
  return shapes.some(
    ({ polygon, west, south, east, north }) =>
      lat >= south &&
      lat <= north &&
      // a box that crosses the 180° line has west > east
      (west <= east ? lon >= west && lon <= east : lon >= west || lon <= east) &&
      geoContains(polygon, [lon, lat]),
  );
}

const bits = new Uint8Array(Math.ceil(POINTS / 8));
let count = 0;
for (let i = 0; i < POINTS; i++) {
  if (onLand(dot(i))) {
    bits[i >> 3] |= 1 << (i & 7);
    count++;
  }
}

const data = {
  $comment:
    `Made by scripts/globe-land.mjs${FINE ? " --fine" : ""}; don't edit by hand. Which of the globe's dots are land: one bit per dot (dot i is bit i % 8 of byte i / 8), base64. Natural Earth 1:${FINE ? "50m" : "110m"} land (public domain), via world-atlas.`,
  source: `Natural Earth 1:${FINE ? "50m" : "110m"} land, world-atlas ${atlas.version}`,
  points: POINTS,
  land: Buffer.from(bits).toString("base64"),
};

fs.writeFileSync(OUT, `${JSON.stringify(data, null, 2)}\n`);
const size = fs.statSync(OUT).size;
console.log(
  `[globe] ${path.relative(root, OUT)}: ${count} of ${POINTS} dots on land (${((count / POINTS) * 100).toFixed(1)}%), ${size} bytes`,
);
