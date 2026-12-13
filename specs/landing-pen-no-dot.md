# Landing redesign, part 11; nothing of the pen before it draws

## Context

Every pen stroke (`pen-stroke` in `PenCheck.astro`) waits for its delay with `stroke-dashoffset` at 1, so no length of it shows. With round line caps the browser still paints the cap of that empty dash, so until each stroke starts, the hero shows a red dot where the check begins and a short mark at the start of each struck word. The person saw it on load; nothing of a stroke may show before it draws.

## Requirements

- A `pen-stroke` path is hidden (`visibility: hidden`) until its animation starts, and visible from its first frame to the end; the `pen-draw` keyframes set it visible at both ends, so the forwards fill keeps it shown.
- Under `prefers-reduced-motion` the strokes show at once, whole, as now.
- The timing, shape and thickness of every stroke stay as they are.

### Docs

`PenCheck.astro`'s comment on the draw animation says the stroke is hidden until it starts, and why.

### The checks

`scripts/check-design.mjs` adds the id `pen-no-dot`; in `PenCheck.astro` the `.pen-stroke` rule has `visibility: hidden`, the `pen-draw` keyframes have `visibility: visible`, and the reduced motion rule has `visibility: visible`.

`scripts/check-hero-fit.mjs` adds that, at 1440 by 900, 300ms after load (before the first strike starts at 1.1s) the check's path and every strike path have computed `visibility` hidden, and after its usual 2500ms wait they are visible.

### Screenshots

The agent shoots `.screenshots/hero-1440-dark.png` after the pen has drawn and checks the hero still looks as in part 10.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| copy | Copy rules still hold | `npm run check:copy` exits 0 |
| pen-no-dot | The strokes are hidden until they draw | `node scripts/check-design.mjs pen-no-dot` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| hero-fit | The hero fits, and shows no stroke before it draws | `npm run check:hero-fit` exits 0 |
| shots | The hero screenshot exists | `ls .screenshots/hero-1440-dark.png` exits 0 |

## Out of scope

- The pen's timing, its shapes and the ink.
- The features' pen line, which has its own animation.
