# NovaPharm inner pages: layout, structure and motion reference

This is a reference for a different brand. Use only the structure, spacing, type scale and motion. Do not reuse NovaPharm's copy, logo or wordmark, photos and video, product names, or its exact palette. Colours are listed below only so the light/dark rhythm and contrast can be mapped onto the new palette. Notes for the home page are one level up (`../`).

Captured 2026-12-10 with Playwright Chromium. Desktop is 1440x900. Mobile is 390x844 with isMobile and touch on. deviceScaleFactor is 1 for both.

## Files

| What | Where |
|---|---|
| Four shots per page: `<page>-desktop-top.png`, `<page>-desktop-full.png`, `<page>-mobile-top.png`, `<page>-mobile-full.png` | this folder |
| Pages | about, patients, partners, career, news, news-article, contact, portfolio, plus two extra pages: faq and product |
| Menu open | `menu-desktop.png`, `menu-mobile.png` |
| Interaction states | `states/`: team profile drawer (desktop and mobile), About accordion open, FAQ section open, FAQ page open, news row hover, portfolio card hover, menu link hover, menu search with results |
| Raw getComputedStyle dumps | `raw/m-<page>-<vp>.json`: every section, measured after scrolling the whole page. `raw/top.json`: the first viewport at load. `raw/menu.json`. `raw/st_<page>.json`: the ScrollTrigger list for each page |

| Page | Path | Full height, desktop / mobile |
|---|---|---|
| about | /about | 18349 / 11087 |
| patients | /patients | 11009 / 11997 |
| partners | /partners | 8371 / 8900 |
| career | /career | 6442 / 6520 |
| news | /news | 3907 / 4536 |
| news-article | /news/to-go-beyond-nova-unveils-new-brand | 6608 / 6492 |
| contact | /contact | 4117 / 4755 |
| portfolio | /portfolio | 7782 / 8240 |
| faq (extra) | /faq | 4035 / 4411 |
| product (extra) | /products/ibu-rapid | 4832 / 5160 |

**How the full-page images were made.** Each page was first scrolled through in steps of 0.3 viewport, so every play-once reveal fired. Viewport tiles were then stitched together, with the fixed header hidden from the second tile onward. Pinned and sticky parts therefore look frozen or repeated where tiles meet. This affects the Partners sticky hero and stacked cards, the About story pin, the Patients lens and the fixed `#reveal` photo. It is a capture artefact, not part of the layout.

---

## 1. Global system

### Scale and breakpoints
- From 992px up, `html{font-size:clamp(8px,.833333vw,20px)}` makes the whole site scale with viewport width. At 1440, 1rem = 12px. The design was built at 1920, where 1rem = 16px.
  - All desktop px values in this file are at 1440 (rem x 12). Multiply by 4/3 to get the 1920 design value.
- At 991px and below, the root is a fixed 16px and the mobile menu drawer `#mm` replaces the desktop menu.
- At 767px and below, the script makes every non-scrubbed reveal tween instant, so phones get no entrance animations. Scrubbed parallax still runs.
- 479px is the smallest breakpoint.
- There is no max-width container. Sections run full width with side padding:
  - 24px on desktop (21.75 to 24.75 on some sections), which is 2rem at 1920.
  - 12 or 16px on mobile.
- **Half split.** Most two-column sections put the left block at x=24 and start the right column at x=726 to 744, about 672 to 690 wide (half the viewport + 6px). Keep this as one shared grid: two equal columns, gap 24 to 36.
- **Card grids:**
  - 4 columns: 339 to 341 wide, gap 9 to 12, about 1392 in total.
  - 3 columns: 454 to 456 wide, gap 12 to 15.
  - 2 columns on mobile: 175 to 178 wide, gap 8 to 11.
- **Section vertical padding:**
  - Standard: 159 top and 159 or 0 bottom (13.25rem).
  - Smaller sections: 129 to 144.
  - Sections that follow on from the one above: 54 to 72.
  - Large openers: 186 to 214.5.
  - Mobile: 96/96 is typical; 56 to 72 for follow-on sections.
- **Corner radius:**
  - 3px: fields, small tiles, cards, small buttons.
  - 4.5px: image cards, CTA blocks, media panels.
  - 10.5px: the footer card.
  - 1.5px: tiny icon buttons.
  - Mobile uses 4 to 6px.
- **Hairlines:** 1px `rgba(11,42,143,.14)`.

### Colour roles (as measured)
- **Text:** navy `#0b2a8f` (11,42,143) on some pages, deep navy `#001d7c` (0,29,124) on others.
- **Muted text:** the same navy at 45% for dates and inactive filters, 65% for roles, 75% for secondary paragraphs. On dark backgrounds, body copy is 60% white.
- **Primary CTA:** `#0b5cff`. Hover is `#0056f8`.
- **Light fills:** `#e5eef9` for fields, chips, card media and the menu fill. Related tints are `#e8eef9` (selected tab), `#dce6f6` (tile hover), `#d6e2f4` (action tile) and `#e6edf8` (Partners hero).
- **Dark sections:** `#001d7c` (About quote and principles), `rgb(10,31,134)` (CTA and footer), `rgb(27,34,50)` (Career "why"), `rgb(10,20,56)` (final reveal).

### Type
- **Sans:** articulat-cf.
  - Weight 400 almost everywhere.
  - 500 for small UI: filter labels, fact numbers, article H2, team card titles.
  - 300 for long statements on Patients.
- **Mono:** Fragment Mono, uppercase, 7.5 to 11.25px, letter-spacing about +0.06 to 0.08em, often at 45 to 65% opacity. Used for eyebrows, labels, dates, counters (`01 / 06`) and spec labels.
- **Headlines:** tight letter-spacing, -0.02em on most and down to -0.045em (Contact H1, form H2s). Line-height 0.9 to 1.09.

| Role | Desktop @1440 (size / line-height, letter-spacing) | Mobile @390 |
|---|---|---|
| Hero H1 over photo or video | 52.5 to 69 / 1.02 to 1.09, -0.02 to -0.04em. About 69/75.2; Patients and Partners 67.5/71.6; Career 54/58.9; Portfolio 52.5/53.6 | 34 to 44.8 (About 40/43.6; line spans render at 44.8/48.8) |
| Page-title H1 on white (News, FAQ) | 76.5/83.4, ls -1.53 | 42/45.8 |
| Contact H1 | 75/67.5, ls -3.375 | 64 (lines 44.8) |
| Article H1 / Product H1 | 38.25/43.6 / 42/45.4 | 28/31.9 / 32/34.6 |
| Large section H2 | 66 to 76.5: FAQ 66/66; team 69/75.2; form H2s 75/72; Career "why" 76.5/73.4 | 36 to 48 |
| Medium section H2 | 48 to 61.5: map 48/49; how-we-work 54/58.9; services 54/57.2; Career 61.5/59 to 67 | 32 to 40 |
| Statement or lede | 33/45.5 (Portfolio), 39/46.8 (Partners), 33/36 (About), 36/39.2 (principles) | 22 to 26 |
| Card H3 | 54/54 (stacked cards), 48/48 (group heading), 36/36, 30/33, 24/26, 21/22.9, 18 w500, 16.5/17.8 | 15 to 36 |
| Body | 15/24 (article), 13.5/18.9 (ledes), 12.75/19.1 (FAQ answer), 12/16.8, 11.25/15 | 14 to 16, line-height 1.3 to 1.6 |
| Mono label | 9 to 9.75, ls .54 to .72; 8.25 for field labels; 6.75 for spec labels | 10 to 13 |

### Buttons and hover vocabulary
- **CTA block (`.hbtn`):** 320x70, radius 4.5.
  - Label 13.5px sits top-left (about 12px in). An arrow sits bottom-right.
  - Variants: blue with white text, white with navy text, light `#e5eef9` with navy text.
  - Mobile: full width (358 to 366) x 72, radius 6, 16px label.
  - Used in pairs at bottom-right of photo heroes (Portfolio, Product) or alone (Partners, Career, CTA band).
- **Small button:** 222x43, radius 3, padding 0 12, 12px (w500 on the article page). Blue `#0b5cff`.
- **Submit block:** 341x70 or 430x70, radius 4.5.
- **Header Contact button:** 101x35, radius 3.75, 10.5px. Mobile 112x44, radius 5, 13px.
- **Square icon buttons:**
  - 24px (news arrow), 27px (product registration link), 31px (team card "+").
  - 38x35 (menu), 54x33 (scroll-down).
  - 48x48 (mobile slider arrows).
- **Hover patterns (NovaFX):**
  - Text roll: the label is duplicated and the pair slides up `yPercent:-50` over 0.55s expo.out.
  - Fill wipe: the fill rises from the bottom, `clip-path: inset(100% 0 0 0)` to `inset(0)`, 0.6s expo.out.
  - Arrow nudge: translateX .1875 to .375rem.
  - Background colour change: 0.25 to 0.3s.
  - Image zoom on cards: scale 1.035 to 1.06.

### Header (details in the home notes)
- **Layout:** fixed. Logo 88x22 at left (a CSS mask). A centred white pill nav at top 16:
  - Pill: 342x35, radius 3.75, padding 0 4.5.
  - Links: 10.5px, padding 0 10.5, 26px tall. The current page's link gets a light-blue chip.
- **Right side:** Contact block, then the 3x3-dots menu button.
- **Tone switching:** `body.on-dark` is toggled whenever a dark zone (`[data-dark]`, CTA band, footer, reveal) sits under y=44, which turns the logo white.
- **Mobile:** the pill is hidden, leaving the logo, Contact and menu button.

### Page-end stack (on most pages)
1. **CTA band `.pf-cta`.** 900 tall with a photo background. On mobile the H2 is centred at 36.
   - H2 66/73.9 at bottom-left, white.
   - Paragraph 13.5/18.6, max 352.
   - CTA block 320x70.
   - Motion: the image moves `yPercent -6 to 6` at scale 1.12, scrubbed from "top bottom" to "bottom top". The paragraph and CTA fade up y20 at "top 45%".
2. **Footer `.foot`.** Radius 10.5, bg `rgb(10,31,134)`, padding 48/24.75/19.5/21.75. With `.foot-over` it overlaps the CTA band above.
   - Top grid 703 / 226 / 225 / 239: logo, then three link columns. Kickers are mono 9px; links 13.5/18.2.
   - Middle grid 703 / 690: about text 12.75/16.8 (max 300) with a social link, and the address.
   - Base row: mono 9.75.
   - Columns fade up y24 with stagger .04 at "top 70%".
   - Mobile: single column, radius 10, padding 36/16/22.
3. **Reveal `#reveal`.** 900 tall (675 on mobile), bg `rgb(10,20,56)`.
   - A fixed full-screen photo underneath scales 1.12 to 1 and `yPercent 4 to 0`, scrubbed from "top bottom" to "bottom bottom". The footer scrolls away to uncover it.
   - The giant wordmark's SVG paths then rise: y30, autoAlpha, stagger .04, at "top 40%".

Which pages use which:
- Full stack (CTA band, footer, reveal): About, Patients, News, Article, Portfolio, FAQ.
- Partners and Career end with their own form, then footer and reveal.
- Contact ends with the map, then footer and reveal.
- Product goes straight to footer and reveal.

### Shared FAQ section `.faq` (About, Partners, Portfolio)
- **Container:** padding 159/24.75/159/21.75, white, half split.
- **Left column:** H2 66/66 (ls -2.97) and a paragraph 13.5/18.9, max 270.
- **Right column** (x727, 688 wide):
  - Tab chips: mono 9px, 37 tall, padding 0 15, radius 3, 1px hairline border. The selected chip has bg `#e8eef9`.
  - Question rows: 52 tall with a bottom hairline. Question 16.5px; a "+" at right turns into an "x" when open.
  - Answer: 12.75/19.1, max 509. It opens with `grid-template-rows: 0fr to 1fr`, 0.55s cubic-bezier(.65,0,.35,1).
- **Motion:** the H2 lines rise in. Paragraph, tabs and rows fade up y20 with stagger .05 at "top 70%".
- **Mobile:** the tabs become a horizontal scroll strip; layout is a single column.

### Shared form kit (Patients report, Partners enquiry, Career apply, Contact)
- **Field box:** the whole box is the field. bg `#e5eef9`, radius 3, padding 10.5/12/9/12. Inside, a mono label (8.25px, ls .66) sits above the 13.5px input.
- **Rows:** a 2-column grid (340 + 340 or 430 + 430), gap 9. Selects and textareas span the full width.
- **Chips** for "interested in" or "area": mono 9px, uppercase, hairline border, radius about 3, padding 0 15. The selected chip is filled.
- **Bottom of form:** consent checkbox row, then a submit block 341x70.
- **Career CV drop zone:** 690x159, 1px dashed border `rgba(0,29,124,.35)`, radius 2.25.
- **Focus state:** background and box-shadow transition over 0.3s.
- **Mobile:** single column, gap 8.

### Map section `.c-map` (About, Contact)
- Padding 186/24/24. Centred H2 48/49 (ls -1.92).
- Map box: 1392x735, radius 4.5, bg `#ecf1fa`. Mapbox is lazy-loaded.
- Overlay card bottom-left: 285x133, white, radius 3, padding 15. It holds a mono kicker, the address and a full-width button 255x39.
- Motion: the box opens from `clip-path: inset(12% 6% 0% 6% round 12px)` over 1.6s expo.out at "top 85%".

### Motion system (shared)
- **Smooth scroll:** Lenis (`lerp .1`, smoothWheel), driven by the GSAP ticker, with ScrollTrigger updated on scroll. Lenis stops while a menu or drawer is open.
- **Headline line reveal:** each line is masked (`.mline` with `overflow:hidden`). The span moves `yPercent 105 to 110` to 0 over 1.2 to 1.4s, stagger .08 to .1, expo.out.
- **Fade-up:** `autoAlpha 0, y 20 to 40`, 1.0 to 1.1s, stagger .04 to .08, expo.out. Triggers at "top 75 to 88%" and plays once.
- **Hero on load:**
  - The H1 lines rise (delay .1 to .3).
  - The media eases from scale 1.1 to 1.14 down to 1 to 1.06 over 3s, power2.out.
  - The CTA fades up y16 at delay .7.
- **Hero on scroll (scrubbed):** the media drifts `yPercent 12 to 14`. From "30 to 35% top" to "bottom top", the H1 moves y -80 and fades out.
- **Reduced motion:** `prefers-reduced-motion` sets these durations to 0.

---

## 2. Full-screen menu (3x3 dots button)
Screenshots: `menu-desktop.png`, `menu-mobile.png`, `states/menu-link-hover-desktop.png`, `states/menu-search-desktop.png`. All values are in `raw/menu.json`.

### Desktop menu (`#menu`, at 992px and up)
- **Container:** fixed full screen, white, z-index 20.
  - Grid columns 884 + 390, gap 120.
  - Padding 112.5 / 24.75 / 30 / 21.75. Content aligns to the bottom.
- **Left column, numbered list of 7 links:**
  - Each row is 884x74 with hairlines above and below.
  - Number: Fragment Mono 9px w500 at x=31, bottom-aligned. It is blue `#0b5cff`, except the current page's number, which is navy.
  - Label: 48px, line-height 50.4, ls -1.68, at x=82. The link has padding 7.5 9.
  - The current page's row starts pre-filled with `#e5eef9`.
- **Link hover:**
  - A `.fill` panel wipes in from the left (`clip-path inset(0 100% 0 0)` to `inset(0)`, 0.6s expo.out) and leaves to the right.
  - The label rolls up; the text is duplicated for this.
  - All other links dim to opacity .34 (`ol:hover li a`). The current page's link stays at full opacity.
- **Right column, product finder (390 wide):**
  - Top line: mono kicker "find" (8.25px, blue) at left, mono count (7.5px) at right.
  - Search field: 390x42, `#e5eef9`, radius 3.75, with an 18px "/" key hint inside it.
  - Under a mono "from the range" hint, result rows: 390x51, radius 3.75, padding 4.5/9/4.5/4.5.
    - Each row has a 42px thumbnail, a 12px name, and a mono 7.5px subline.
    - Row hover: bg `#eef3fa`, thumbnail scales 1.06, an arrow slides in.
  - Bottom block: company blurb 15/19.5, mono address lines 9/14.4, a hairline, then legal links in mono 8.25.
  - Typing filters the products live:
    - The field gets a thin blue focus border.
    - The count changes to "N matches".
    - Up to 5 rows are shown. The first row is highlighted (light fill and arrow) as the keyboard selection.
- **Behaviour:**
  - Pressing "/" opens the menu with the search field focused.
  - While open: `html.mf-open`, the pill nav hides (opacity 0, y -0.75rem), Lenis stops, and the dots button becomes an X.
  - One Escape press while typing in search left the menu open; it probably clears or blurs the search first.
- **Open animation (devices with hover and a fine pointer):**
  - A white curtain drops from the top. It is a clip-path inset whose bottom edge is curved (`round 0 0 50% 50% / 0 0 Xvh Xvh`); the curve peaks at about 22vh mid-way. Takes 1s expo.inOut.
  - The inner columns move y -90 to 0 over 1.25s expo.out.
  - The link labels rise `yPercent 110 to 0`, stagger .04, starting at delay .3.
  - The finder column's children fade up y20, stagger .06, delay .5.
- **Close animation:** the curtain lifts over 0.8s expo.inOut and the inner content moves to y -60.
- **Fallback on other pointers:** a circular reveal from the button, `circle(0% at btn)` to `circle(150%)`, 1.1s expo.inOut.

### Mobile menu (`#mm`, at 991px and below)
- **Container:** fixed full screen, deep navy `#001d7c`, z-index 35. The header (z-index 40) stays on top. Flex column, padding 0 16 24.
- **Header while open:** logo turns white. Contact becomes a white block with navy text (0.6s cubic-bezier(.16,1,.3,1)). In the dots icon, the middle square on each edge scales away so the dots form an X.
- **Links:** stacked from y about 114, 28/34.2, ls -0.56, white.
  - One link has a "+" toggle that expands a sub-list: 17px links, 32 tall, at 70% white. It opens with `grid-template-rows 0fr to 1fr`.
- **Bottom of drawer:** legal links 14 to 15px, then a "Follow" label with a 40x40 white social tile (radius 4).
- **Motion:**
  - The panel slides in from the right: `translate3d(100%,0,0) scale(.92)` to none, 1.1s cubic-bezier(.16,1,.3,1).
  - Each item starts at opacity 0 and translateX 2.5rem, then animates in with delay 0.28s + i x 0.04s.

---

## 3. Pages

### About (`/about`) - longest page; video hero, scroll-driven story
Sections:
1. **Hero `ab-hero`** (1930 tall in total).
   - First 900px: full-bleed video with a 15% dark overlay. H1 centred near the bottom: 69/75.2, white (40/43.6 on mobile).
   - The video then stays (`.ab-bg` sticky, 100vh) while an "about" block scrolls over it. That block has padding 249/24/61.5 and sits in the right half (x744, 672 wide).
     - Mono kicker 9.75, then a 33/36 statement whose words light up as it is read (each `.w` goes from dim to `.on`).
     - Facts list: 36px w500 number with an 11.25 mono label at 85%, in hairline rows.
2. **How we work `ab-hw`** (white, padding 54 24).
   - Left: mono kicker (11.25px, 45%), H2 54/58.9, button 222x43.
   - Right (x744, 672 wide): an accordion of 5 rows, each 56 tall. Title 24/26; "+" turns into "x".
3. **Story `ab-time`** (7380 tall on desktop).
   - A 100vh pin (`.ab-time-pin`) laid out as grid rows auto / 1fr / auto, padding 84/24/30.
   - Kicker and H2 48/48.
   - A horizontal ruler of years with dots, plus a blue progress fill.
   - Bottom-left: milestone H3 36/36 and a paragraph 13.5/18.9, max 336.
   - Bottom-right: a giant year counter with rolling digits.
   - Mobile: not pinned. One milestone per slide with drag, an "01 / 13" counter and 48x48 prev/next buttons. H3 26/27.3.
4. **Quote `ab-quote`** (`#001d7c`, 795 tall).
   - Left: portrait card 600x780, radius 4.5.
   - Right (x744, max 690): mono kicker, quote 54/58.9 in white, name 15px.
5. **Principles `ab-princ`** (`#001d7c`, padding 174/120).
   - Top grid 696 + 672 (gap 24): kicker at left, statement 36/39.2 at right.
   - Below, 9 rows, each a 2-column grid: H3 30/33 in white, and a paragraph 16.5/23.1 at 60% white, max 465.
   - Mobile: single column. H3 28/30.8, paragraph 15/21.
6. **People `ab-team`** (white, padding-top 159).
   - Centred kicker and H2 69/75.2.
   - Grid: 4 columns of 339, gap 12/39. Mobile: 2 columns of 178, gap 11/20.
   - Card:
     - Photo 339x422, radius 4.5, bg `#dfe7f2`.
     - "+" button 31x31, white, radius 1.5. Hover turns it blue and rotates it 90 degrees.
     - LinkedIn button 32x32, `#e5eef9`.
     - Name 16.5 and role in mono 9.75 at 65%.
     - Photo hover: scale 1.035.
7. **FAQ section** (shared).
8. **Map** (shared).
9. **Page-end stack:** CTA band, footer, reveal.

Components:
- Team profile drawer (see `states/about-team-profile-*.png`):
  - A right-hand panel 556x876 with inset 12, white, radius 4.5. Behind it, a veil `rgba(0,29,124,.3)` with blur.
  - Header: "01 / 10" with prev, next and close buttons.
  - Body: photo 210x252, name, bio 15px, and a blue LinkedIn button.
  - Keyboard: Escape, arrow keys and a focus trap.
- Accordion; facts list; year ruler and slider; dark quote card.

Motion:
- Load: the H1 lines rise (1.4s, stagger .1, delay .2). The video goes from scale 1.14 to 1.06 over 3s and leans toward the cursor.
- Hero scroll (scrubbed): the background zooms to 1.12 with `blur(14px)` and a second overlay fades in. The statement's words light up from "top 78%" to "bottom 42%".
- Facts and accordion rows fade up y24 with stagger .06 to .08.
- Story: everything is driven by scroll progress from "top top" to "bottom bottom". The counter tweens over 0.6 to 1.4s, power3.out.
- Quote image: `yPercent -4 to 4`, scrubbed.
- Principles: each row draws its hairline (`--ln` 0 to 1), then the words rise in, at "top 88%".
- People: the H2 lines rise; the cards fade up y40 with stagger .05.

### Patients (`/patients`) - video hero, a long reading section, report form
Sections:
1. **Hero `lt`** (900 tall).
   - Full-bleed video under a navy gradient.
   - H1 at bottom-left: 67.5/71.6, ls -2.7, white, 2 lines.
   - Lede at bottom-right: 13.5/18.9, max 322.
   - Mobile: padding 150/16/16. The H1 renders at about 44.8 on 3 lines, with the lede below it.
2. **Policy `cs`** (5053 tall, white).
   - Opening: centred mono date kicker and H2 75/75, ls -3.37 (48/48 on mobile).
   - A sticky three.js "glass drop" lens (`.cs-lens`, 100vh) floats behind the text.
   - Numbered blocks alternate left and right, each in about half the width:
     - Heading: mono H3 10.5px w300 at 50%.
     - Paragraph: 25.5/31.1 w300 (1.75rem); 28px on mobile.
   - Close: a centred statement 63/68 w300, a signature image and a mono name.
3. **Report `pv`** (padding 159/159).
   - Left column `.pv-l` is sticky (top 84, 702 wide): kicker, H2 75/72 (48/46 on mobile), a 12/16.8 paragraph and mono emergency lines.
   - Right column (690 wide):
     - Segmented tabs switch between two forms. The active tab is a blue chip, and the pill slides between tabs (x and width, 0.6s expo.out).
     - Grouped fields from the form kit.
     - Checkbox chips, consent, and a "send" block 341x70.
4. **Page-end stack.**

Motion:
- Hero media drifts `yPercent 12`, scrubbed. The H1 moves y -80 and fades from "30% top".
- Policy words go from opacity .1 to 1 as they are read (0.5s linear per word).
- Report H2 lines rise at "top 70%". The left-column texts fade y20 and the form children fade y30 (stagger .08) at "top 60%".

### Partners (`/partners`) - interactive globe hero, stacked sticky cards
Sections:
1. **Hero `gx`.** A sticky 100vh section; the later content slides over it. bg `#e6edf8`.
   - Full-screen WebGL dotted globe with arcs and mono pins (8.25px). Drag rotates it.
   - H1 at top-left: 67.5/71.6, ls -2.36, navy (42/44.5 on mobile).
   - Bottom-left: a list of 4 modes, 16.5/19.8. The active mode is navy; the others are at 38%.
   - Bottom-right: blue CTA block 320x70.
   - Mobile: the modes sit under the H1 and the CTA is full width at the bottom.
2. **Statement `st`** (padding-top 72). Mono kicker and a paragraph 39/46.8 (ls -1.36), max 658.
3. **Services `sv2`** (padding 159/90).
   - Centred H2 54/57.2 (38 on mobile).
   - 4 stacked sticky cards (`article.sv2-c`), each 1334x659, radius 3, padding 9/9/9/15.
     - Sticky tops are 75 / 85.5 / 96 / 106.5, so each card stops 0.875rem lower than the last.
     - Card grid: 700 + 649, gap 24.
     - Text panel: kicker and "01 / 04" counter, H3 54/54 (ls -2.43), lede 15/21.8, then step rows (label plus a right-aligned mono 9px note), each with a bar that fills.
     - Image: figure radius 2.25.
     - Card colours alternate light `#e5eef9` and navy.
   - Mobile: the cards are not sticky; they stack with the image on top (342 wide). H3 34/34.
4. **Network `ptn`** (padding 159).
   - Centred kicker and H2 39/42.9, max 825.
   - Logo tiles: 4 columns of 341x209, radius 3, bg `#e8eef9`, gap about 9 (2 x 175 on mobile).
   - Tile hover: bg `#dce6f6`, logo scale 1.06.
   - One tile is a blue "become a partner" CTA with 33px text; hover `#001d7c`.
5. **FAQ section.**
6. **Enquiry `eq`** (padding 0/159). Half split.
   - Left: kicker, H2 75/72 (ls -3.37), paragraph, mono email.
   - Right (689): mono "interested in" label, then a row of chips, then the form kit and a "send" block 340x70.
7. **Footer** (no overlap) and reveal.

Motion:
- Hero intro: the H1 lines rise and the modes fade x24. The globe camera tweens in over 3s, power3.inOut. Arcs draw in and pulse on a loop.
- Mode tabs: the active tab's bar fills over 6.5s linear in auto mode, or 1.2s when clicked, then the next mode starts.
- Statement fades up y30 at "top 85%".
- Each card fades its H3 and lede y40 at "top 75%".
- Card images scale 1.25 to 1.04, scrubbed from "top bottom" to "top top".
- When the next card arrives (scrubbed from "top bottom" to "top 20%"), the card underneath scales to .955 and its content dims to .55.
- Logo tiles fade up y40 with stagger .05.

### Career (`/career`) - photo hero, collage cards, dark list, carousel, roles, application form
Sections:
1. **Hero `cr-hero`** (100vh). Full-bleed photo.
   - H1 at bottom-left: 54/58.9, white (36 on mobile; line spans 44.8).
   - White CTA block 320x70 at bottom-right with navy text.
2. **Part `cr-part`** (padding-top 129).
   - Centred H2 61.5/67 (ls -1.23), max 690.
   - 3 columns of 456, gap 12, set at different vertical offsets to form a collage.
   - Card: image 456x319 to 371 (figure radius 3), H3 21/22.9, paragraph 12/15.6, max 343.
3. **Why `cr-why`** (`rgb(27,34,50)` with a blurred, drifting photo behind, padding 46.5/54).
   - H2 76.5/73.4, white.
   - 4 rows on a 3-column grid (468 / 468 / 456) with hairlines: number 27, title 27, paragraph 12.75/15.8, max 293.
   - Mobile rows: 64 + 302 grid.
4. **Teams `cr-teams`.** A horizontal snap carousel using native scroll plus smoothed drag (x tween 1.1s expo.out).
   - Cards 456x258, `#e5eef9`, radius 4.5, padding 15/12/16.5. H3 18 w500, paragraph 12 w500.
   - A blue segmented progress bar sits below.
5. **Roles `cr-roles`** (padding-top 144).
   - H2 61.5/59 and a 12px note at right.
   - Each role is a row that links to an external job post.
   - The empty state is a 22.5px line between hairlines.
6. **Apply `cr-apply`** (padding 129). Half split.
   - Left: kicker, H2 69/66.9 (max 456), paragraph.
   - Right: the form kit with "area" chips, the CV drop zone, consent and a submit block.
7. **Footer and reveal.**

Motion:
- Hero: the H1 rises (1.4s, delay .3). The CTA fades y16 at delay .7. The image scales 1.1 to 1 over 3s; on scroll the media moves `yPercent 14` and the H1 moves y -80 and fades from "35% top".
- Collage cards move at different speeds (`y d to -0.6d`, scrub 1.4), and the image inside each moves `yPercent -6 to 6`.
- Card texts fade y20.
- Why: the background is scrubbed and the rows rise in.
- Teams cards slide in x80 with stagger .07 (1.3s).
- Role rows and form children fade up y20 to 24 with stagger .04 to .06.

### News index (`/news`)
Layout (`section.nw`, padding-top 85.5):
- **Page title:** H1 76.5/83.4 at top-left (42 on mobile). Under it, about 230px of white space, then a full-width hairline.
- **Body:** a grid of 370 + 1070. A vertical hairline separates the columns.
  - Left: a sticky filter list (`.nw-wrap`, top 90 = 7.5rem). Radio labels 13.5 w500; inactive ones at 45%; the active one has a dot before it.
  - Right: list rows (`a.nw-a`, a grid of 378 / 528 / 59, gap 31.5) separated by hairlines.
- **Each row:**
  - Image 378x219 in a `#e5eef9` frame, radius 3.
  - Text column: mono category at top-left, mono date (9.75, 45%, DD.MM.YYYY) at top-right.
  - Title 21.75/25.9 at bottom-left.
  - A 24px square navy arrow button at bottom-right.
- **Row hover:** the image scales 1.04; the arrow button turns `#0b5cff` and rotates from 45 degrees to 0. See `states/news-row-hover-desktop.png`.
- **Mobile:**
  - The filter becomes a dropdown 366x48, bg `rgba(0,29,124,.1)`, radius 4, 15px w500.
  - Rows stack: image 366x240, then a category/date line, then title 18/21.4 with a 32px arrow.
- **Then:** page-end stack.
- **Motion:** the H1 fades y28. The filter column and first 3 rows fade y24 (1.0s, stagger .08, delay .1).

### News article (`/news/<slug>`)
1. **Article header `.ar-hero`** (padding-top 294.75, side 24). A flex row aligned on the last baseline:
   - Mono category 9.75.
   - H1 38.25/43.6 (ls -0.77, 696 wide).
   - Mono "N MIN READ" placed at x=843, the start of the body's right column.
   - Mono date, right-aligned.
2. **Full-bleed hero image** 1440x810 (16:9). Mobile 390x272.
3. **Body `.ar-wrap`.** A grid of 795 + 573, gap 24.
   - Left: a sticky rail (`.ar-stick`, top 90) with a mono "current article" label, the title repeated at 38.25, and a "see all" button 222x43.
   - Right, rich text in a 573 column:
     - Paragraphs 15/24 (ls -0.07); 16/25.6 on mobile.
     - H2 27/35.1 w500 (26 on mobile).
     - Bullets with bold lead words.
     - Blockquote 22.5/29.3 with a left rule, plus name and role.
     - Italic disclaimer 13.1/20.3.
   - Below the text: a hairline, then a "share" row (mono label and icon buttons for copy link, LinkedIn and X).
   - Mobile: single column; the sticky rail is hidden.
4. **Related `ar-more`** (padding 97.5/24/138.75).
   - Header row: H2 46.5/47.4 w500 at left, "see all" button at right.
   - 3 cards (454 wide, gap 15): image 454x324 (radius 4.5, `#e5eef9`), mono date 10.5 at 45%, title 15.75/18.
   - Hover: the image scales 1.04.
   - Mobile: a horizontal scroll rail of 319-wide cards, gap 13, image 319x235.
5. **Page-end stack.**
- **Motion:** the header children fade y24 (stagger .07). The hero image settles from scale 1.08 to 1 over 1.8s expo.out. The related H2 lines rise at "top 85%".

### Contact (`/contact`)
1. **Hero `c-hero`** (padding 109.5/24). Half split.
   - Left:
     - H1 75/67.5 (ls -3.375).
     - Lower down, a 15px intro line and a paragraph 11.25/15, max 272.
     - A "scroll down" chip 54x33, `#e5eef9`, radius 3, at the bottom-right of the column.
   - Right (x726, 690 wide): a 2-column card grid (340.5 each, gap 9) with three cards.
     - Card 1 blue `#0b5cff`, card 2 navy, card 3 ice `#e5eef9` spanning both columns.
     - Cards are 341x335, radius 3, padding 13.5. H2 18/20.7 (ls -0.36) at top; contact links 12.75 at bottom.
     - The ice card holds two action tiles 327x73 (`#d6e2f4`, radius 3, padding 9). Their arrows nudge on hover.
   - Mobile: cards stack at 358 wide; H1 64 (lines 44.8); card H2 22.
2. **Form `c-form`** (padding-top 144).
   - Left: H2 42/43.7 (ls -1.68) and a lede, max 259.
   - Form grid of 430 + 430, gap 9, starting at x=547. The "enquiry type" select spans the full width, followed by the textarea and consent.
   - Submit block 430x70, radius 4.5.
3. **Map** (shared).
4. **Footer and reveal** (no CTA band).
- **Motion:**
  - On load: the H1 rises (1.3s). The cards fade y40 (1.2s, stagger .08, delay .2). Intro text and the scroll chip fade y20 at delay .4.
  - Form: the H2 lines rise; fields fade y24 with stagger .04.
  - Map box: the clip-path opening described under the map section.

### Portfolio (`/portfolio`)
1. **Hero `tx`** (100vh). A full-bleed photo slideshow (6 slides) on navy.
   - At mid-height, a full-width 1px white hairline:
     - Above it: a mono "category · count" line at left and a "01 / 06" counter at right.
     - Below it, at right: small prev/next arrows.
   - H1 at bottom-left: 52.5/53.6, 2 lines. The last words of the H1 swap with each slide.
   - Two CTA blocks 320x70 at bottom-right: white with navy text, and blue.
   - Mobile: H1 34; the two blocks stack at full width (358x72).
2. **Numbers `nx`** (padding-top 72).
   - Kicker and a lede 33/45.5 (ls -0.82), max 675.
   - 4 stats, each with a top hairline: a number of about 27px that counts up, and a mono 9px label.
   - Mobile: 2x2; lede 24/33.
3. **Index `pf-index`** (padding 214.5/159).
   - Kicker and H2 66/67.3 (ls -2.64).
   - Text tabs: 25.5px; active is navy, the others at 30%. Each has a mono superscript count, and a pill underline slides between them.
   - A search field 337x36 with a magnifier at right.
   - Each group: kicker, H3 48/48, a mono meta line at right, and a hairline.
   - Product grid: 4 columns of 341, gap 9/30 (mobile: 2 columns of 175, gap 8/22).
   - Card:
     - Media 341x315, radius 4.5, `#e5eef9` with a gradient, and a mono chip at top-left.
     - Name 16.5/17.8 and a 10.5 brand/pack line.
     - Small bordered spec boxes: mono 6.75 label above a value.
     - Hover: a second shot (`img.card-hover`) fades in and settles to scale 1; the base shot scales 1.04 with a slight lift. See `states/portfolio-card-hover-desktop.png`.
   - Footer row: a mono "trade" label and a disclaimer.
4. **FAQ section, then the page-end stack.**
- **Motion:**
  - Slides change every 4.2s; a progress bar fills linearly.
    - The new image wipes up (`clip-path inset(100% 0 0 0)` to 0, scale 1.18 to 1.04, 1.5s expo.inOut), then keeps drifting to scale 1 over 6s.
    - The old image moves `yPercent -12`.
  - Swapped H1 words: outgoing words go `yPercent -110` (0.45s, power3.in, stagger .04); incoming words rise from 110 (1.1s, stagger .07).
  - On scroll, a scrubbed hero timeline runs.
  - Stat cells fade y40 (stagger .08) and the numbers count up.
  - The index H2 rises; filters fade in at "top 90%".

### Extra: FAQ page (`/faq`)
- **Layout:** `section.fq` with padding 130.5/159.
  - H1 76.5/83.4 and an intro 11.25/14 w500, max 305.
  - Body is 3 columns:
    - A sticky topic nav (`.fq-nav`, top 90, 211 wide). Links 13.5 w500; inactive at 45%; a dot marks the active topic.
    - A group H2 36/39.2 (456 wide).
    - The accordion (690 wide). Rows are 43 tall at the 1440 width, with the same question/answer styling as the shared FAQ section.
- **Mobile:** single column. H1 42; group H2 24.
- **Then:** the page-end stack. See `states/faq-page-open-desktop.png`.

### Extra: product detail (`/products/<slug>`)
1. **Split hero `pd-top`** (900 tall, grid 690 + 690, gap 36).
   - Left: a full-height product image tile with a gradient and a mono caption at the bottom.
   - Right:
     - A mono availability chip.
     - H1 42/45.4 (ls -1.68) and a description 12/16.4, max 360.
     - Spec chips: mono 8.25 label above a 15px mono value.
     - Two CTA blocks 341x73 (radius 3), light and blue.
   - Mobile: the image sits on top (366x420); the CTAs are 179x80 side by side.
2. **Body `pd-body`** (grid 666 + 690).
   - Left: a sticky index nav (`.pd-idx-l`, top 105) with numbered section links.
   - Right:
     - Section H2s 33/33.
     - Overview bullets.
     - A registration table (row grid 177 / 240 / 156 / 90 / 27 with a 27px link button).
     - Details key/value rows (222 + 456, with hairlines).
3. **Cards row:** a navy safety card (693x330, radius 3, padding 18) and a light "where to buy" card holding 212x84 white logo tiles.
4. **"Explore more":** H2 48/52.8 and 4 product cards (339 wide, media 339x367, radius 4.5).
5. **Previous/next product cards:** 693x105, 1px border, radius 3, padding 15.
6. **Footer and reveal.**

---

## 4. Patterns worth reusing (summary)
- The site scales fluidly with rem (vw-based) from 992 up, with a 16px root below that. This keeps desktop proportions identical at every width.
- One half-split grid (left text, right column of about 690) carries almost every section, so the vertical alignment stays consistent from page to page.
- Mono eyebrows sit over large, tight sans headlines; links and buttons stay small (10.5 to 13.5px).
- Large rectangular CTA blocks (320x70, label top-left, arrow bottom-right) are the main action; small 222x43 buttons are secondary.
- Pages are paced with a 900 to 1000px photo or video hero, white content sections, one deep-navy band, then the shared CTA band, rounded footer and fixed-photo reveal ending.
- Motion recipe:
  - Masked line-rise headlines and expo.out fade-ups that play once.
  - Scrubbed parallax only on large media.
  - Scroll-pinned storytelling on only one or two sections per page.
  - Every effect is disabled on phones and for reduced motion.
