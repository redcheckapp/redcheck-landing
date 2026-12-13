# Landing redesign; the hero's strike through the middle of the words

## Context

The hero's first task is crossed out with two pen strokes, drawn word by word in an SVG one line tall (viewBox 56 units; `STRIKES` in `Hero.astro`, spec `specs/landing-base-hero.md`). The strokes sit at about 34 and 38 of 56, while the text's baseline is at about 43.5, so they run through the lower third of the letters. The person wants them a little higher, across the middle of the words.

## Requirements

- Both strokes move up 6 units; the first runs at about 28 of 56 and the second at about 32, keeping each curve's shape, width and timing.
- Nothing else in the hero changes; the check, the numbers, the rules and the fit (spec `specs/landing-hero-fit.md`).

## The checks

`scripts/check-design.mjs` adds the id `hero-strike-mid`; in `Hero.astro`, every y in the first stroke's curves is between 26 and 30, and every y in the second's between 30 and 34.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| strike | The strokes cross the middle of the words | `node scripts/check-design.mjs hero-strike-mid` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| hero-fit | The hero still fits the first screen | `npm run check:hero-fit` exits 0 |
| hero-phone | The hero still holds on phones | `npm run check:hero-phone` exits 0 |

## Out of scope

- The check mark and its place.
- How the strike is drawn and timed.
