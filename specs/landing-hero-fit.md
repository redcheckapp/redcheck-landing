# Landing redesign, part 3; the hero fits the screen

## Context

Part 1 (`specs/landing-base-hero.md`) sized the hero by width only. The headline grows to 144px and wraps to three lines, the paper's rules are a fixed 56px, and the top padding is fixed too, so the hero is about 1250px tall at any desktop size. On a 1440 by 900 screen the list on the ruled paper falls almost entirely below the fold, and the pen corrects a task nobody sees. The person saw it cut off at full screen and chose to keep one column and scale the hero with the screen's height, accepting a smaller headline on short screens.

## Requirements

### The hero fills the first screen

- From `lg` up (1024px wide and more), the hero is at least `100svh` tall and everything in it fits inside the first screen; the navbar, the headline, the line under it, the calls to action and the whole ruled paper with its three rows and the pen's check. The paper ends at the bottom of the screen, so the next band starts right at the fold.
- This holds at 1024 by 768, 1280 by 720, 1366 by 768, 1440 by 900, 1536 by 864, 1920 by 1080 and 2560 by 1440, in both languages.
- Below `lg`, and on screens shorter than 640px, the hero keeps today's layout and scrolls as it does now.

### What scales and how far

- The headline's size takes the smaller of a width term and a height term (`min()` inside its `clamp()`), never above 144px and never below 72px, part 1's limits. It keeps `max-w-[12ch]`, `text-balance`, weight 600 and line height 0.95.
- The paper's rule spacing (`--rule`) scales with the height too, between 40px and 56px from `lg` up. The tasks' font size stays tied to it (40px at a 56px rule), so the text still sits on a rule; the rule tile gets a `viewBox` and `preserveAspectRatio="none"` so its line stays at the same fraction of `--rule` (45 of 56), and the margin numbers, the day's offset and the check are sized from `--rule`, not in fixed pixels.
- The top padding, the gaps between headline, line, buttons and paper, and the paper's own padding scale down with the height as well, with the navbar's height as the floor of the top padding.
- The pen's timing, the strike, the check and the reduced motion behavior do not change.

### A check that measures it

`scripts/check-hero-fit.mjs` builds nothing; it serves `dist/` with `astro preview` on a free port, opens it in Playwright's Chromium at every size above, once in Spanish and once in English (by clicking `#lang-toggle`), waits for the pen to finish, and fails if the hero's paper or the check ends below the viewport, if the headline is under 72px or the tasks under 28px, or if the hero is shorter than the viewport. It prints one line per failure, stops the preview server and exits 0 or 1. `playwright` becomes a dev dependency for it, and `package.json` gets a `check:hero-fit` script.

### Screenshots

As in part 2, nothing is done until it has been seen. The agent starts its own dev server and shoots `.screenshots/hero-1440x900-light.png`, `.screenshots/hero-1440x900-dark.png`, `.screenshots/hero-1280x720-light.png` and `.screenshots/hero-1920x1080-light.png` at exactly those viewport sizes (not full page), plus the four full page shots part 2 asks for, then opens them and checks that the paper sits at the fold and every task line rests on a rule.

### Docs

`AGENTS.md`'s note on the hero's paper says the rule spacing now scales with the screen's height from `lg` up and that `npm run check:hero-fit` guards it.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| copy | Copy rules still hold | `npm run check:copy` exits 0 |
| design-all | Every part 1 check still passes | `npm run check:design` exits 0 |
| hero-fit | The hero fits the first screen at every size and language listed | `npm run check:hero-fit` exits 0 |
| shots | The hero screenshots exist | `ls .screenshots/hero-1440x900-light.png .screenshots/hero-1440x900-dark.png .screenshots/hero-1280x720-light.png .screenshots/hero-1920x1080-light.png` exits 0 |

## Out of scope

- The hero's copy, its pen sequence and the two column layout the person turned down.
- Phones and tablets below `lg`, and every band below the hero.
- The pending items of part 2 (English review, the day history screenshots, the routines screenshot).
- `redcheck-frontend`.
