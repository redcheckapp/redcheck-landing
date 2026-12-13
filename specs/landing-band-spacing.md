# Landing redesign; one vertical spacing for every band

## Context

Each band sets its own vertical padding, and most of them are far too generous; Problem has 176px above and below from md, HowItWorks and Story 160px, FinalCTA 144px. Only Features was tightened (spec `specs/landing-features-spacing.md`, 80px on phones and 96px from md), and the person approved it. The person wants the excess gone across the whole landing, with that one measure for every band.

## Requirements

- `global.css` defines three utilities for a band's vertical padding, the one place its value lives; `band-y` (top and bottom), `band-t` (top only) and `band-b` (bottom only), each 80px below 768px and 96px from 768px up.
- Problem, Features, Story and FinalCTA use `band-y` for their vertical padding instead of their own `py-*` classes.
- HowItWorks uses `band-t` on its header and `band-b` on its ruled paper, so the rules still reach the band's bottom edge; the gap between its intro and its steps is 48px on phones and 56px from md.
- On `/about` and `/connect`, the first band's top padding is the navbar's height plus the band's (112px on phones, 128px from md), and its bottom is `band-b`; every other band there uses `band-y`, or `band-t` and `band-b` where its content splits like the picker's paper.
- In the Story band, the closing line (spec `specs/landing-about-story-close.md`) sits 48px under the letter on phones and 64px from md, and its text 32px under its rule on phones and 40px from md.
- The footer's top padding is 64px; its bottom stays.
- The hero keeps its own sizing (spec `specs/landing-hero-fit.md`).
- Nothing else changes; type, colors, rules and the bands' order stay.

## The checks

`scripts/check-design.mjs` adds the id `band-spacing`.

- `src/styles/global.css` defines `band-y`, `band-t` and `band-b`.
- `Problem.astro`, `Features.astro`, `Story.astro` and `FinalCTA.astro` use `band-y`, and `HowItWorks.astro` uses `band-t` and `band-b`.
- None of those files, `Footer.astro`, `src/pages/about.astro` or `src/pages/connect.astro` has a `py-`, `pt-` or `pb-` class (with or without a breakpoint prefix) above 24, except `pt-28` and `md:pt-32` on the first band of the two pages.

The layout checks that measure these bands still pass.

`AGENTS.md`'s Bands bullet says every band uses these utilities, pointing to this spec.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| spacing | Every band uses the shared spacing | `node scripts/check-design.mjs band-spacing` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| copy | The copy rules hold | `npm run check:copy` exits 0 |
| features | The Features slides still lay out and play | `npm run check:features-autoplay` exits 0 |
| hiw | HowItWorks still draws | `npm run check:hiw-draw` exits 0 |
| story | The Story band still lays out | `npm run check:story` exits 0 |
| picker | The /connect picker still works | `npm run check:connect-picker` exits 0 |
| navbar | The navbar still fits | `npm run check:navbar` exits 0 |
| docs | The agent docs point to this spec | `grep -q specs/landing-band-spacing.md AGENTS.md` exits 0 |

## Out of scope

- The hero.
- Horizontal padding and the content width.
- Spacing inside a band other than the gaps named above.
