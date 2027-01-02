# YIELD by TYEA: build spec for page builders

> **Update, 14 Dec 2026.** The site is now TYEA's website, governed by the owner's newer TYEA website brief. The TYEA home is at `/`; YIELD's pages moved to `/yield/`, `/yield/episodes/…` and `/yield/guests/`; 8.bit.money has `/8bitmoney/`. The page notes below describe YIELD's pages as first built (the old home page is now `/yield/`). Where this spec and the newer brief disagree, the brief wins.

You are building one slice of a bilingual (EN + 繁中) static site for **YIELD, by TYEA**. The layout, structure and motion follow **novapharm.com.au**, used as a reference only. The brand, words and pictures are YIELD's own. The foundation is already built and compiles. You fill in the parts you own.

Source of truth for facts and rules: the owner's brief. This spec summarises it and adds what was learned from the brand guide and the reference site. If this spec and the brief disagree, the brief wins.

---

## 1. Non-negotiables (a reviewer will fail the work for any of these)

**Owner decisions recorded since the brief**
- 8.bit.money is part of TYEA, and its Instagram handle is @8.bit.money.tyea (https://www.instagram.com/8.bit.money.tyea/). The founder confirmed the name on 10 Dec 2026 and renamed the handle on 2 Jan 2027, which settles the brief's "ask Calix first" item: the related-project link stays on (`site.relatedProjects.eightBitMoney.enabled: true`).

**Words**
- Never write "webinar", "live", "livestream" or "monthly live session". In 繁中 avoid 直播, 線上講座, 網路研討會 and 研討會. YIELD is **recorded**: say "episode", "interview" or "conversation" (集, 訪談, 對談, 節目, 上線).
- Never write @yield.finance, "Yield Finance", or "Yield"/"yield" in running text. The brand is always **YIELD** in caps; the organisation is **Taiwan Youth Economics Academy (TYEA)**. Handle: **@yield_tyea**.
- No outside programme branding or mentor names anywhere.
- Banned words and tics: "revolutionary", "game-changing", "empower", "leverage", "unlock your potential", opening with "Did you know" or 你知道嗎, and exclamation marks (! or ！) in our own copy. The original 繁中 YouTube episode titles are quoted as published, so the "！" inside them stays.
- Don't promise a cadence for YIELD ("monthly", "weekly", "daily", 每月, 每週). "New episodes regularly" is the most you can say. It's fine to say nothing. 8.bit.money is different: the brief says it posts one new video a day, so "daily", "every day" and 每天 are right for it.
- Don't call it a podcast. Don't promise a "resource hub", downloads or worksheets.
- Taiwan wording only: 影片 (not 视频/視頻), 資訊 (not 信息), 網站, 連結, 品質, 使用者, 預設, 訊息. Traditional characters only. Put a half-width space between Latin/numerals and Han characters ("YIELD 訪談", "EP 2", "16 歲"). Use full-width Chinese punctuation (，。？：「」《》). Address students as 你 and guests as 您.

**Facts**
- **No invented numbers.** No views, subscribers, followers, students reached, schools, partners, testimonials, press logos, awards or ratings. Counts derived from the data files are fine, for example the number of episodes (`getEpisodes().length`) or the number of shorts (`getAllShorts().length`).
- Guests: show only the name, role and organisation from `yield-episodes.json`. No company-size, "largest", AUM, US$1.2B or NT$170億 claims. EP2's short remark on faith is never mentioned.
- **EP 3:** never name or describe the next guest. Use only `ComingSoonCard` / "Coming soon: Episode 3".
- **Schools:** no partnerships exist yet. Say YIELD is "starting with schools in Taipei" or is "building partnerships". The pre/post survey is **planned** (future tense).
- The 80% international / 20% Taiwan-based speaker mix is a **goal** and must be worded as one. Both public guests so far are Taiwan-based professionals speaking Mandarin.
- **Privacy:** Calix Lu (呂乘曦) is the founder and host. Never show his school, grade, age, phone, home location or a personal photo. Never use his school email. The only contact address is `site.contactEmail`.
- No politics, no China–Taiwan framing. "Corning Display Technologies China" is only an organisation name.

**Brand**
- Colours (YIELD; TYEA's own pages are black, white and orange, see the comment at the top of `src/app/globals.css` and AGENTS.md): cream `#FEFBEA` background, espresso `#3B2A20` text, terracotta `#E2725B` accent, sage `#8A9A6E` quiet. The tokens are in `src/app/globals.css`: `bg-cream`, `bg-paper` (#FFFDF5), `bg-sand` (#F3EEDB), `text-espresso`, `bg-espresso`, `bg-terracotta`, `bg-sage`, `text-muted-ink` (#6E6054), `text-muted-cream` (#C7C0B1), `border-line`, `border-line-strong`, `border-line-dark`. **Don't add other colours.** No blues, no pure white, no black.
- **Terracotta is ONE accent per screen** and never text. On cream it is 2.97:1, so it fails AA even when large. Use it as a fill, shape, bar or dot, or as a CTA background (`CardCta variant="accent"` already handles the label sizes). Espresso text on terracotta is only allowed at ≥19px bold or ≥24px regular (4.42:1).
- **Sage** is for quiet fills, chips, dividers and charts. Never use it for text (2.9:1). Espresso text on a sage fill is OK (4.5:1). Never put sage in the same component or section as terracotta.
- **8.bit.money is the one exception.** Its page (`/8bitmoney/`, `data-theme="8bit"`, `eightbit/eightbit.module.css`) and its series cards (home and About) use the videos' own PICO-8 colours (navy, night, gold, green, red) and the pixel font (Silkscreen, `eightbit/pixelFont.ts`) for titles, labels and buttons. Keep them there.
- Fonts: Space Grotesk Bold for display (`font-display`, `.y-h1`, `.y-h2`, `.y-h3`, `.y-display`, `.y-num`, `.y-label`), Inter for body (default `font-sans`), Noto Sans TC as the CJK fallback (already in both stacks, as `--font-noto-tc`). Noto Sans TC is one generated file with only the characters used in `src/` (`scripts/subset-noto.mjs`, run before every dev and build) and is held back until the page's load event by `NotoTcActivation` (`src/components/sites/yield/fonts/`), so it never delays the first paint. **No other fonts.** The reference uses a mono face for labels; we use `.y-label` (Space Grotesk 600, uppercase, tracked) instead.
- Logo: only `src/components/sites/yield/chrome/Logo.tsx` or the raster files `/sites/yield/brand/logo-mark-{96,160,320,640}.{png,webp}`. The cream background is baked into the files, so use them **only on cream**. Never redraw, recolour, rotate, trace or animate parts of the mark.
- Images: only episode thumbnails (`episodeThumbnail(ep)`), Short covers (`shortThumbnail(id)`), the logo files, `/sites/yield/brand/og-default.png` and the 8.bit.money avatar `/sites/yield/8bit/8bit-money-profile.webp` (1080×1080 pixel art on a 36×36 grid: display it at a whole multiple of 36 px, such as 72, 108 or 144 px, with `[image-rendering:pixelated]`; in a fluid box, round its size to those steps as the series cards do in `tyea/tyea.module.css`). No stock photos, no generated images, no NovaPharm assets. Always pass public paths through `asset()` from `@/lib/assets`.
- Voice: **Credible, Curious, Unpretentious.** Write like a smart senior explaining something to a sophomore. Frame topics as questions. Be concrete (real numbers from episodes, real mechanisms). Short sentences.

**Technical**
- Next.js 16 App Router, static export (`output: "export"`), React 19, TypeScript strict (no `any`), Tailwind v4. Server components by default; add `"use client"` only for interactive leaves. No new npm dependencies.
- **Never import `@/lib/episodes` or `@/lib/jsonld` from a `"use client"` file.** They read the file system with `node:fs` and will break the build. Compute data in the server component and pass plain serialisable props (strings, numbers, arrays) to the client leaf. `@/lib/i18n`, `@/lib/site`, `@/lib/assets`, `@/lib/utils` and `src/content/copy/*` are safe on the client.
- Don't use `Date.now()`, `new Date()` or `Math.random()` while rendering. The pages are static, so this causes hydration mismatches.
- Use plain `<img>` with `width`/`height`, `loading="lazy"`, `decoding="async"` and `alt` (empty `alt=""` when decorative or duplicated by text). Add `{/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-optimised file */}` on the line above, as `EpisodeCard.tsx` does. No `next/image`.
- Mobile-first. No horizontal scroll at 360 px. Tap targets ≥ 44 px (`min-h-11`, `size-11`). One `<h1>` per page. Sections are `<section aria-labelledby=…>` with an `<h2>`. Visible focus (the global `:focus-visible` outline is on; don't remove it).
- Motion must respect `prefers-reduced-motion`: CSS already zeroes transitions and the `[data-reveal]` hide. Pinned scenes must render a sensible static layout when `reduced` is true (see `useScrollProgress`).
- Every page works **without JavaScript**: content is server-rendered, carousels are plain swipe lists, tabs render stacked, and the YouTube facade is a link.

---

## 2. What already exists (read these files; don't edit them unless you own them)

| File | What it gives you |
|---|---|
| `src/lib/i18n.ts` | `Lang` ("en" \| "zh"), `Localized<T>`, `HTML_LANG` ({en:"en", zh:"zh-Hant-TW"}), `localePath(lang, path)`, `ROUTES` (home, episodes, episode(slug), about, guests, schools, contact), `otherLang`. |
| `src/lib/site.ts` | `site` (from `src/content/site.json`: name, org, host, handle, contactEmail, links.{youtube,youtubeShorts,instagram,tiktok,threads,linkedin}, relatedProjects.eightBitMoney, analytics), `absoluteUrl`, `contactHref(subject?)` (a mailto: link with the subject; while `contactEmail` is null, an Instagram message link to the handle, `dmHref()`) and `channel()` (picks a line's `{ email, dm }` wording the same way). `linkedin` is null: hide anything LinkedIn-specific when it is null. `site.url` is the `SITE_URL` build setting if set, else Vercel's production domain (`VERCEL_PROJECT_PRODUCTION_URL`; both read in `next.config.ts` and passed on as `NEXT_PUBLIC_SITE_URL`), else `url` in site.json. The build stops when the address's path and `BASE_PATH` disagree (GitHub Pages project sites), when the email or the main links are malformed, or when `analytics` names an unknown provider or lacks its domain; a production build that still uses the placeholder address prints a warning. |
| `src/lib/episodes.ts` | `Episode` type, `getEpisodes()` (newest first), `getLatestEpisode()`, `getEpisodeBySlug()`, `getAdjacentEpisodes()`, `getComingSoonNumber()`, `getAllShorts()`, `episodeLabel(ep)` → "EP 1", `episodeHeadline(ep)` → the 繁中 title without the " ft. … 《YIELD》EP n" tail (show titles with `<EpisodeHeadline>`: English title on English pages, this one on 繁中 pages; `ep.title.zh` in full only for metadata), `formatRuntime`, `formatDate`, `formatTimestamp`, `youtubeWatchUrl(id, t?)`, `youtubeShortUrl`, `youtubeEmbedUrl(id, start)`, `episodeThumbnail(ep)`, `episodeShareImage(ep)`, `shortThumbnail(id)`, `durationSeconds`. `validate()` checks `yield-episodes.json` when the module loads and stops dev/build with one line per problem (episode and field); after it every time is in seconds and `quotes`, `chapters`, `shorts` and `sources` are always arrays (`[]` when left out), and `language` is `"zh"` or `"en"`. |
| `src/content/yield-episodes.json` | The data: EP1 and EP2 with guest, topics, chapters (bilingual, with `t` in seconds; new entries may write `t` as "6:37"), shorts, sources. The `cardLine`, `summary`, `seoDescription` and `takeaways` text is being fact-checked and may still read "PENDING-FACTCHECK". **Render the fields; never hard-code episode facts in components.** Optional fields added after the site-wide review: `guest.approved` (show the quotes only when it is `true`), `guest.orgShort.en` (short company name for the English page title), `"feature": false` on a chapter (keep it off the Guests and Schools question lists; it stays on the episode page) `publishedTime` (Taipei time, for the JSON-LD `uploadDate`) and `language` (`"zh"` by default, or `"en"`; the JSON-LD `inLanguage`). |
| `src/content/topics.ts` | `TOPICS[key] = { label: {en,zh}, blurb: {en,zh} }` for the 10 topic keys (the last, `sports-ent`, is planned). |
| `src/content/copy/common.ts` | Shared UI strings: nav labels, `opensInNewTab`, `disclaimer.{en,zh}`, `platforms.*`, `tagline.{en,zh}`, `comingSoon`, `episodeWord`. |
| `src/content/copy/closing.ts` + `sections/ClosingCta.tsx` | Closing band above the footer: `<ClosingCta lang variant="default"\|"contact"\|"guests"\|"schools" />`. Sand background; holds one terracotta card. |
| `src/lib/seo.ts` | `pageMetadata({ lang, path, title, description, absoluteTitle?, image?, type? })`, which returns the full Metadata (canonical, hreflang, OG, Twitter). The title becomes "Title · YIELD by TYEA". Every page needs a **unique** title and a description of 120–160 characters in English and about 50–80 characters in 繁中 (Chinese characters are about twice as wide, so search results cut them sooner). |
| `src/lib/jsonld.ts` | `websiteJsonLd()` (home page only), `organizationJsonLd()`, `seriesJsonLd(lang)`, `videoJsonLd(ep, lang)`, `jsonLdScript(...nodes)` → a string for `<script type="application/ld+json" dangerouslySetInnerHTML={{ __html }} />`. |
| `ui/primitives.tsx` | `RollText` (hover roll-up text), `Eyebrow({items})` (uppercase label "A · B"), `SmartLink` (internal → next/link, external → new tab + sr-only note via `newTabLabel`), `ButtonLink({href, variant: solid\|outline\|light\|outline-light, arrow: right\|out, size: sm\|md, newTabLabel})`, `CardCta({href, label, meta, variant: accent\|dark\|light, newTabLabel})` (the reference's big rectangular CTA card, with label top-left and arrow bottom-right), `SectionHeader({id, eyebrow, title, intro, aside})`. |
| `ui/PageHero.tsx` | Inner-page top: `<PageHero eyebrow={[…]} title=… intro=… aside=…>children</PageHero>`, renders the page's `<h1>`. |
| `ui/Carousel.tsx` (client) | Scroll-snap rail with prev/next buttons, a progress bar and an "01 / 05" counter: `<Carousel label prevLabel nextLabel itemClassName="w-[85%] sm:w-[48%] lg:w-[32%]" tone="light\|dark">{slides}</Carousel>`. |
| `ui/Tabs.tsx` (client) | ARIA tabs: `<Tabs label tabs={[{id,label,content}]} />`. Renders stacked before hydration. |
| `ui/useScrollProgress.ts` (client) | `const { ref, step, reduced } = useScrollProgress<HTMLDivElement>(steps)`. It writes `--progress` (0→1) on the element as you scroll through a tall wrapper, and `step` is the coarse index. Pattern: an outer `div ref` with a height like `h-[300svh]`, holding an inner `sticky top-0 h-svh` stage. Drive transforms and SVG `stroke-dashoffset` from `calc(var(--progress) * …)`. When `reduced` is true, render the static end state without the tall wrapper. |
| `ui/RevealObserver` (global) | Add `data-reveal` to any block to fade it up on scroll. Stagger with `style={{ "--reveal-delay": "120ms" } as React.CSSProperties}`. Don't reveal-hide content that is above the fold on load. |
| `ui/Icons.tsx` | ArrowRight, ArrowLeft, ArrowUpRight, Plus, Play, MenuDots, Close, Mail, `PlatformIcon({platform})` for youtube/instagram/tiktok/threads/linkedin. |
| `episode/EpisodeCard.tsx` | `EpisodeCard({ep, lang, headingLevel, showTopics, sizes})`: a 16:9 card that is clickable as a whole. `ComingSoonCard({number, lang})`. |
| `episode/ShortCard.tsx` | `ShortCard({short, episode, lang, tone})`: a 9:16 Short card that links to YouTube Shorts in a new tab. |
| `episode/YouTubePlayer.tsx` (client) | Lazy `youtube-nocookie` facade: `<YouTubePlayer youtubeId title thumbnail={{...episodeThumbnail(ep), alt}} playLabel runtimeLabel watchUrl={youtubeWatchUrl(id)} embedBase={youtubeEmbedUrl(id, 0)} linkOutOnly={IS_ARTIFACT_PREVIEW} />`. Only one player per page. |
| `episode/SeekLink.tsx` (client) | `<SeekLink youtubeId t href={youtubeWatchUrl(id, t)} linkOutOnly={IS_ARTIFACT_PREVIEW}>` jumps the on-page player to `t` seconds (or opens YouTube there). |
| CSS helpers (globals.css) | `.y-container` (max 1680, gutter padding), `.y-section` (vertical rhythm), `.y-grid` (12 columns), `.y-rule`, `.y-dark` (espresso surface), `.y-scroller`, `.y-accordion` (+ `.y-plus` rotates when `<details>` is open; height animates), `.y-wipe` (hover fill wipe), `.y-roll`, `.y-arrow`, `.y-zh`, `.y-label`, `.y-lead`, `.y-num`. |
| Chrome (done) | The header (announcement bar, pill nav, EN/中 switch, Contact button, full-screen menu), the footer (with both disclaimers) and the layouts. **Don't touch.** |

The routes are done. Each page component receives `lang`. The `[slug]` route calls `episodeStaticParams()`, `episodeMetadata(lang, slug)` and `<EpisodePage lang slug />`.

**i18n pattern:** put all words in `src/content/copy/<yourfile>.ts` as `Record<Lang, {...}>` (see `closing.ts`), so a non-developer can edit text in one place. Wrap Chinese runs inside English pages in `lang={HTML_LANG.zh}`, and English runs inside 繁中 pages in `lang="en"`. Show episode titles in 繁中 on both versions (`episodeHeadline(ep)`, `lang="zh-Hant-TW"`) with `ep.title.en` (`lang="en"`) underneath.

**Links:** internal links use `localePath(lang, ROUTES.x)`. External links use `SmartLink`, `ButtonLink` or `CardCta` with `newTabLabel={commonCopy[lang].opensInNewTab}`. Email links use `mailto(subject)`.

---

## 3. Reference (NovaPharm) to YIELD mapping

Reference captures are in `docs/research/novapharm/`:
- Home: `desktop-full.png`, `desktop-vp-00…13.png` (a viewport every ~900 px, 1440 wide), `mobile-full.png`, `desktop-sec-*.png`, `mobile-sec-*.png`.
- Inner pages: `inner/<page>-{desktop,mobile}-{top,full}.png`, `inner/menu-*.png`, `inner/states/*`, plus `inner/NOTES.md` if present.

Open the ones for your sections and match their **layout, spacing rhythm, type scale and motion**, recoloured to the YIELD palette.

Reference patterns: huge, tightly tracked headlines; small uppercase labels; lots of air; a 12-column near full-bleed grid; thin 1 px rules; rectangular 4 px-radius cards; big CTA cards with the label top-left and an arrow bottom-right; fill-wipe hovers; text rolling up on hover; fade-up reveals; scenes pinned with sticky.

### Home (`/`, `/zh/`). The order is fixed in `pages/HomePage.tsx` (owned by the lead; don't edit)

| # | Section (file, export) | Reference | YIELD version |
|---|---|---|---|
| 1 | `home/Hero.tsx` → `HomeHero` | vp-00: full-bleed photo, h1 bottom-left, CTA card bottom-right | Cream, at least the viewport height minus the header. Top-left eyebrow "Taiwan Youth Economics Academy · Interview series". **h1** = the YIELD wordmark treatment: a huge "YIELD" (`.y-display`, can go bigger) with "by TYEA" beside or under it. Under it: the EN tagline "Money lessons school skips." (large) and the 繁中 tagline 學校沒教的理財課 (`lang=zh-Hant-TW`), then ONE line on what it is. The latest episode's 16:9 thumbnail is the hero picture: large, right side on desktop and under the text on mobile, with an "EP n · date" label, the guest name and `episodeHeadline`. The bottom-right **terracotta** `CardCta` "Watch the latest episode" / 「觀看最新一集」 links to that episode's page (meta: `EP n · runtime`). This is the screen's only terracotta. Optional quiet secondary link "All episodes". Subtle load-in motion (fade or slide on the h1 lines), off under reduced motion. |
| 2 | `home/WhyScene.tsx` → `WhyScene` (client leaf allowed) | vp-01…06: a blue pinned scene. A thin circle draws as you scroll, a centred statement whose words light up progressively, and three labelled nodes on the circle. | **Espresso** (`.y-dark`) full-viewport pinned scene, about 300svh tall. Eyebrow "Why YIELD". The centred statement lights up word by word (muted-cream → cream) as `--progress` advances. Use the problem and mission (2–3 sentences), adapted from the brief: Taiwan's curricula spend years on calculus and almost no time on how compound interest, taxes, a bank loan or an investment actually work; YIELD puts real professionals in front of students, free and with bilingual subtitles. The thin circle (cream at 25–40% opacity, SVG `stroke-dashoffset` from `--progress`) has three small nodes that appear in turn, labelled e.g. "Ask" / "Record" / "Share" (提問 / 錄製 / 分享), or "The gap" / "The conversation" / "The library". **No terracotta, no sage.** Reduced motion: no pin, everything visible. Mobile: the circle scales down and the text stays readable (≥ 20 px). |
| 3 | `home/EpisodesRail.tsx` → `EpisodesRail` | vp-07: "Quality medicines. Greater access.". h2 top-left, "01 / 12" counter, a CTA button on the right, a row of cards, a progress bar | `SectionHeader` (eyebrow "Episodes", h2 e.g. "Real people, real money questions." / 「真實的人，真實的理財問題。」), aside `ButtonLink` "All episodes" (outline). `Carousel` of `EpisodeCard` for every episode (newest first) + `ComingSoonCard` when `getComingSoonNumber()` is not null. Desktop shows 3 across. This is the home "episode grid". No terracotta. |
| 4 | `home/Glance.tsx` → `Glance` | vp-08: a tall photo on the left, a 2-column grid of big numbers with small labels and rules on the right | Left: a tall panel showing a **Short cover** (9:16, guest only) from the latest episode, or the sand panel with the logo mark. Right: a 2×3 grid of real facts (`.y-num` + `.y-label`). Use derived counts and brief facts only: episodes published (`getEpisodes().length`), Shorts (`getAllShorts().length`), "2" subtitle languages (EN + 繁中), "13–20" audience ages, "NT$0" to watch, "15–20" minutes per episode. Optionally "45–60" minutes per recording. ONE small terracotta graphic marker is allowed (a square or bar on one stat). No sage here. A short paragraph (the approved elevator pitch, lightly adapted) can sit above or beside it, like the reference's "Since 2012…" text. |
| 5 | `home/TopicsTable.tsx` → `TopicsTable` | vp-09: "Prescription Medicines" h2 with a big count "21" on the right, a ruled table with small column labels, a "+" on each row, and a CTA under it | h2 "What we talk about" / 「我們聊什麼」, with the count of topics on the right (`.y-num`, 10) and a small label. A ruled table: Topic \| Status (Covered in EP n / Planned) \| Episodes. Each row is a `<details class="y-accordion">` whose `+` opens the topic blurb (`TOPICS[key].blurb`) and links to the episodes covering it. Derive status from `ep.topics`. "Planned" is a sage chip with espresso text; "Covered" is an espresso outline chip. **No terracotta.** Mobile: collapse the columns into a stacked row. |
| 6 | `home/ProcessDial.tsx` → `ProcessDial` (client leaf allowed) | vp-10/11: a pinned scene. A left list "001 Tablets … 005 Liquids" with the active item dark, a centre circular tick dial that rotates with scroll around an image, and the right column "01 / 05" + a description | "How an episode is made" / 「一集節目怎麼誕生」. Steps: 001 Invite (we write to a professional with a question students actually ask) · 002 Prepare (questions are shared in advance) · 003 Record (45–60 min, remotely via Riverside or Zoom at a time that suits the guest, or in person) · 004 Edit and review (cut to 15–20 min with EN + 繁中 subtitles; the guest sees the edit before it goes public) · 005 Share (on YouTube, plus 5–6 Shorts for Reels, TikTok and YouTube Shorts). Pinned ~400svh. The left list highlights the active step. In the centre, a circular tick dial (SVG ticks rotating with `--progress`) frames a big step number or a simple glyph (not the logo, which must not rotate). The right column shows "0n / 05" and the description. ONE terracotta graphic: the active tick or indicator. **No sage.** Reduced motion and mobile: a plain stacked list of the 5 steps (pin only from `lg` up). |
| 7 | `home/Platforms.tsx` → `Platforms` | vp-12 / `desktop-sec-partners.png`: a centred heading "The partner of choice…", a grid of light tiles with logos and small labels bottom-left, and one solid tile "All Partners" with an arrow | "Watch and follow" / 「在哪裡看 YIELD」. A tile grid: YouTube, Instagram, TikTok and Threads (and LinkedIn only when `site.links.linkedin` is set). Each tile shows the big platform glyph, the platform name and @yield_tyea, and links out. Plus an **"Also from TYEA" tile for 8.bit.money** (`site.relatedProjects.eightBitMoney`, only when enabled) with the pixel avatar, "8.bit.money" and @8.bit.money.tyea, and the line "Short pixel-art videos, in English, that explain finance and economics through “What if…?” questions." (`commonCopy[lang].footer.eightBitBlurb`). Plus ONE solid **espresso** tile "Subscribe on YouTube" with an arrow. Tiles are paper/sand. No terracotta. |
| 8 | `home/ShortsRail.tsx` → `ShortsRail` | `desktop-sec-news.png` "Latest News": h2 left, square prev/next buttons on the right, a row of cards | "Shorts" / 「短影音」 rail: `Carousel` of `ShortCard` from `getAllShorts()`, plus an outline `ButtonLink` to `site.links.youtubeShorts` "All Shorts on YouTube". No terracotta. |
| 9 | `home/GetInvolved.tsx` → `GetInvolved` | `desktop-sec-support.png`: two big cards side by side. The light one is "For Patients", the dark one "For Healthcare Professionals". Each has a title top-left, a short line, and link rows with arrows at the bottom. | The brief's "Get involved" strip. Light card **"Be a guest"** / 「成為來賓」 with link rows: "What we ask: 45–60 min, remote" → /guests, "Watch a past episode" → latest episode, "Email us" → mailto. Dark espresso card **"Bring YIELD to your school"** / 「把 YIELD 帶進學校」 with rows: "Free to use in class" → /schools, "Browse episodes" → /episodes, "Email us" → mailto. Link rows use `RollText` + `.y-arrow`, with rules between them. No terracotta. |
| 10 | `home/Faq.tsx` → `HomeFaq` | `desktop-sec-faq.png`: "FAQs" h2 + intro on the left, tabs + accordion rows with "+" on the right | `Tabs` with 3 tabs ("Watching", "Guests", "Schools" / 「觀眾」「來賓」「學校」), each holding 3–4 `<details class="y-accordion">` Q&As answered only from brief facts. Examples: Is it free? Which languages? (the episodes so far are in Mandarin, with EN + 繁中 subtitles on every episode). Is this investment advice? (no, plus the disclaimer). Who makes YIELD? (Calix Lu, the founder and host, a student in Taiwan; nothing more personal). How long is a recording? Do I see the edit? Can I show episodes in class? Do you work with schools yet? (building partnerships, Taipei first). No terracotta. |
| 11 | `sections/ClosingCta` (done) | — | Already placed with `variant="contact"`. |

### Episodes index (`/episodes/`). Reference: `inner/news-*` (the "All the News" index)

`PageHero` with h1 "Episodes" / 「所有集數」 and an intro. Below it, a 12-column layout: on the left (`lg:col-span-3`, sticky), a topic filter list in the reference's "• All news / People & Culture…" style. Use "All episodes" plus each topic that has at least one episode, as `<button aria-pressed>` (client leaf). Without JS, all episodes simply show. On mobile the filter becomes a horizontal chip row. On the right, a **grid of `EpisodeCard`s** (2 columns on desktop) showing the thumbnail, EP number, guest, role and topic tags, then the `ComingSoonCard`. Under the grid, a "Shorts" section (grid or rail of `ShortCard`). End with `<ClosingCta variant="default" />`. JSON-LD: `seriesJsonLd(lang)`.

### Episode page (`/episodes/<slug>/`). Reference: `inner/news-article-*` (title row + full-width image) and `inner/product-*` (split details with spec chips and two CTA cards)

1. Header block: an `Eyebrow` with `EP n · formatDate · formatRuntime`. The **h1** is `episodeHeadline(ep)` (繁中, `lang=zh-Hant-TW`, `.y-h1` sized down for long titles, e.g. `text-[clamp(2rem,1.2rem+3vw,3.75rem)]`), with `ep.title.en` under it (`lang=en`, `.y-lead`). Guest line: name (both scripts), role and org.
2. `YouTubePlayer`, full container width (16:9), `linkOutOnly={IS_ARTIFACT_PREVIEW}`.
3. A 12-column body. Main column (`lg:col-span-7/8`):
   - Summary in the page language, 2–3 sentences, from `ep.summary[lang]`.
   - **Key takeaways**: 3–5 from `ep.takeaways`, numbered 01–05, each with a `SeekLink` "Watch at 6:37" / 「從 6:37 開始看」.
   - **Chapters**: an ordered list. Each chapter is a `SeekLink` row showing the timestamp (tabular) and the title in the page language, with the other language under it in muted text and the right `lang`. Ruled rows with a `+`/arrow hover like the reference's table rows.
   - Optional quotes, if `ep.quotes` exists.
   - Sources: `ep.sources`, rendered as small text. When `url` is null, show the label only.

   Side column (`lg:col-span-4/5`, sticky from `lg`): a guest card (name in both scripts, role and org in the page language, no photo apart from the thumbnail), topic chips, "Watch on YouTube" (`ButtonLink` outline, arrow out), and the **disclaimer** box with BOTH the EN and 繁中 disclaimer lines (`commonCopy[lang].disclaimer`, each with the right `lang`; an episode whose YouTube description publishes its own disclaimer shows that one instead, from its `disclaimer` field, still in both languages).
4. **Related Shorts**: a rail or grid of this episode's Shorts (`ShortCard`). A Short with `youtubeId: null` is hidden until it has an ID (the fact-check could not confirm where EP 1 Short 5 is published, so don't name a platform for it).
5. **Prev/next**: two `CardCta`s like the reference's paired CTA cards. The light one is "Previous: EP n" with `episodeHeadline`; the dark one is "Next: EP n". When there is no next episode, show the coming-soon card text instead. No terracotta here, since the closing band has it.
6. `<ClosingCta variant="default" />`.

Metadata: `pageMetadata({ title: \`${episodeLabel(ep)}: ${ep.guest.name[lang]}…\`, description: ep.seoDescription[lang], image: { url: episodeShareImage(ep), width: 1280, height: 720, alt }, type: "video.episode" })`. The title must be unique per language. The English title uses `guest.orgShort.en` instead of the full organisation when it is set. JSON-LD: `videoJsonLd(ep, lang)` plus `organizationJsonLd()`.

### About (`/about/`). Reference: `inner/about-*` (full-bleed hero with a centred statement, then editorial blocks and an accordion)

The hero has no photo. Use an espresso full-bleed band with a large cream statement, or a cream typographic hero. The h1 is e.g. "Why YIELD exists" / 「為什麼有 YIELD」. Sections:
- **Mission**: the approved elevator pitch, lightly adapted.
- **The problem**: the brief's problem paragraph.
- **Values**: 4 cards. Accessibility (free, online, bilingual) · Practitioner-led, not textbook-led · Consistency (a recurring series, not a one-off) · Global but grounded (international speakers, always made for a Taiwanese audience).
- **Format**: recorded remotely (Riverside or Zoom) or in person; a 15–20 min episode plus 5–6 vertical Shorts; burned-in EN + 繁中 subtitles whatever language the guest speaks; the speaker-mix goal of about 80% international and 20% Taiwan-based, worded as a goal.
- **Why the name**: "YIELD is a real finance term (bond yield, dividend yield), and in everyday English it means to produce a return, which is the point of learning about money."
- **Founder note**: a first-person draft of 3–4 sentences by Calix Lu, **clearly marked as a draft awaiting his approval**. Use a visible label such as "Draft: Calix to approve" whenever `founderNote.approved` is false in your copy file. Base it only on the brief: he started YIELD in mid-2026; he's introverted and hosting pushed him to interview executives; where it's going. Sign it "Calix Lu, Founder & Host" (呂乘曦 Calix Lu，創辦人暨主持人). No photo, school, age or grade. *Done, December 2026: the draft was replaced by Calix's own note (`approved: true`).*
- **Also from TYEA**: an 8.bit.money card.

End with `<ClosingCta variant="default" />`. JSON-LD: `organizationJsonLd()`. Put "Calix Lu" and "YIELD by TYEA" naturally in the copy and metadata.

### For Guests (`/guests/`). Reference: `inner/partners-*` (heading + graphic + tab list + CTA card) and `inner/career-*`

This is the page Calix links in guest invitations, so it has to look serious. The h1 is "Be on YIELD" / 「成為 YIELD 的來賓」, with an intro (what YIELD is in one or two sentences, and who watches: students aged 13–20 in Taiwan, with bilingual subtitles). Aside: a terracotta `CardCta` "Email Calix" (mailto, subject "Guest on YIELD").
- **The ask**: a ruled list or cards. About 45–60 minutes, recorded remotely at a time that suits you; Calix is in Taiwan (UTC+8) and works around your time zone. (Don't promise specific hours: he has limited computer access during the school term.) Riverside runs in the browser with no download. Questions are shared in advance. You see the edited episode before anything is published.
- **What your hour becomes**: one recording becomes a 15–20 min episode plus 5–6 Shorts, all with EN + 繁中 subtitles, published on YouTube, Instagram and TikTok.
- **What we talk about**: topics, linked from `TOPICS`.
- **Past episodes as proof**: `EpisodeCard` ×N.
- **Guest FAQ**: accordion.

End with `<ClosingCta variant="guests" />`. Keep it to one terracotta per screen: the hero card. The closing band is far below it.

### For Schools & Teachers (`/schools/`). Reference: `inner/patients-*`

The h1 is "For schools & teachers" / 「給學校與老師」, with a terracotta `CardCta` "Email us about your class". Sections:
- **Free to use in class**: every episode, with chapters to jump to the part you need and EN + 繁中 subtitles.
- **How to use an episode in a lesson**: 3 plain steps (pick a chapter, watch together 15–20 min, discuss with the takeaways). No worksheets promised.
- **Partnerships, Taipei first**: worded as building or starting. No partner list.
- **A planned pre/post survey**: worded as planned, measuring what students actually learn.
- **Episodes by topic.**

End with `<ClosingCta variant="schools" />`.

### Contact (`/contact/`). Reference: `inner/contact-*` (h1 top-left, intro bottom-left, a 2×2 tile grid on the right with solid tiles and email lines at the bottom)

The h1 is "Contact" / 「聯絡我們」. The left intro is short. On the right, tiles:
- "Be a guest" (espresso tile, mailto with subject "Guest on YIELD").
- "Schools & teachers" (**terracotta** tile, the page's one accent; espresso text ≥ 19 px bold or ≥ 24 px; mailto "YIELD for my class").
- "Everything else" (paper tile, mailto "Hello from the YIELD website").
- "Follow" (sand tile with the platform links).

Every tile shows the contact line at the bottom: the email address `site.contactEmail`, or while it is null "@yield_tyea on Instagram" (the tile then opens an Instagram message). If `site.googleFormUrl` is set, show a "Prefer a form?" link. No backend, no form element. No closing band on this page.

---

## 4. Ownership (strict). Edit ONLY your files; create new files only inside your folders.

| Builder | Owns (may overwrite) | May create |
|---|---|---|
| **home-a** | `src/components/sites/yield/home/{Hero,WhyScene,EpisodesRail,Glance}.tsx` | `src/components/sites/yield/home/a/*`, `src/content/copy/home-a.ts`, `*.module.css` inside `home/a/` |
| **home-b** | `src/components/sites/yield/home/{TopicsTable,ProcessDial,Platforms,ShortsRail,GetInvolved,Faq}.tsx` | `src/components/sites/yield/home/b/*`, `src/content/copy/home-b.ts`, `*.module.css` inside `home/b/` |
| **episodes** | `src/components/sites/yield/pages/{EpisodesPage,EpisodePage}.tsx` | `src/components/sites/yield/episodes/*`, `src/content/copy/episodes.ts` |
| **inner** | `src/components/sites/yield/pages/{AboutPage,GuestsPage,SchoolsPage,ContactPage}.tsx` | `src/components/sites/yield/inner/*`, `src/content/copy/{about,guests,schools,contact}.ts` |

Everything else is read-only: globals.css, primitives, chrome, episode components, lib, data, routes and HomePage.tsx. If you need a change in a shared file (a bug, a missing prop, a new token), **don't make it**. Put it in your final report under `sharedChangeRequests`, with the exact diff you want. Keep the exported names and props of the files you own exactly as they are now.

---

## 5. How to check your work (required before you finish)

- A dev server is **already running at http://localhost:3100** (Turbopack, hot reload). **Don't start another dev server and don't run `next build` / `npm run build`**: other builders share this folder.
- Typecheck: `npx tsc --noEmit -p .` and fix every error in your files. Errors in other builders' files are not yours.
- Lint: `npx eslint <your files>`.
- Screenshots with Playwright (`require('playwright')` works; `chromium.launch()` needs no options). Load your pages at **1440×900 and 390×844**, EN and 繁中. Before taking a full-page screenshot, scroll through slowly so reveals fire, or emulate `reducedMotion: 'reduce'` to see the end state. Save to `docs/design-references/yield/<builder>/`. Look at them, compare them with the reference captures, fix what's off, and repeat at least once.
- Overflow check at 360, 390, 768 and 1440: `document.documentElement.scrollWidth <= innerWidth`.
- Read the browser console for errors and hydration warnings on your pages.
- Grep your files for the banned words in §1 before finishing.
- A sibling builder may have a half-written file that briefly breaks the home page. If you see an error overlay that isn't from your files, wait 20–30 s and reload.
