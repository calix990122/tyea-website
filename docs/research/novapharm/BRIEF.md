# Reference brief: novapharm.com.au (layout, structure and motion only)

NovaPharm is a **reference for structure and motion**, not a site to copy. YIELD by TYEA keeps its own brand: cream, espresso, terracotta and sage; Space Grotesk, Inter and Noto Sans TC; its own logo, words and episode thumbnails. Nothing from NovaPharm (logo, copy, photos, video, product names, palette) is used.

Captured 10 Dec 2026 with Playwright Chromium at 1440×900 and 390×844.
- Home: `desktop-*.png`, `mobile-*.png`, `header-snippet.html`, `faq-snippet.html`, `desktop-info.json`.
- Inner pages, the menu and interaction states: `inner/` (measured values in `inner/NOTES.md`).

## What makes it feel the way it does
- **Type:** big, tight-tracked sans headlines (−0.02 to −0.045em, line-height 0.9–1.1), small uppercase mono labels and counters ("01 / 06"), and small links and buttons. YIELD keeps this rhythm with Space Grotesk Bold headlines and `.y-label` (Space Grotesk 600, uppercase, tracked) in place of the mono face.
- **Grid:** near full-bleed with a ~24px gutter. Most sections split in half, with the left text at the gutter and the right column starting just past the middle. Card grids are 4/3/2 columns with 9–15px gaps. Hairlines are 1px. Radii are 3–4.5px.
- **CTA vocabulary:** big rectangular CTA blocks (label top-left, arrow bottom-right, 320×70), small rectangular buttons, a fill-wipe hover rising from the bottom, labels rolling up on hover, an arrow nudge, and image zoom (1.035–1.06) on cards.
- **Pacing:** a photo hero, white sections, one deep-colour pinned band, white sections again, then the page end. The page end is a CTA band, a dark footer and a fixed-photo reveal.
- **Motion:** headline lines rising behind masks, expo-out fade-ups that play once, scrubbed parallax on big media only, and scroll-pinned storytelling on one or two sections per page. All of it is off on phones and for reduced motion.

## Home section order (reference) and its YIELD counterpart
| # | Reference | YIELD |
|---|---|---|
| 0 | Announcement strip, logo, centred pill nav, solid Contact button, 3×3-dots menu | Same chrome, with an espresso announcement bar for the newest episode, an EN/中 switch, and a full-screen espresso menu |
| 1 | Full-bleed photo hero: h1 bottom-left, CTA card bottom-right | Cream hero: YIELD wordmark and both taglines, the latest-episode thumbnail as the picture, and a terracotta "Watch the latest episode" CTA card |
| 2 | Pinned blue scene: a circle draws, words light up, three nodes | Pinned espresso "Why YIELD" scene: the problem and mission light up word by word around a drawn circle with three nodes |
| 3 | Portfolio carousel with counter, progress bar and a CTA | Episodes carousel (cards plus a "Coming soon" card) |
| 4 | Photo and big-number grid | Short cover and real-fact grid (counts come from the data only) |
| 5 | Ruled "Prescription Medicines" table with a count and "+" rows | Topics table: covered or planned, with "+" rows |
| 6 | Pinned dial "001–005" around a rotating product | Pinned "How an episode is made" dial, 001–005 |
| 7 | Partner logo tiles with one solid tile | Platform tiles (YouTube, Instagram, TikTok, Threads), an 8.bit.money tile and one solid "Subscribe" tile |
| 8 | "Latest News" rail with square arrows | Shorts rail |
| 9 | Two support cards, light and dark | "Be a guest" (light) and "Bring YIELD to your school" (dark) |
| 10 | FAQ: tabs and a "+" accordion | FAQ tabs: Watching, Guests, Schools |
| 11 | Full-bleed photo CTA band, then the footer | Sand closing band with one terracotta card, then the espresso footer with a giant "YIELD" |

Inner-page counterparts:
- News index → Episodes.
- Article and product detail → the episode page.
- About → About.
- Partners and Career → For Guests.
- Patients → For Schools.
- Contact → Contact.

The full spec for the builders is `docs/research/yield/BUILD-SPEC.md`.

## Deliberate differences
- **Smooth scroll on wheels only.** Like NovaPharm, the site uses Lenis, but only for mouse wheels and trackpads: touch, keyboard, anchors and find-in-page stay native, and it is off under reduced motion. Scroll-linked effects use CSS scroll-driven animations, and pinned scenes a small rAF progress hook, instead of a JavaScript animation library (see `docs/research/yield/MOTION.md`).
- **No photos except episode thumbnails and Short covers**, as the brief requires. Typographic and graphic treatments replace the photo heroes.
- **One terracotta accent per screen.** NovaPharm uses its blue freely; YIELD doesn't.
- **No forms or backend.** Contact is by email, with an optional Google Form link.
