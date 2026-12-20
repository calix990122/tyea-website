<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# TYEA website: notes for AI coding agents

The website of TYEA (Taiwan Youth Economics Academy), a student-led initiative with two free series shown as equals: YIELD (recorded interviews with English and 繁中 subtitles, at `/yield/`) and 8.bit.money (daily pixel-art explainers in English, at `/8bitmoney/`). A static Next.js 16 export (App Router, React 19, TypeScript strict, Tailwind CSS 4): English at `/`, 繁中 at `/zh/`. `README.md` is the owner's guide; read it first. `docs/research/yield/BUILD-SPEC.md` holds the full design and copy rules.

## Where things live
- `src/content/yield-episodes.json`: one entry per episode. `validate()` in `src/lib/episodes.ts` checks it and stops `dev`/`build` with one line per problem.
- `src/content/8bitmoney-featured.json`: 3 to 6 featured 8.bit.money videos (checked in `src/lib/eightbit.ts`).
- `src/content/site.json`: address, founder, contact email (for now the founder's own inbox, later a TYEA address, never a school one; `null` turns every contact link into an Instagram message to @yield_tyea, see `contactHref` and `channel` in `src/lib/site.ts`), links, the 8.bit.money account, analytics (checked in `src/lib/site.ts`).
- `src/content/globe-places.ts`: the places TYEA's videos mention, pinned on the home globe (moments checked in `src/lib/globe-places.ts`; README "Pin a place on the globe").
- `src/content/copy/*.ts`: all page text, `en` and `zh` side by side. `src/content/topics.ts`: topic names.
- `src/components/sites/yield/`: `pages/` (one component per page, `lang` prop), `chrome/` (header, footer, `RootDocument`), `motion/` (smooth scroll, cursor effects, `RevealWords`), `eightbit/` (the 8.bit.money page), `fonts.ts` + `fonts/` (the generated Chinese font).
- Motion: `src/app/motion.css` (reveal variants via `data-reveal-fx`, scroll-linked `fx-*` classes, hover and cursor effects). Read `docs/research/yield/MOTION.md` before adding any animation: nothing hidden without JS, no fading of above-the-fold heroes, reduced motion shows the end state, loops need a pause.
- `src/lib/`: data loading and checks, SEO tags (`seo.ts`), JSON-LD (`jsonld.ts`), i18n helpers.
- `src/app/(en)/…` and `src/app/(zh)/zh/…`: thin route files that mirror each other.
- `scripts/`: `subset-noto.mjs` (Chinese font file, before every dev and build), `fetch-thumbnails.mjs` (before every build), `globe-land.mjs` (the home globe's land dots, `src/content/globe-land.json` and the finer `globe-land-fine.json` for the close-up view; run by hand with `npm run globe`, only to change its density).
- `docs/research/yield/EPISODE-FACTCHECK.md`: what may and may not be said about each episode.

## Add an episode
1. Paste the template from README.md ("Add a new episode") after the last entry in `src/content/yield-episodes.json` and fill it in. Times can be `"6:37"`.
2. Facts come only from the video, its subtitles and its YouTube description. Guest titles only as the guest approved them; `guest.approved` stays `false` until the guest OKs being quoted.
3. Run `npm run dev` and check `/yield/episodes/<slug>/` and `/zh/yield/episodes/<slug>/`. Cards, lists, sitemap, JSON-LD, thumbnails and the font follow the data: don't hard-code episode facts in components.

## Rules
- **Brand:** TYEA's pages (home, About, For Schools, Contact, the chrome) are black and white with one pop of orange from TYEA's logo: off-white `#F6F4F1`, near-black `#0A0A0A`, orange `#FF751F` (one accent per screen, never text). YIELD's pages (`/yield/…`, For Guests; they render `<YieldTheme />`) and YIELD's card (`data-brand="yield"`) keep cream `#FEFBEA`, espresso `#3B2A20`, terracotta `#E2725B` (one accent per screen, never text), sage `#8A9A6E` (never in the same component as terracotta). Both looks share the token names in `src/app/globals.css` (cream = surface, espresso = ink, terracotta = accent): use the tokens, never hex values, and the right look follows. The TYEA logo is `chrome/Logo.tsx` (paths in `chrome/logoPaths.ts`). Fonts: Space Grotesk, Inter and Noto Sans TC only, except the pixel font (`eightbit/pixelFont.ts`, Silkscreen regular) for 8.bit.money's titles, labels and buttons. The 8.bit.money page (`data-theme="8bit"`, `eightbit/eightbit.module.css`) uses the videos' own PICO-8 colours (navy, night, gold, green, red) instead of the brand palette; keep them to that page and its series cards (home and About).
- **Words:** YIELD is recorded: never "webinar", "live" or "livestream" (直播、線上講座). No hype or "!", and none of "revolutionary", "game-changing", "Did you know", "empower", "leverage", "unlock your potential". No invented numbers or social proof. Handles: `@yield_tyea` (YIELD) and `@8.bit.mone_tyea` (8.bit.money). TYEA is the parent; YIELD and 8.bit.money are "a series by TYEA", never "the YIELD project". Be open that 8.bit.money's narration is an AI voice. No outside programme branding or mentor names. Taiwan wording (影片, 資訊). The full list is in BUILD-SPEC.md §1.
- **Privacy:** never put a school name, grade, age, phone number, personal photo or any school email address on the site or in the repository.
- **Both languages:** every visible text change goes into `en` and `zh`, and the two route trees stay in step.
- **Access:** WCAG AA contrast, tap targets of at least 44 px, reduced motion respected, everything readable works without JavaScript.
- **Code:** never import `@/lib/episodes` or `@/lib/jsonld` from a `"use client"` component (they read files at build time). Pass public paths through `asset()` from `@/lib/assets` so `BASE_PATH` keeps working. `src/components/sites/yield/fonts/noto-tc-subset.*` is generated: run `npm run fonts`, never edit it.

## Checks before you finish
- `npm run check` (lint, type check, build). The build also fails on a bad `yield-episodes.json`, `8bitmoney-featured.json` or `site.json`.
- Look at every page you changed in both languages, at a phone width (390 px) and a desktop width. `npm run preview` serves the built `out/` folder.
