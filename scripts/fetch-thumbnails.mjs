#!/usr/bin/env node
/**
 * Downloads and optimises the YouTube thumbnails for every episode and Short
 * listed in src/content/yield-episodes.json, so pages load fast local images.
 *
 *   npm run thumbnails            fetch anything that is missing
 *   npm run thumbnails -- --force re-download everything (e.g. after a new thumbnail)
 *
 * It also runs automatically before `npm run build` (the "prebuild" script).
 *
 * Writes, for each episode N and Short id:
 *   public/sites/yield/episodes/epN/thumb.jpg        1280x720 JPEG (link previews, search)
 *   public/sites/yield/episodes/epN/thumb-1280.webp  page image
 *   public/sites/yield/episodes/epN/thumb-960.webp   phones and tablets (about 680-960 px wide slots)
 *   public/sites/yield/episodes/epN/thumb-640.webp   small screens
 *   public/sites/yield/shorts/<id>.webp              405x720 Short cover
 *
 * A missing .webp size is made from the episode's local thumb.jpg, without a
 * download. It never fails the build. If YouTube can't be reached, it prints a
 * warning and the site falls back to images hosted by YouTube.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const force = process.argv.includes("--force");
const log = (msg) => console.log(`[thumbnails] ${msg}`);

async function exists(file) {
  try {
    await fs.access(file);
    return true;
  } catch {
    return false;
  }
}

/** First URL that answers 200 with a real image (YouTube serves tiny placeholders for missing sizes). */
async function download(urls) {
  for (const url of urls) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
      if (!res.ok) continue;
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length > 3000) return buf;
    } catch {
      // network error or timeout: try the next size
    }
  }
  return null;
}

async function main() {
  let data;
  try {
    data = JSON.parse(await fs.readFile(path.join(root, "src/content/yield-episodes.json"), "utf8"));
  } catch (err) {
    log(`could not read src/content/yield-episodes.json (${err.message}); skipping`);
    return;
  }

  let sharp = null;
  try {
    sharp = (await import("sharp")).default;
  } catch {
    log("the image tool (sharp) is not installed; saving JPEG thumbnails only");
  }

  let fetched = 0;
  let present = 0;
  let failed = 0;

  for (const ep of data.episodes ?? []) {
    if (!ep.youtubeId || !Number.isInteger(ep.number)) continue;
    const dir = path.join(root, "public/sites/yield/episodes", `ep${ep.number}`);
    const jpg = path.join(dir, "thumb.jpg");
    // The page sizes, made from the 1280x720 picture. "cover" crops 4:3 fallbacks (with black bars) back to 16:9.
    const sizes = [
      { file: path.join(dir, "thumb-1280.webp"), width: 1280, quality: 78 },
      { file: path.join(dir, "thumb-960.webp"), width: 960, quality: 77 },
      { file: path.join(dir, "thumb-640.webp"), width: 640, quality: 76 },
    ];
    const writeSizes = async (input, only) => {
      for (const { file, width, quality } of only) {
        await sharp(input).resize(width, Math.round((width * 9) / 16), { fit: "cover" }).webp({ quality }).toFile(file);
      }
    };
    const missing = sharp ? (await Promise.all(sizes.map(async (s) => ((await exists(s.file)) ? null : s)))).filter(Boolean) : [];
    const haveJpg = await exists(jpg);
    if (!force && haveJpg && missing.length === 0) {
      present += 1;
    } else if (!force && haveJpg) {
      // Only a page size is missing (e.g. thumb-960.webp after an update): make it from the local JPEG.
      await writeSizes(jpg, missing);
      fetched += 1;
      log(`EP ${ep.number}: made ${missing.map((s) => path.basename(s.file)).join(", ")} from thumb.jpg`);
    } else {
      const buf = await download(
        ["maxresdefault.jpg", "sddefault.jpg", "hqdefault.jpg"].map((n) => `https://i.ytimg.com/vi/${ep.youtubeId}/${n}`),
      );
      if (!buf) {
        failed += 1;
        log(`EP ${ep.number}: could not download the thumbnail for ${ep.youtubeId}; the site will use YouTube's copy`);
      } else {
        await fs.mkdir(dir, { recursive: true });
        if (sharp) {
          await sharp(buf).resize(1280, 720, { fit: "cover" }).jpeg({ quality: 82, mozjpeg: true }).toFile(jpg);
          await writeSizes(buf, sizes);
        } else {
          await fs.writeFile(jpg, buf);
        }
        fetched += 1;
        log(`EP ${ep.number}: saved thumbnails`);
      }
    }

    if (!sharp) continue;
    for (const short of ep.shorts ?? []) {
      if (!short.youtubeId) continue;
      const out = path.join(root, "public/sites/yield/shorts", `${short.youtubeId}.webp`);
      if (!force && (await exists(out))) {
        present += 1;
        continue;
      }
      const buf = await download(
        ["oar2.jpg", "oardefault.jpg"].map((n) => `https://i.ytimg.com/vi/${short.youtubeId}/${n}`),
      );
      if (!buf) {
        failed += 1;
        log(`Short ${short.youtubeId}: could not download its cover; the site will use YouTube's copy`);
        continue;
      }
      await fs.mkdir(path.dirname(out), { recursive: true });
      await sharp(buf).resize(405, 720, { fit: "cover" }).webp({ quality: 78 }).toFile(out);
      fetched += 1;
      log(`Short ${short.youtubeId}: saved cover`);
    }
  }

  log(`done: ${fetched} saved, ${present} already present${failed ? `, ${failed} could not be downloaded` : ""}`);
}

main().catch((err) => {
  log(`skipped after an unexpected error: ${err.message}`);
});
