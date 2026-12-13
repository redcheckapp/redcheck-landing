# Landing redesign, part 10; the check without the grain

## Context

The hero's check and its two strike strokes share the `pen-ink` filter from `PenCheck.astro`. The filter displaces in the SVG's own units, and the check's 64 by 48 drawing is shown at almost twice that size, so on the check the grain doubles too and its edges look grainy and torn. The strike strokes, drawn near their own size, look like clean pen lines. The person wants the check to look like the strokes; same shape and thickness, plain edges.

## Requirements

- The check's path in `PenCheck.astro` no longer has the `pen-ink` class; its path, stroke width, caps, color and draw animation stay exactly as now.
- The strike strokes keep `pen-ink`, and the `INK` switch and its filter stay in `PenCheck.astro` for them.
- The comment at the top of `PenCheck.astro` says the check itself is plain and why.

### Docs

`AGENTS.md`'s "The pen" note says the check is plain and the ink is for the thin strokes.

### The checks

`scripts/check-design.mjs` adds the id `check-plain`; `PenCheck.astro`'s check path, the one with `d="M5 27`, has no `pen-ink` class.

### Screenshots

The agent shoots `.screenshots/hero-1440-light.png` and `.screenshots/hero-1440-dark.png` after the pen has drawn and checks the check's edges look like the strokes'.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| copy | Copy rules still hold | `npm run check:copy` exits 0 |
| check-plain | The check has no ink filter | `node scripts/check-design.mjs check-plain` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| hero-fit | The hero still fits the first screen | `npm run check:hero-fit` exits 0 |
| shots | The hero screenshots exist | `ls .screenshots/hero-1440-light.png .screenshots/hero-1440-dark.png` exits 0 |

## Out of scope

- The check's shape, size and timing.
- The strike strokes, the margin numbers and the features' pen line.
- `redcheck-frontend`'s login check; the path does not change, so the mirror holds.
