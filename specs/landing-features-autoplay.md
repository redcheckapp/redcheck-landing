# Landing redesign, part 4; the features play on their own

## Context

Part 2 (`specs/landing-sections.md`) made Features an index from md up; four titles on the left, the chosen one's screenshot and text on the right, and a change only when someone chooses a title. Seen in the browser, the person finds it static; most visitors never click a title, so they only ever see SmartCheck AI. They want the features to go by on their own.

This amends part 2 on two points. The index now advances by itself, and the pen line under the chosen title becomes its progress, drawn left to right while that feature shows. Everything else in part 2 holds, and the hero's pen stays the page's only animation on load.

## Requirements

### Autoplay

- From md up, once the script has made the index, the features advance on their own every 7 seconds, in order, and after the last one go back to the first.
- It starts only when at least half of the index is on screen, and pauses when it leaves the screen or the browser tab is hidden; it resumes where it was when it comes back.
- It pauses while the pointer is over the index (titles or frame) or while focus is inside it, and resumes when they leave.
- It stops for good as soon as the person chooses a title, by click, tap or keys; from then on the index behaves exactly as in part 2.
- Under `prefers-reduced-motion` it never starts; the index behaves as in part 2, with the first feature chosen.
- On phones, and without the script, the four features stack as in part 2, with nothing moving.

### Progress

- The pen line under the chosen title (`.feature-pen`) is the progress. While autoplay runs it draws from left to right over the 7 seconds, with `stroke-dashoffset` in CSS, linear; it pauses with the autoplay (`animation-play-state`) and starts again from nothing on each new feature.
- Once autoplay stops, or when it never started, the line is drawn whole and static, as in part 2.
- No dots, counters, numbers or progress bar besides the pen line.

### The change of feature

- When autoplay changes the feature, the frame and text fade in over 200ms (opacity only, no slide or scale). A change the person makes is instant, as in part 2.
- The next feature's screenshot, in the page's language and theme, is fetched before its turn, so it never shows an empty frame.
- No `aria-live`; autoplay never moves focus and never scrolls the page.

### Pause control

- Under the four titles, a small text button "Pausar" / "Reanudar" ("Pause" / "Resume") in Atkinson 14px at 64%, sentence case, with no icon, so anyone can stop the motion without choosing a feature. It shows only while autoplay can run (md up, script on, no reduced motion), carries `data-es`/`data-en` for both its states, and is reachable by Tab.

### Docs

`AGENTS.md` gets a short note that Features plays on its own from md up, how it pauses and stops, and that `npm run check:features-autoplay` guards it.

### A check that measures it

`scripts/check-features-autoplay.mjs`, built like `check-hero-fit.mjs` (it serves `dist/` itself and uses Playwright's Chromium), opens the page at 1440 by 900, scrolls the index into view and fails if any of these does not hold. After 8 seconds the second title is selected. With the pointer over the index for 8 seconds the selection does not change. After clicking the third title and waiting 15 seconds the third is still selected. In a context with reduced motion, after 8 seconds in view the first is still selected. At 360 by 800 no title is a tab (the stack shows). `package.json` gets a `check:features-autoplay` script.

### Screenshots

The agent starts its own dev server and shoots `.screenshots/features-1440-light.png` and `.screenshots/features-1440-dark.png` with the Features band in view, then opens them and checks that the pen line shows partly drawn under the chosen title.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| copy | Copy rules still hold | `npm run check:copy` exits 0 |
| design-all | Every part 1 check still passes | `npm run check:design` exits 0 |
| hero-fit | The hero still fits the first screen | `npm run check:hero-fit` exits 0 |
| autoplay | Features advances, pauses, stops and respects reduced motion as above | `npm run check:features-autoplay` exits 0 |
| shots | The Features screenshots exist | `ls .screenshots/features-1440-light.png .screenshots/features-1440-dark.png` exits 0 |

## Out of scope

- The features' copy and screenshots, including the day history and routines images still pending from part 2.
- A carousel, swipe or autoplay on phones.
- Every other band, and `redcheck-frontend`.
