# TYEA (Taiwan Youth Economics Academy): website

**Since 30 December 2026 the live site is the plain HTML site in `site/`.** Vercel serves that folder as it is (`vercel.json`), with no install or build step. Every push to `main` goes live.

- **Text, episodes, videos, the news show:** edit `site-src/build.py` (English and 繁中 sit side by side), then run `python3 site-src/build.py` (needs Python 3.12+ and Pillow) and commit `site/` with it. Never edit the `.html` files by hand: the next build overwrites them.
- **Looks and behaviour:** `site/site.css`, `site/motion.css`, `site/site.js`. The build copies the two CSS files and the small covers into every page, so run it after changing them. Pictures are in `site/img/`, videos in `site/v/`, the YIELD opening film in `site/v/opening-1080.mp4` (`-720` for phones). Its nine scroll parts end at the seconds in `data-stops` in `build.py`.
- **A new YIELD episode:** add an entry to `E` in `site-src/build.py` (copy episode 3's), and the news banner, lists and loops that name episodes `3,2,1`. Add `site/img/epN.webp` (1280×720), `epN-s.webp` (720×405) and `site/img/share/epN.jpg` (1280×720), plus each Short's cover in `site/img/shorts/`.
- **A pin on the home globe:** add an entry to `PLACES` in `site-src/build.py`. Only pin places really said in a published video, with the second they come up.
- **Visitor numbers:** Vercel Web Analytics (no cookies), added to every page by `STATS` in `site-src/build.py`. See them in the Vercel project under Analytics. Google Search Console is verified by the `google-site-verification` tag in `build.py`: don't remove it.
- **The site's address** is `BASE` in `site-src/build.py`. Change it when the site gets its own domain.
- **To bring the previous site back:** delete `vercel.json` and push. The previous Next.js site (`src/`, `public/`, `package.json`) is still here and builds as before. Everything below this line describes that previous site.

---

# TYEA (Taiwan Youth Economics Academy): website

The website for **TYEA (Taiwan Youth Economics Academy)**, a student-led initiative teaching the personal finance and economics school never covers. TYEA runs two free series, shown as equals: **YIELD**, in-depth recorded interviews with finance and business professionals, with English and Traditional Chinese subtitles; and **8.bit.money**, pixel-art "What if…?" explainers in English, one a day.

- English at `/`, 繁體中文 at `/zh/`. Pages: Home (TYEA), YIELD (`/yield/`), YIELD's episode list and one page per episode (`/yield/episodes/…`), 8.bit.money (`/8bitmoney/`), About, For Guests (`/yield/guests/`), For Schools & Teachers, Contact.
- It's a **static site**: no database, no login, no server. It builds to plain HTML/CSS/JS in `out/` and can be hosted free on Vercel, Cloudflare Pages, Netlify or GitHub Pages.
- Built with Next.js 16 (static export), React 19, TypeScript and Tailwind CSS 4. There is no CMS: the content lives in a few text files in `src/content/`.

**Day-to-day you only touch `src/content/`.** Adding a YIELD episode or featuring an 8.bit.money video is one entry in one file.

---

## Add a new episode (about 5 minutes, with the texts ready)

1. Open **`src/content/yield-episodes.json`**.
2. Copy the template below and paste it after the last entry in the `"episodes"` list. Put a comma after that entry's closing `}`, before the new `{`.
3. Replace every `…`, `YYYY-MM-DD` and `m:ss`. The first table below says what goes where; most of it comes from the YouTube upload and its description.
4. Save. Run `npm run dev` and open http://localhost:3000/yield/episodes/ to check the episode in English, and http://localhost:3000/zh/yield/episodes/ for 繁中. Then commit and push. The host rebuilds the site on its own.

```json
{
  "number": 3,
  "slug": "ep3-…",
  "youtubeId": "…",
  "publishedAt": "YYYY-MM-DD",
  "duration": "m:ss",
  "title": { "zh": "…", "en": "…" },
  "guest": {
    "name": { "en": "…", "zh": "…" },
    "role": { "en": "…", "zh": "…" },
    "org": { "en": "…", "zh": "…" }
  },
  "topics": ["…"],
  "cardLine": { "en": "…", "zh": "…" },
  "summary": { "en": "…", "zh": "…" },
  "seoDescription": { "en": "…", "zh": "…" },
  "takeaways": [
    { "t": "m:ss", "en": "…", "zh": "…" },
    { "t": "m:ss", "en": "…", "zh": "…" },
    { "t": "m:ss", "en": "…", "zh": "…" }
  ],
  "chapters": [],
  "shorts": []
}
```

That is a complete entry: the episode gets its card, its page and its search-engine data. **Fill in the rest later**, when you have it (second table): the `chapters` and `shorts` lists, and the optional `quotes`, `guest.approved`, `guest.orgShort`, `sources`, `recordedAt`, `publishedTime`, `language`, `disclaimerNote` and `disclaimer`. Do `chapters` first: until the new episode has them, the Guests page keeps showing the previous episode's chapters and the Schools page shows the new episode without a chapter list.

The thumbnail and the Shorts covers are downloaded automatically when the site builds (`npm run thumbnails` does it by hand), and new Chinese characters are added to the site's font file the same way. There is no image or font to prepare.

**In the template:**

| Field | What to put | Example |
|---|---|---|
| `number` | Episode number | `3` |
| `slug` | The page address: lowercase words joined with `-` | `"ep3-firstname-lastname-topic"` → `/yield/episodes/ep3-…/` |
| `youtubeId` | The 11 characters after `youtu.be/` or `watch?v=` | `"foA_4WcotL8"` |
| `publishedAt` | YouTube publish date, `YYYY-MM-DD`. Use `null` to hide the episode until it is public. | `"2026-10-26"` |
| `duration` | Video length as YouTube shows it | `"18:15"` |
| `title.zh` | The 繁中 YouTube title exactly as published. It is the title on the 繁中 pages, and a small line under the English title on the English episode page. | `"念對科系就穩了？…《YIELD》EP 2"` |
| `title.en` | The title in English: the headline on the English pages, and a small line under the 繁中 title on the 繁中 pages | |
| `guest.name` / `.role` / `.org` | `en` and `zh` for each. **Only titles the guest has approved.** No company-size or "largest" claims. | `"President & General Manager"` / `"總裁兼總經理"` |
| `topics` | 1–3 of: `investing`, `real-estate`, `careers`, `budgeting`, `entrepreneurship`, `behavioural`, `macro`, `fintech`, `consumer`, `sports-ent` | `["careers", "investing"]` |
| `cardLine` | One short line for cards (`en` + `zh`) | |
| `summary` | 2–3 sentences (`en` + `zh`) for the episode page | |
| `seoDescription` | For Google and link previews: 120–160 characters in English, about 50–80 in 繁中 | |
| `takeaways` | **3 to 5** items, each `{ "t": "6:37", "en": "…", "zh": "…" }`. `t` is where it comes up in the video. | `{ "t": "6:37", … }` |

**Add later (optional):**

| Field | What to put | Example |
|---|---|---|
| `chapters` | The chapters from the YouTube description, in order: `{ "t": "0:00", "zh": "…", "en": "…" }` | `{ "t": "0:00", "zh": "本集精華", "en": "Highlights" }` |
| `"feature": false` in a chapter | Hides that chapter from the question lists on the Guests and Schools pages. It still shows on the episode page. | `{ "t": "6:37", …, "feature": false }` |
| `shorts` | Each Short: `{ "youtubeId": "…", "title": { "zh": "…", "en": "…" } }`. Use `"youtubeId": null` for a Short that is not on YouTube yet: it stays hidden until you add the ID. Add `"featured": true` to one Short of the newest episode to show it in the home page's "At a glance" panel; without it the panel shows that episode's first Short on YouTube. | `"featured": true` |
| `quotes` | Exact lines from the subtitles: `{ "t": "8:49", "en": "…", "zh": "…" }`. They only show once `guest.approved` is `true`. | `{ "t": "8:49", "en": "Your degree and your major are just a ticket in.", … }` |
| `guest.approved` | `true` once the guest has OKed being quoted on the site. While it is `false` or missing, the site doesn't show the episode's quotes. | `false` |
| `guest.orgShort` | A short English company name. The English page title uses it instead of the full `org`, so the title stays under about 60 characters. | `{ "en": "Corning" }` |
| `sources` | Cites any statistic shown on the page: `{ "label": { "en": "…", "zh": "…" }, "url": "https://…" or null }` | |
| `recordedAt` | Recording date, `YYYY-MM-DD` | `"2026-10-24"` |
| `publishedTime` | The time of day it went public on YouTube, in Taiwan time: `"HH:MM"` or `"HH:MM:SS"`. It only goes into the search-engine data. To find it, open `https://www.youtube.com/feeds/videos.xml?channel_id=` followed by the channel ID (shown at youtube.com/account_advanced), find the video's `<published>` time and add 8 hours (the feed uses UTC). Leave it out if you don't know it. | `"18:00:11"` |
| `language` | The language spoken in the video: `"zh"` (Mandarin) or `"en"` (English). Leave it out for `"zh"`. It goes into the search-engine data. | `"en"` |
| `disclaimerNote` | An extra line under the standard disclaimer on this episode's page, such as the guest's own-views note from the YouTube description (`en` + `zh`) | |
| `disclaimer` | The episode's own disclaimer, word for word as published in its YouTube description (`en` + `zh`). It replaces the standard line on the episode's page; the footer keeps the standard line. Use it or `disclaimerNote`, not both. EP 1 has one (EPISODE-FACTCHECK.md) | |

**Times.** Write `t` and `duration` the way YouTube shows them: `"6:37"`, `"17:13"` or `"1:02:05"`. For `t`, plain seconds (`397`) work too.

**If something is wrong**, `npm run dev` and `npm run build` stop and list every problem, each with the episode and the field, for example `episode 3 (ep3-…): takeaway 2: "t" 19:40 is not inside the video (18:15 long)`. They catch: a `…`, `YYYY-MM-DD` or `m:ss` still in the entry; missing `en` or `zh` text; a misspelled field name; a YouTube ID that isn't 11 characters or is used twice; a date that doesn't exist; a time past the end of the video; chapters out of order; fewer than 3 or more than 5 takeaways; an unknown topic or more than 3. Fix them and save again. If the message says "invalid JSON" instead, a comma, quote or bracket is missing or extra near the line and column it names.

**The "Coming soon" card** shows the next episode number. It never names the guest. Turn it off with `"comingSoon": { "enabled": false }` at the top of `yield-episodes.json`. Don't name an upcoming guest anywhere until the episode is recorded and approved.

Everything else updates by itself: the home page's YIELD card, the YIELD page, the episode list, previous/next links, the "Latest episode" bar at the top, `sitemap.xml`, the search-engine data for the video and the Chinese font file.

---

## Feature an 8.bit.money video (about 2 minutes)

The 8.bit.money page shows 3 to 6 featured videos from **`src/content/8bitmoney-featured.json`**. Each entry looks like this:

```json
{
  "title": "Why are the apps on your phone free?",
  "url": "https://www.instagram.com/reel/…/",
  "poster": "/sites/yield/8bit/featured/free-apps.webp",
  "video": "/sites/yield/video/free-apps.mp4",
  "preview": "/sites/yield/video/free-apps-preview.mp4"
}
```

| Field | What goes in it |
|---|---|
| `title` | The video's question, in English. It stays in English on the 繁中 pages too. |
| `url` | The video's Instagram link, or `null` to link to the profile instead. |
| `poster` | The video's vertical cover (9:16) in `public/sites/yield/8bit/featured/`, or `null` for a plain navy card. The four there now are the covers from each video's Drive folder, saved as lossless WebP (about 5 KB each, every pixel kept). For a new one, export the cover frame as PNG and convert it with `cwebp -lossless cover.png -o name.webp`, or use a JPG. |
| `video` | The whole video as an `.mp4` in `public/sites/yield/video/`, or `null`. The card's "Play with sound" button plays it on the page with its controls (one video at a time; nothing downloads before; on phones it opens full screen, where the captions can be read), so keep the captions in the picture, as they are now. Keep it under about 3.5 MB: 540×960 with mono sound (the command is below). With `null` the card links to Instagram instead. |
| `preview` | A few silent seconds of the same video as an `.mp4`, or `null`. It plays over the cover while the card is hovered or has keyboard focus, and on phones while it is the card most in view; never with reduced motion or Data Saver on, and the page's Pause button stops it. 6 to 8 seconds, 360×640, under about 350 KB. It needs a `video`. |

To make both files from a video's MP4 with [ffmpeg](https://ffmpeg.org/) (here the preview starts at 5.5 s and lasts 7 s; pick a lively stretch without a cut in the middle):

```bash
ffmpeg -i video.mp4 -vf "scale=540:960:flags=neighbor:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p" \
  -c:v libx264 -preset slow -tune animation -crf 28 -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:a aac -b:a 80k -ac 1 -movflags +faststart public/sites/yield/video/name.mp4
ffmpeg -ss 5.5 -t 7 -i video.mp4 -vf "scale=360:640:flags=neighbor:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p" \
  -an -c:v libx264 -preset slow -tune animation -crf 23 -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -movflags +faststart public/sites/yield/video/name-preview.mp4
```

`flags=neighbor` keeps the pixels square. The colour settings matter: the videos' exports use the older colour standard (BT.601) without saying so, and these convert them, so the PICO-8 colours stay exact in every browser. If a file comes out too big, raise the `-crf` number by 2 and run it again. "Why do airlines sell more tickets than seats?" has no `video` yet: its file was too large to copy from Drive.

Order the list the way you want it shown. The build stops with a message if an entry has no title, the list has more than 6 entries, a link isn't an Instagram link, a file path doesn't start with `/`, or a `preview` has no `video`.

The two series cards (on the home and About pages) play a few seconds of their own on hover, behind each logo: `public/sites/yield/video/card-yield.mp4` (from YIELD's opening titles) and `card-8bit.mp4` (from "Can a pay raise make you poorer?"). To change one, replace the file (16:9, 6 to 8 seconds, no sound, under about 400 KB). The YIELD page's opening titles are a scroll-scrubbed pinned scene (scrolling moves the film; see `docs/research/yield/MOTION.md`, "Film scrub"). Six files make it: the poster `yield-opening.webp` (1920 wide), `yield-opening-1280.mp4` and `yield-opening-640.mp4` (phones; what plays without scrubbing: reduced motion, Data Saver, no JavaScript) and the encodes for scrubbing, `yield-opening-scrub.mp4` (1920 wide, about 6.4 MB) and `yield-opening-scrub-1280.mp4` (phones, about 3.7 MB). The scrub files have a key frame every 6 frames (not every frame: at the same size that looks much sharper, and a seek still decodes at most 6 frames). The scene fills the screen while it is pinned; the film runs at 30 fps and `FPS` in `motion/dom/scrub.ts` says so, so change it there if a new master has another frame rate. If the film changes, re-encode from the new master with `ffmpeg -i master.mp4 -an -vf scale=1920:-2 -c:v libx264 -g 6 -keyint_min 6 -sc_threshold 0 -bf 0 -crf 20 -preset slow -pix_fmt yuv420p -movflags +faststart yield-opening-scrub.mp4` (and `scale=1280:-2 -crf 21` for the phone one), the plain files with `ffmpeg -i master.mp4 -an -vf scale=1280:-2 -c:v libx264 -crf 19 -preset slow -pix_fmt yuv420p -movflags +faststart yield-opening-1280.mp4` (`scale=640:-2` for the 640 one), the poster with `ffmpeg -ss 3.2 -i master.mp4 -frames:v 1 -vf scale=1920:-2 -c:v libwebp -quality 82 yield-opening.webp`, and update its description in `src/content/copy/home-a.ts` (`film.transcript`) too.

---

## Pin a place on the globe (about 5 minutes)

The home page's globe has a pin for each place TYEA's videos talk about. Clicking one flies into the place and opens the moments that mention it beside the globe: a YIELD moment plays from its second, an 8.bit.money one opens its reel on Instagram. The places are in **`src/content/globe-places.ts`**. To add one, copy an entry there and change it:

```ts
{
  id: "tokyo",                                  // short, lowercase, unique
  name: { en: "Tokyo", zh: "東京" },
  lat: 35.68,                                   // degrees north (south is negative)
  lon: 139.69,                                  // degrees east (west is negative)
  moments: [
    {
      episode: { slug: "ep3-…", t: 125 },       // the episode's slug and the second the mention starts (2:05 = 125)
      line: { en: "One neutral line on what is said.", zh: "一句中性的說明。" },
    },
    {
      eightBit: { title: "Why are the apps on your phone free?" }, // the title as in 8bitmoney-featured.json
      line: { en: "…", zh: "…" },
    },
  ],
},
```

Only pin a place that is actually said or shown in a published video, take the second from the subtitle file of the upload that is online, and keep the line to what the video says (the same rules as `docs/research/yield/EPISODE-FACTCHECK.md`). An 8.bit.money video must be in `8bitmoney-featured.json` first. The build stops with a message if a slug or a title isn't found. The comment at the top of the file lists the places left out on purpose, and why.

## Edit other text, links and settings

| What | Where |
|---|---|
| Email address, founder's name, social links, site URL (not needed on Vercel, see Deploy), the 8.bit.money name and link, analytics | `src/content/site.json` |
| Words on each page, in English and 繁中 side by side | `src/content/copy/*.ts`: `common.ts` (menu, footer, disclaimer), `tyea.ts` (TYEA home page and the 8.bit.money page), `home-a.ts` / `home-b.ts` (the YIELD page; `home-b.ts` also holds "Get involved", shown on the home page), `episodes.ts`, `about.ts`, `guests.ts`, `schools.ts`, `contact.ts`, `closing.ts` (the band above the footer) |
| Topic names and blurbs | `src/content/topics.ts` |
| Colours, fonts, spacing | `src/app/globals.css` (tokens at the top) |

Keep to the brand when editing:
- **Colours:** two looks. **TYEA** (home, About, For Schools, Contact, the header and footer) is black and white with one pop of orange, from TYEA's logo: off-white `#F6F4F1` background, near-black `#0A0A0A` text, orange `#FF751F` for **one** accent per screen (never text). **YIELD** (`/yield/`, its episodes and For Guests, and YIELD's card on the home and About pages) keeps cream `#FEFBEA`, espresso `#3B2A20`, terracotta `#E2725B` (one accent, never small text) and sage `#8A9A6E` (quiet details, never next to terracotta). A YIELD page renders `<YieldTheme />`; `src/app/globals.css` explains how the two share one set of colour names.
- **Fonts:** Space Grotesk (headings), Inter (text), Noto Sans TC (Chinese). The one exception: the pixel font (Silkscreen) for 8.bit.money's title and labels, on its own page and its series cards (home and About) only, where the videos' own navy and gold are allowed too.
- **Words:** YIELD is *recorded*. Never "webinar", "live" or "livestream" (直播、線上講座). Handles: `@yield_tyea` for YIELD, `@8.bit.mone_tyea` for 8.bit.money. TYEA is the organisation; YIELD and 8.bit.money are "a series by TYEA". Say plainly that 8.bit.money's narration is an AI voice. No made-up numbers (views, followers, schools, partners). Don't promise a release schedule for YIELD. Use Taiwan wording (影片, 資訊).

---

## Run it on your computer

You need [Node.js 24](https://nodejs.org). (`.nvmrc` says 24, so `nvm use` picks it.)

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:3000. Other commands:

| Command | Does |
|---|---|
| `npm run build` | Builds the finished site into `out/` (first updates the Chinese font file and downloads any missing thumbnails) |
| `npm run preview` | Shows the finished `out/` folder at http://localhost:3000, as the host will serve it. Run `npm run build` first. |
| `npm run check` | Lint, type check and build, which is what CI runs |
| `npm run thumbnails` | Downloads missing YouTube thumbnails and Short covers and makes the smaller sizes (`-- --force` re-downloads all) |
| `npm run fonts` | Updates the Chinese font file after Chinese text changed. `dev` and `build` do this by themselves; run it by hand only if you add Chinese text while `npm run dev` is running (or restart `npm run dev`). |

---

## Deploy (free)

Any static host works: upload or point it at the `out/` folder that `npm run build` creates.

**Which branch.** The site is the `main` branch of this repository. Every push to `main` is what goes live.

**Vercel and who wrote the commits.** On Vercel's free Hobby plan, a private repository deploys only commits whose author is the account owner, and most commits here are authored by Claude. If Vercel shows a deployment as blocked (forum posts quote "commit author does not have contributing access"), the repository for the site must be public, or its commits must be authored by the account owner; a blocked commit stays blocked, so a fix needs a new commit or a new repository, not a Redeploy. This repository is public for that reason. Vercel's docs describe the author check for private repositories only, so a public repository should not be blocked (not tested end to end).

**The site's address.** Links in search results and link previews need the site's full address. On Vercel the build finds it by itself, and `"url"` in `src/content/site.json` is not used there. On any other host, add a `SITE_URL` environment variable with the address (for example `https://example.com`) to the build settings, or put the address into `"url"` in `site.json` (on GitHub Pages, use `SITE_URL`: see below). If a build still uses the placeholder address, it prints a warning.

**Vercel (recommended).** Free on the Hobby plan.
1. Sign in at vercel.com with the GitHub account that owns the repository (Vercel requires users to be at least 16), and click the button to create a new project (Create New → Project, or vercel.com/new).
2. When Vercel asks to install its GitHub app, choose "Only select repositories" and tick this repository. If it is missing later, use "Adjust GitHub App Permissions" under the repository list. Then pick the repository.
3. Name the project (the name becomes `<name>.vercel.app`), leave Framework Preset, Build and Output Settings and Environment Variables as they are, and press Deploy. The first deployment builds `main`, which is the site.
4. Settings → Build and Deployment → Ignored Build Step → "Only build production", so pushes to other branches (Dependabot) do not start builds. Red Vercel checks on those branches can still appear and are harmless; do not make the Vercel check required.

Every push to the production branch then redeploys within a minute or two. The site gets an address like `https://<project>.vercel.app` (see it under Settings → Domains), and the build uses that address by itself as long as "Enable access to System Environment Variables" is ticked under Settings → Environment Variables (new projects have it on by default). `package.json` sets `engines.node` to `24.x`, so Vercel builds the site with Node 24 and ignores the Node setting in its dashboard. After you connect your own domain, redeploy once with "Use existing Build Cache" unchecked so the links use it, then check `canonical` in the page source and `/sitemap.xml`. Leave Deployment Protection on its default (Standard Protection); "All Deployments" would make the live site private. Test the public address in a private window: it must show the site, not a Vercel login.

**Cloudflare Pages.**
1. Create a project from the repo and choose `main` as the production branch.
2. Set the build command to `npm run build` and the output directory to `out`.
3. Add the environment variables `NODE_VERSION` = `24` and `SITE_URL` = the site's address (for example `https://<project>.pages.dev`).

**Netlify.** Set the branch to deploy to the site's branch, the build command to `npm run build`, the publish directory to `out`, and the environment variables `NODE_VERSION` = `24` and `SITE_URL` = the site's address (for example `https://<site>.netlify.app`).

**GitHub Pages.** Vercel stays the easier choice: for a private repository, GitHub Pages needs a paid GitHub plan. A project site lives under a sub-path (`https://<user>.github.io/<repo>/`).
1. On GitHub, open the repository's Settings → Pages and set Source to "GitHub Actions".
2. On the site's branch, add a workflow that runs these steps on every push to that branch: check out the code; set up Node 24; run `npm ci`; build with `BASE_PATH=/<repo> SITE_URL=https://<user>.github.io/<repo> npm run build`; upload the `out/` folder with `actions/upload-pages-artifact` (`path: out`); publish it with `actions/deploy-pages`.

   The workflow also needs `permissions:` with `pages: write` and `id-token: write`, and the publish job needs `environment: github-pages`, or the publish step fails. GitHub's "Static HTML" starter workflow already has these lines (find it under Actions → New workflow). Start from it (it already runs on `main`), add the Node, `npm ci` and build steps before its upload step, and change its `path: '.'` to `path: out`.
3. After the first deploy, add the site to Google Search Console as a **URL-prefix** property for `https://<user>.github.io/<repo>/` (a Domain property can't be verified on github.io) and submit `https://<user>.github.io/<repo>/sitemap.xml`. Search engines don't read a `robots.txt` inside `/<repo>/`, so this is how they find the sitemap.

If `BASE_PATH` and the site address don't match, the build stops and says why. This is also why the address goes in the workflow's `SITE_URL` and not in `site.json`: other builds, like the CI check, run without `BASE_PATH`. With a custom domain, no `BASE_PATH` is needed.

**Custom domain.** Buy one (for example `example.com`), connect it in the host's dashboard and redeploy. On Vercel, add both `example.com` and `www.example.com` (Settings → Domains → Add Existing), keep `example.com` as the main one, and on `www.example.com` choose Edit → Redirect to → `example.com`. Then set `SITE_URL` in Vercel (Settings → Environment Variables) to the address you want people to see, for example `https://example.com`, and redeploy with "Use existing Build Cache" unchecked. Without `SITE_URL` the build uses the shortest custom domain on the project, which should be the same address, but the docs do not say whether a redirect-only domain counts, so setting it is safer; if you make `www` the main address, `SITE_URL` is required. On other hosts, set `SITE_URL` (or `"url"` in `site.json`) to the address. Nothing else changes: every link inside the site is relative. Copy the DNS records exactly as Vercel's Domains page shows them; they differ between projects. The `.vercel.app` address keeps working and is harmless, since canonical links name the domain.

### Analytics (optional, privacy-friendly)
Set `analytics` in `src/content/site.json` to one of:
- `{ "provider": "plausible", "domain": "example.com" }` (the domain as you added it in Plausible, without `https://`)
- `{ "provider": "umami", "domain": "<website id>" }`
- `{ "provider": "cloudflare", "domain": "<beacon token>" }`

To switch analytics off, set the provider to `null` (`{ "provider": null, "domain": null }`, as now) or the whole setting to `"analytics": null`. Then no analytics script loads. A misspelled provider or a missing domain stops the build with a message. Real visit numbers from here are the only numbers the site should ever quote.

---

## Still to fill in (owner decisions)

| Item | Where | Now |
|---|---|---|
| Domain / final site URL | Vercel: set `SITE_URL` once the domain is final (see Deploy → Custom domain). Other hosts: the `SITE_URL` build setting, or `site.json` → `url` | `https://tyea.vercel.app` in `site.json` is a placeholder. On Vercel the real address is used by itself (redeploy once after connecting a domain). See Deploy. |
| Contact email | `site.json` → `contactEmail` | Two states, switched by this one value. **An address (now: the founder's own inbox until TYEA has its own; never a school address):** every call to get in touch is an email link: the buttons say "Email …", the links open the visitor's email app with the subject filled in, and the address is shown. **`null`:** every call to get in touch offers an Instagram message to @yield_tyea instead of email (buttons such as "Message Calix", links that open `ig.me/m/yield_tyea`, the line "@yield_tyea on Instagram" where the address would be), in the Get involved cards, the closing bands, the Guests and Schools cards, the Contact tiles, the menu and the footer. Switching between the two needs no other change. The wording for both states sits side by side in `src/content/copy/*.ts` as `{ email: …, dm: … }`. |
| TYEA logo | `src/components/sites/yield/chrome/Logo.tsx`, `src/app/icon.png`, `apple-icon.png`, `favicon.ico` | The "tyea" wordmark with the three orange bars, traced from the owner's artwork into `src/components/sites/yield/chrome/logoPaths.ts` (the wordmark and the "e" mark). The icons use the "e" mark on off-white; the share image is `public/sites/yield/brand/og-tyea.png`. To change the logo, trace the new artwork the same way and replace the paths. |
| 8.bit.money featured videos | `src/content/8bitmoney-featured.json` | Four videos from the Drive folders (#30, #35, #36 and #38), each with its real cover. Each card opens its reel on Instagram (`url`). To feature another video, add an entry with its reel link in `url`; with `url` null the card opens the Instagram profile. |
| 8.bit.money name and handle | `site.json` → `eightBitMoney` | "8.bit.money" and `@8.bit.mone_tyea`, from the brief: confirm. |
| YIELD's YouTube, TikTok, Instagram and Threads links | `site.json` → `links` | Confirm each one opens the right account. |
| LinkedIn page | `site.json` → `links.linkedin` | `null` (all LinkedIn links hidden) |
| Founder note | `src/content/copy/about.ts` → `founderNote` | Calix's own note (`approved: true`). The 繁中 is a translation of it: read it once. Set `approved` to `false` to show a "Draft" label while you rewrite it. |
| Google Form (optional) | `site.json` → `googleFormUrl` | `null` (email only) |
| Analytics (optional) | `site.json` → `analytics` | off |
| YouTube ID of the EP 1 Short 「被拒絕？最壞也就這樣」 | `yield-episodes.json` → EP 1 `shorts` | `null`: hidden on the site until it is on YouTube |
| Short in the home page's "At a glance" panel | `yield-episodes.json` → newest episode's `shorts`, `"featured": true` on one Short | Set to EP 2's 「How are you? I'm fine, thank you… 然後呢？」 (`RZoYrfjgGXQ`). EP 3 is now the newest episode and its Shorts have no YouTube IDs yet, so the panel keeps showing EP 2's until you add them; then mark one. Don't feature `RKkQXtpYXkU` until its "Still open" item in `docs/research/yield/EPISODE-FACTCHECK.md` is closed. |
| Guest sign-off | `yield-episodes.json` → each episode's `guest.approved` | `true` for EP 1, EP 2 and EP 3, so the quotes show on their episode pages. Guests agree to being quoted when Calix invites them (confirmed by Calix, December 2026), so set it to `true` once a new guest has approved the finished video. The check notes are in `docs/research/yield/EPISODE-FACTCHECK.md`. |

---

## How the code is organised

```
src/
  app/(en)/…            English routes (thin files that render a page component)
  app/(zh)/zh/…         繁中 routes, mirror of the English ones
  app/sitemap.ts        sitemap.xml with hreflang alternates
  app/robots.ts         robots.txt
  components/sites/yield/
    chrome/             header, menu, footer, language switch, logo, analytics
    tyea/               TYEA home page sections (hero, the two series cards, why TYEA, follow)
    eightbit/           8.bit.money: night-sky hero, featured covers, "How it's made" level map, pixel art and font
    motion/             smooth scroll, the custom cursor and pointer effects (tilt, magnetic, label), masked words
    pages/              one component per page, each takes lang="en" | "zh"
    home/ episodes/ inner/ sections/   page sections
    episode/            episode card, Short card, YouTube player, chapter links
    ui/                 buttons, CTA cards, carousel, tabs, reveal-on-scroll
    fonts.ts, fonts/    the three fonts (the Chinese one is generated, see below)
  content/              ← the files you edit (YIELD episodes, 8.bit.money videos, site settings, copy)
  lib/                  data loading and checks, SEO tags, structured data, i18n helpers
public/sites/yield/     YIELD logo, thumbnails, Short covers, 8.bit.money images, share images
scripts/
  fetch-thumbnails.mjs  thumbnails and Short covers (runs before every build)
  subset-noto.mjs       the Chinese font file (runs before every dev and build)
  fonts/                the full Noto Sans TC it is cut from, with its licence
docs/research/          design references and the build spec
```

- Each page gets a unique title, a description, a canonical URL, hreflang `en` / `zh-Hant-TW` links, and Open Graph/Twitter cards (TYEA's pages use `og-tyea.png`, YIELD's pages YIELD's card, episode pages the episode thumbnail).
- Structured data (JSON-LD) covers the `WebSite` (home page), the `Organization` (TYEA and its founder), a `CreativeWorkSeries` for YIELD and one for 8.bit.money, and a `VideoObject` per episode.
- YouTube loads only when someone presses play (a `youtube-nocookie.com` facade). Chapter links jump the player to that moment.
- Fonts are served by the site itself. Space Grotesk and Inter come through `next/font`. Chinese uses one Noto Sans TC file with only the characters the site uses (about 250 KB, every weight), made by `scripts/subset-noto.mjs`. It loads once a page has finished loading, so it never slows the first view; until then Chinese shows in the device's own Chinese font. Later pages of the visit use it straight away.
- Motion follows the reference site: smooth wheel scrolling ([Lenis](https://github.com/darkroomengineering/lenis), MIT), headings that rise word by word out of a mask, pictures that open and settle, parallax and other scroll-linked moves (plain CSS), hover effects (zoom, tilt), a custom cursor for mouse and trackpad that labels videos and frames small buttons, a turnable globe on the home page and looping video on the YIELD page and the series cards. `src/app/motion.css` holds the pieces and `docs/research/yield/MOTION.md` the rules for using them.
- Animations switch off for visitors who ask their device for reduced motion. On the 8.bit.money page the looping pixel animations also have a Pause button (looping motion needs one under WCAG 2.2.2).
- Everything readable works without JavaScript.
- `AGENTS.md` (which `CLAUDE.md` points to) is the guide for AI tools working on this site.

The site was built from the [AI Website Cloner Template](https://github.com/JCodesMore/ai-website-cloner-template) (MIT; its licence is in `LICENSE`).
