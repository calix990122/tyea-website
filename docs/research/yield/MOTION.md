# Motion on the TYEA site

How things move, and the rules that keep motion from hurting speed, reading or
access. The reference is novapharm.com.au (smooth scroll, text that rises out of
a mask, media that un-clips and settles, parallax, hover zooms and nudges).
Everything named here is already built; use it before writing new motion.

## Where it lives

| Piece | File | What it does |
|---|---|---|
| Smooth scroll | `motion/SmoothScroll.tsx` (Lenis) | Wheel scrolling glides with a long, weighted tail (lerp 0.075, about a second to settle). Touch, keyboard, anchors and find-in-page stay native. Off under reduced motion. Nested scrollers (carousels) scroll natively; add `data-lenis-prevent` to any other scrolling box. The instance is `window.__tyeaLenis` (the page transition locks it). |
| Reveal on scroll | `ui/RevealObserver.tsx` + `src/app/motion.css` | `data-reveal` on an element: it is marked `pending` below the fold, then `in` as it arrives. `data-reveal-fx` picks how (table below). `--reveal-delay` staggers siblings. |
| Words that rise | `motion/RevealWords.tsx` | Splits a heading into masked words (繁中: into words with `wordChunks`). Use inside an element with `data-reveal data-reveal-fx="mask"`. `SectionHeader` does this for every plain-text title. |
| Words that rise, inner pages | `inner/MaskWords.tsx` | `RevealWords` plus what the inner pages' copy needs: each 繁中 clause stays together on a line when there is room, a run in the other language keeps its `lang`, and a number with its unit ("15–20 分鐘") rises as one word. `chars` splits a display word into letters (YIELD on About). `headerTitle(text, lang)` gives `SectionHeader` a plain string (it rises word by word) or `ClauseLines` (it fades up) for a title that needs more. Headings and short figures only: every word is a box of its own. |
| Scroll-linked | `src/app/motion.css` (CSS scroll-driven animations) | Classes that follow the scroll position with no JavaScript. |
| Hover | `src/app/motion.css` | Classes for zoom, lift, underline and shine, on real pointers only. |
| Cursor | `motion/dom/cursor.ts`, `motion/CursorFx.tsx`, `motion/cursor.css` | The site's own cursor: a dot with a ring that grows over links, frames small controls (`data-cursor-snap`) and becomes a round label over cards (`data-cursor`), in the colour that reads on the surface under it (the 8.bit.money page gets a pixel cursor in its own colours). A press squeezes it and a click throws a few sparks. While the page scrolls under a still pointer, what is under it is looked up at most every 100 ms (a lookup forces a layout and a hit test), and once more 140 ms after the scroll stops; clicks, keys and the page transition still look in every frame. Also tilt, magnetic pull and spotlight, by data attribute. Mouse and trackpad only (the script isn't downloaded anywhere else); off under reduced motion and forced colours. The normal pointer shows over text fields and the video player, and whenever the page can't tell where the pointer is (also on a page brought back by Back, until the pointer moves). During a page transition its ring turns into a small spinner (`transition.css`). |
| Load-in | `inner/RiseTitle.tsx` (`RiseTitle`, `FadeUp`), `home/a/hero.module.css` | Hero lines rise, hero media settles. CSS only, before hydration. |
| Layered depth | `motion/dom/depth.ts`, `motion/Depth.tsx` | `data-lag="0.1"`: the element trails the page's glide and catches up in about that many seconds (the trail eases toward lag × 300px, at most 6% of the screen; `data-lag-max` sets px); a jump, and the scroll the browser puts back as a page arrives (back, forward), are not trailed. `data-speed="0.9"`: it moves at 90% of the scroll speed (parallax), in place when centred; one on the first screen starts in place and keeps to the page until centred (no jump on load or when a page arrives); on a page that opens part-way down (a reload, a link to a section), painted before the script runs, every layer waits a beat (0.15 s) and then eases into its offset over 0.9 s instead of jumping there; `data-speed-hold` asks the same of any layer, so it only ever sinks in its frame (for art with a label above it). A slower layer drifts at most (1 − speed) × half a screen while its frame's edge is in view: give it that much room (a taller box or a scale) and clip the frame with `overflow: clip`. Moves `translate` only (with `will-change` and `overflow-anchor: none`, so a reload comes back to the same place), through a paused Web Animation per layer whose time a frame loop sets, only while something moves and only for the layers within a screen of the screen; never by writing the style (Chrome rebuilds its list of composited layers in every frame a script writes a translate), and not on a scroll-linked `ScrollTimeline` (Chrome runs one whose element is far off screen on the main thread, with the same rebuild, in every frame the page scrolls). That animation is the layer's own (it shows in `getAnimations()`): never put a layer on an element that an `fx-*` class, a reveal, a hover lift, a Tailwind `translate-*`/`scale-*`, `data-magnetic` or `data-tilt` also moves (use a wrapper). Mouse and trackpad only; off under reduced motion and where the browser cannot animate `translate`. Where: big media and background art slower — the TYEA home globe (0.88), the series cards' panel ground on the home page and About (0.9, a taller box drawn to match), the 8.bit.money hero sky (0.9; its stars and far city also drift by CSS, the coin rises), the Schools hero's question rows (0.95), the About founder mark on its plate (0.93), the "EP n" art of the Coming soon card (0.95; /yield/, Episodes, For Guests) and the handle of the Follow card (0.96; Episodes), both held until centred so they never rise toward the label above them; small details trailing — section headings (0.1, SectionHeader, 8.bit.money's two section heads, Contact's email guide), card pairs (0.12–0.28, ClosingCta, EpisodeNav), episode takeaway numbers (0.12, at most 16px). Body text stays rigid. |
| Page transition | `motion/dom/transition.ts`, `motion/PageTransition.tsx`, `motion/PageTransitionBoot.tsx`, `src/app/transition.css` | A click on a link to another page lowers a sheet with the page's name on it (espresso; for 8.bit.money the night sky, in steps), the router navigates under it, and the sheet lifts as the new page's load-in plays. Phases on `<html data-pt>`: `cover`, `hold`, `reveal`, and `arrive` for a full page load (a switch of language) that opens covered. Skips modified clicks, new tabs, downloads, other sites, the page you are on and `[data-no-transition]`. Off under reduced motion and without JavaScript. |
| Video | `motion/dom/video.ts`, `ui/VideoScope.tsx`, `ui/video.css` | `data-video="view"`: a muted loop that plays while a quarter of it is on screen, with a Pause / Play button (`data-video-toggle`) and a click on the film (no page uses it now; YIELD's opening titles are a scrub scene, next row). `data-video="hover"`: a silent preview over a card that plays while the card is hovered or has keyboard focus; on phones, with `data-video-touch="visible"`, only the card most in view, taking turns, one loop each per visit to the strip (8.bit.money). `data-video="full"`: a reel with sound behind a `data-video-start` button, one at a time; on phones it opens full screen. Nothing downloads before it plays (`preload="none"`, `data-src`). Loops pause off screen, in a hidden tab, under the page transition and inside `[data-paused="true"]`. Under reduced motion or Data Saver no loop starts by itself, and a film the visitor starts plays once. Without JavaScript: a plain `<video controls preload="none">` with its poster. |
| Globe | `motion/dom/globe.ts`, `tyea/HeroGlobe.tsx`, `tyea/globe.css` | The home hero's dotted globe, centred on Taiwan (its dot is the screen's accent). Loaded once the browser is idle; it fades in after the page transition, turns by itself (one turn in 100 s), by drag or sideways swipe, and by arrow keys once focused (Home goes back to Taiwan, so does a double click); a Pause button stops it. Its dots and edge part around the hero's words. It draws only while on screen and not covered by the menu or the transition sheet, 30 frames a second when idle (between idle frames it sleeps on a timer instead of asking for every frame and skipping half, so the browser's frame pipeline is not woken at 60 Hz; the canvas is created `desynchronized`, so a draw does not force a main-thread commit of the page). No globe without JavaScript or under forced colours; under reduced motion it stands still. The land dots are `src/content/globe-land.json` (`npm run globe` regenerates them). | Pins (`data-globe-places`, from `src/content/globe-places.ts`) mark the places TYEA's videos mention: each is a real button that follows its place, hidden on the far side; pressing one fires `tyea:globe-open`.
| Close-up view of a place | `motion/dom/journey.ts`, `motion/dom/approach.ts`, `tyea/GlobeJourney.tsx`, `tyea/journey.module.css` | Opened by a globe pin, with no stop between steps. The moment the pin is pressed the hero's globe starts gliding to the middle of the screen and growing a little while the hero's words slide off to the left (`motion/dom/approach.ts`, 0.85 s; `html[data-globe-hold]` keeps the globe still and hides its Pause button and pin rings), and at the same moment soft clouds and two fog banks sweep in from both sides (`data-phase="gather"`, 0.7 s). While they cover the screen (680 ms in) the view fills in underneath: a modal `<dialog>`, rendered into `<body>` (a portal, so no transform on the hero can move it) with `overflow: clip`, its close button focused with `preventScroll` (focusing the off-screen panel used to scroll the dialog sideways and push the globe off centre). The clouds then part to both sides to reveal its canvas globe, which takes over from the hero's at the same size and place, turns to the place and dives in (2.2 s), then settles large on the left (on top on phones) with the finer land map (`globe-land-fine.json`, `npm run globe`) once it is big. The panel slides in from the right (from below on phones) only after that, with the moments; another place, from the panel or its pin on the big globe, is a shorter hop. Escape closes it; focus goes back to the pin; `html[data-journey]` holds the page still and rests the hero's globe; everything glides back after it closes. The YouTube player loads only on Play. The view's code loads on hover or focus of the globe, or while the browser is idle, so a press never waits for it; the fine map loads while idle. Clouds are CSS gradients, no blur filter (a filter on layers this size drops frames). Reduced motion: no glide, flight, clouds or slides; the view simply opens on the place. |
| Opening | `motion/dom/intro.ts`, `tyea/OpeningIntro.tsx`, `motion/OpeningBoot.tsx`, `tyea/intro.css` | Plays every time the home page (English or 繁中) opens: on every full load and reload, and on every move back to it from another page (then it fades in over the page-change sheet). Not after a switch of language (EN / 中) to the other home page: the link leaves a note in sessionStorage (`INTRO_SKIP_KEY`, honoured for 15 s, read once). A boot script in `<body>` sets `html[data-intro]` and `window.__tyeaIntroBoot` before anything paints: an off-white screen with the logo's "e" alone, drawn as a plain "c" (its outer band only, the slots filled, the crossbar left out; none of the "a" shows). It opens into the e itself while the objects set into their slots. Three orange drops fly in from beyond the screen's corners with droplets behind them (a goo filter melts them together), spin round the e like a loading ring for about a second, peel off into its slots and set into a book, a pencil and a smaller book; those then fade straight into the three bars. Then "ty" grows out of the e's left side and "a" out of its right, and the whole word glides into the hero's logo (`[data-intro-target]`) while the screen clears (about 7 s in all, eased so nothing snaps). The page's own load-in animations and the scroll wait for it. A click, a key, the wheel or a touch skips to the landing. If the script never runs, the boot script clears the screen after 6 s. No opening without JavaScript, under reduced motion or forced colours; it never replays on hover. |
| Film scrub | `motion/dom/scrub.ts`, `home/a/FilmScrub.tsx`, `home/FilmBand.tsx`, `home/a/film.module.css`, `.y-masthead` rules in `globals.css` | YIELD's opening titles, right after the hero, as a full-screen scroll-scrubbed pinned scene: the section is 700svh tall (CSS, from the first paint: `scripting: enabled`, motion allowed, a screen at least 28rem tall), its stage sticks to the screen at 100vw × 100svh and the page's scroll is the film's clock: down plays it forward frame by frame, up plays it backward. The whole film is shown (`object-fit: contain`, never cropped: its words run close to the edges) on the film's own cream (`#fefbe9`), so a 16:10 laptop or a phone gets cream bands instead of cut-off words. The controller maps the section's scroll progress (the first 3% and last 4% hold the first and last frame) to a target time and the film follows it with inertia: a critically damped spring (Unity's SmoothDamp form, smooth time `FOLLOW` = 0.4 s, no overshoot; the page itself already glides with Lenis), so a flick keeps gliding and stops softly. It shows whole frames only (`FPS` = 30) and seeks only when the frame changes, never while the last seek is unfinished (`seeking` / `seeked`), so seeks never queue. Writes `--scrub` (0 → 1) for the scroll hint (a cream plate over the bottom of the screen, fades out in the first 4%) and a 3px meter below it. **Header:** while the scene's top edge is at or above the masthead's bottom and its bottom edge is still below it, the script sets `data-film-pinned` on `<html>` and `globals.css` slides the whole `.y-masthead` up out of view (it keeps its box and the spacer holds its place: no layout shift); it slides back when the scene has all but scrolled past, and when scrolling up above it. Keyboard focus moving into the header (`:focus-visible`, so a mouse click does not) shows it at once. The film is `yield-opening-scrub.mp4` (1920 wide, 6.4 MB, H.264 `-g 6 -bf 0 -crf 20`, SSIM 0.9985 against the master) and `yield-opening-scrub-1280.mp4` (phones, up to 40rem, 3.7 MB), no sound; the earlier 1280 wide all-intra file looked soft and blotchy next to the master, this one is as sharp as the master itself. Named only when the band is within a screen and a half of the screen; the frame loop runs only within a screen of it and sleeps once the film has caught up. Touch scrolls natively and the film follows (phones scrub too). A file that errors falls back to the plain film. **Fallback (`data-scrub-state="play"`)**: reduced motion, Data Saver (`saveData`), a short landscape screen or a scrub file that will not play: the band is not tall and the header stays (Data Saver and a failed file unpin it when the script knows, the others from the first paint), the poster waits for a Play button (and a click on the film), the film plays once from the poster's frame and a Pause button stops it (WCAG 2.2.2). Without JavaScript: a plain `<video controls preload="none" poster>` of the 1280 / 640 files, not tall, nothing downloads until play. The visible "The opening" label is gone: the section is named by a visually hidden heading and the film's description is a visually hidden caption. |
| Scroll scenes | `ui/useScrollProgress.ts`, `inner/ScrollVar.tsx`, `inner/LitText.tsx`, `inner/StackedCards.tsx`, `ui/scrollFrame.ts` | Pinned sections and values written as CSS variables (`--progress`, `--p`, `--lit`, `--under`). They share one scroll listener and one frame (`trackScroll` in `ui/scrollFrame.ts`): an element is only measured while it is within a screen of the viewport (and once more as it leaves, so the variable rests at its end value), every measurement of a frame comes before every write, and a value that did not change is not written. Write a new one with `trackScroll`, never with a scroll listener and a `getBoundingClientRect` of its own. A variable that changes in every frame of a scroll must not be written on a tall wrapper if only one element reads it: an inheriting custom property restyles every element below it in every frame (the process dial writes `--yb-dial` on its ring, through `useScrollProgress`'s `to`, and the registered property does not inherit). |

## Shared pieces that already move

| Piece | File | Motion |
|---|---|---|
| Menu | `chrome/SiteHeader.tsx`, `chrome/chrome.module.css` | Opens as a curtain that drops with a curved bottom edge (1s, `--ease-in-out-expo`); on touch screens it grows as a circle from the menu button. Links rise out of masks one by one, the side column fades up after them, and hovering a link dims the others. Closing plays the curtain back (0.8s) while the content lifts away; the menu is `inert` while it closes. A page that comes back from the back/forward cache (Back after the menu's language switch) comes back with the menu closed, at once, and scrollable. Reduced motion: it just appears. |
| Footer | `chrome/SiteFooter.tsx` | Columns stagger in; the big TYEA wordmark rises out of the bottom edge as it scrolls into view (scroll-linked). |
| Carousels | `ui/Carousel.tsx`, `home/a/rail.module.css` | The rails' slides come in from the right, 40ms apart, each clipped by its slot while it moves (`.reveal` on a wrapper, `.slide` and `.clip`). With a mouse, the row can be dragged; on release it glides to the nearest slide, and a drag never counts as a click. Touch keeps native scrolling. |
| Tabs | `ui/Tabs.tsx`, `ui/tabs.module.css` | The dark fill slides to the tab you pick and the new panel fades up, only after someone picks a tab. |
| Closing band | `sections/ClosingCta.tsx` | The band grows from an inset box (`fx-expand`), the heading rises word by word (繁中: clause by clause), the two cards follow. |
| Section titles | `ui/SectionHeader.tsx` | Every plain-text title rises word by word. |
| Card buttons | `ui/primitives.tsx` (`CardCta`) | The wipe fills the card on hover and focus, and its arrow leans toward the pointer (a 44px `data-magnetic` box). |

## The inner pages (About, Guests, Schools, Contact)

- **Hero exit.** As the hero leaves, its text lifts and dims (`.fx-hero-out`)
  and any cards in it lift without dimming. The motion follows the hero's own
  view timeline (`.heroScene` in `inner/inner.module.css`) and starts once a
  quarter of the hero has gone, so a short scroll leaves it alone. The Guests
  dial turns back 40° and, from `lg`, lags behind the page.
- **Load-ins.** Schools' question rows glide in from the side they drift to;
  Contact's tiles rise one after another (on phones, the tiles below the first
  screen reveal as they scroll in). Translate only, so nothing above the fold
  fades.
- **Titles and figures.** Section titles rise word by word (`MaskWords`); About's
  facts rise out of masks one after another, YIELD rises letter by letter.
- **Lists.** Accordion rows, FAQ rows, steps and chips stagger in; the `+` box
  fills and turns 90° on hover and while its summary has keyboard focus. About's
  story slides in from the left on phones; the orange line behind "Why TYEA exists" is
  wiped in by two layers sliding against each other (a transform the compositor
  runs, 2.6 s, so it draws smoothly instead of jumping to the end); from `lg` the pinned timeline marks
  its items `done` as it passes them.
- **Pictures and cards.** The founder plate opens from an inset while the logo
  settles (`"clip zoom"`), and leans toward the pointer with a glare (`data-tilt`
  on a wrapper). Guests' episode thumbnail opens the same way.
- **Pointer.** Topic tiles and Contact's tiles and email box get a soft light in
  their own tone (`data-spotlight`); tile arrows and the "jump to guide" chip
  lean toward the pointer (`data-magnetic`). Link rows on Schools wipe a tint in
  under the row and point their arrow out, with the same look on keyboard focus.

## Reveal variants (`data-reveal-fx`)

| Value | Use for | Effect |
|---|---|---|
| (none) | paragraphs, small blocks | fade up 28px |
| `mask` | headings (with `RevealWords`) | each word rises out of its own mask |
| `clip` | media boxes, dark panels | opens from a rounded inset (`--clip-x`, `--clip-y`, `--clip-r`) |
| `zoom` | a box with an `img`/`video`/`.fx-zoom-target` inside | the picture settles from 1.18 to 1; combine: `"clip zoom"` |
| `left` / `right` | side-by-side columns | slide in from the side; one near the page's edge starts past the screen, so its full-width section gets `overflow-x-clip` (Schools, the Shorts on Episodes and on episode pages), or the page is briefly wider than the screen |
| `scale` | cards | grow from 0.94 |
| `line` | hairlines, rules | draw from the left |
| `stagger` | lists and grids (on the parent) | children come in one by one (up to 12 steps of 75ms), from 1.75rem below or from `--stagger-x` / `--stagger-y` |
| `pop` | 8.bit.money only | hard steps, like a sprite |

## Scroll-linked classes

| Class | Effect | Knobs |
|---|---|---|
| `.fx-parallax` | picture moves slower than the page inside its frame (the frame needs `overflow: clip`, see below) | `--parallax` (8%), `--parallax-scale` (1.18) |
| `.fx-drift` | element drifts against the scroll | `--drift` (3rem) |
| `.fx-hero-out` | hero content lifts and dims as it leaves | `--hero-out` (-18%), `--hero-out-opacity` (0.15), `--hero-out-range` (`exit 0% exit 100%`) |
| `.fx-expand` | a full-width block grows from an inset box as it arrives; no clip stays once open | `--expand-x` (4%, never more than the gutter), `--expand-r` (28px) |
| `.fx-marquee` | a wide row of text slides sideways | `--marquee-from` (0%), `--marquee-to` (-30%) |
| `.fx-spin` | turns as it crosses the screen | `--spin` (180deg) |
| `.fx-progress` | a bar that fills as the page is read | |

They animate the `translate`, `rotate`, `opacity` or `clip-path` properties, so
they combine with `transform`-based reveals and hovers. Browsers without
scroll-driven animations (Firefox today) show the resting layout.

Everything the scroll moves carries `overflow-anchor: none` while it moves
(these classes; the scroll-driven animations in the CSS modules: the footer
wordmark, the guests dial, the episode hero picture, 8.bit.money's sky, coin
and hero text; About's hero art, moved by ScrollVar; the depth layers), and
so does everything a load-in moves (the YIELD hero's lines and pictures). A
reload puts the page back by an element it saved as the anchor, but it does
so while the page loads, with the scroll effects still at the top of the page
and the load-ins starting again, so such an element sits elsewhere than when
the page was left: the page landed off by its move, up to a few hundred
pixels. A new animation that moves its element on scroll or on load needs the
same.

**Clip with `overflow: clip`, never `overflow: hidden`.** These follow the
nearest scroll container, and a box with `overflow: hidden` (or
`overflow-x: hidden`) is one, even without a scrollbar: inside it the effect
follows a box that never scrolls and sits still. Use Tailwind's `overflow-clip`
on frames, bands and the footer. `motion.css` switches a frame to `clip` when
one of these classes sits directly inside it and the frame uses the Tailwind
utility; anything else has to do it itself.

## Hover and cursor

- `.fx-zoom` on a picture: it zooms (`--zoom`, 1.06) when its link, button or
  `.fx-hover` parent is hovered. Uses the `scale` property.
- `.fx-lift` on a card: lifts 6px with a soft shadow.
- `.fx-underline` on text in a link: the underline draws in from the left.
- `.fx-shine` on a box: a light sweeps across once.
- `data-tilt="6"`: the card leans toward the pointer (max degrees). Add a
  `.fx-glare` child (absolutely positioned) for a highlight. Never on an element
  that also has `data-reveal`: put the reveal on a wrapper.
- `data-magnetic="0.3"`: pulled toward the pointer, at most 10px (`data-magnetic-max` sets another cap). Uses `translate`, so put it on a box of its own (a 44px box around an arrow icon keeps the tap target and the layout: `-m-[11px] grid size-11 place-items-center`).
- `data-spotlight`: a soft light under the pointer, drawn behind the content
  (uses `::before`, so not on `.y-wipe` buttons, which use it too).
- `data-cursor="Watch"`: the cursor becomes a round label over the element.
  Put the label text in the copy files (both languages). The disc keeps one
  colour across the element: cream with a shadow if it holds a picture,
  otherwise the colour that reads on its middle.
- `data-cursor-tone` on any element sets the cursor's colour inside it:
  `light` (cream, for dark surfaces), `dark`, `media` (cream with a shadow) or
  `px` (the 8.bit.money pixel cursor). A canvas, video or picture of 120 × 80 px
  or more counts as a picture, so a transparent canvas on a cream band needs
  `dark` (the home globe has it).
- `data-cursor-snap`: on a small control (an icon button, the language
  switch), the ring becomes a frame around it. An optional number sets the
  gap in px (default 6, 4 on 8.bit.money).

Tailwind's own `hover:` and `group-hover:` utilities are fine too: in Tailwind 4
`scale-*` and `translate-*` set the `scale` and `translate` properties.

## Rules

1. **Nothing is hidden without JavaScript.** Only RevealObserver marks things
   `pending`; server HTML is always visible.
2. **Never fade the largest element above the fold.** Hero headlines and hero
   pictures animate `transform` only (text at opacity 0 is not "painted", which
   delays Largest Contentful Paint). RevealObserver already skips anything in the
   first screen.
3. **No layout shift.** Animate `transform`, `translate`, `scale`, `rotate`,
   `opacity`, `clip-path`. Never width, height, margins or top/left of things in
   the flow. A scene that React pins once it runs (About's timeline, the
   YIELD page's dial) has its pinned height in the page from the start
   (`@media (scripting: enabled)` plus the scene's own conditions), so nothing
   below it moves when React runs, and a reload, whose scroll restore comes
   before that, lands where it was.
4. **Reduced motion shows the finished state.** Put every animation inside
   `@media (prefers-reduced-motion: no-preference)` or rely on the global rule in
   `globals.css`. Smooth scroll, cursor effects and reveals turn themselves off.
5. **Focus is never hidden or moving.** Revealed blocks become visible the moment
   something inside gets keyboard focus. Do not put `clip-path` that stays on
   after an animation around focusable things (the variants above remove theirs).
6. **Nothing loops for more than five seconds without a way to stop it**
   (WCAG 2.2.2). Scroll-linked motion is fine (the reader drives it). The
   8.bit.money page's loops stop with its Pause button.
7. **Hover is a bonus.** Every hover effect has a `:focus-visible` twin where it
   carries meaning, and nothing needs hover to work. Tap targets stay 44px+.
8. **Keep it quiet.** One strong move per section (a masked title, a clipped
   picture), small ones for the rest. Durations 0.6–1.6s, `--ease-out-expo` for
   entrances, `--ease-roll` for hovers. Steps only on 8.bit.money.
9. **A page's load-in waits for the page transition.** While the sheet covers
   the screen (`html[data-pt]` is `cover`, `hold` or `arrive`), every CSS
   animation inside `<main>` is paused, and RevealObserver holds the first
   screen until the `tyea:pt-reveal` event. So build load-ins as CSS
   animations inside `<main>`; JavaScript-driven ones should start on that
   event when `data-pt` is set.
10. **Phones get the same story with less travel.** Keep distances in rem/%, so
   they scale down; turn off pinned scenes that need a tall screen.
