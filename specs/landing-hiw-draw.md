# Landing redesign; HowItWorks draws itself

## Context

The "Sin curva de aprendizaje." band (`HowItWorks.astro`, spec `specs/landing-sections.md`) shows its three handwritten numbers still and in the text color. The person wants them in boli, drawn by the pen when the band comes into view, and two curved arrows in hecho leading from step 1 to 2 and from 2 to 3, so the band reads as one sequence.

## Requirements

### The numbers

- The three digits keep the hero's paths and their place, and their stroke is boli (`text-boli`, `stroke="currentColor"`), in both themes.
- They are drawn with the shared `pen-stroke` animation (`pathLength="1"`), each over 0.22s, as in the hero and /connect. Before a stroke starts it is hidden, so nothing shows ahead of the pen.

### The arrows

- From md up, two arrows in hecho (`text-hecho`), one from just right of digit 1 to just left of digit 2, one from digit 2 to digit 3. Each is a hand-drawn curve bowing upwards inside the two rules above the titles, with a short open arrowhead at its end; stroke 2 to 2.5px, round caps, the same hand as the digits.
- They never cover a title or a text, and they span the column gap at every width from md up (the SVG stretches with the column, the arrowhead keeps its size).
- On phones the steps stack and the arrows are not shown.

### The drawing

- The first time at least 40% of the steps' list is in view, the pen draws in order digit 1, arrow 1, digit 2, arrow 2, digit 3, each stroke starting 0.18s after the previous one ends; each arrow draws its curve, then its head. It plays once per page load.
- Under `prefers-reduced-motion`, or without the script, everything shows drawn at once.
- The comment at the top of `HowItWorks.astro` says the numbers are drawn and why the arrows are there, instead of "nothing here moves".

### The checks

`scripts/check-design.mjs` adds the id `hiw-draw`; `HowItWorks.astro` has the three digit paths with `text-boli`, two `hiw-arrow` SVGs with `text-hecho`, every stroke with `pathLength="1"`, and an `IntersectionObserver`.

A new `scripts/check-hiw-draw.mjs` (run as `npm run check:hiw-draw`, after a build), at 1440 by 900 and 360 by 800;

- before the band is scrolled into view, no digit or arrow stroke is visible;
- 3s after scrolling to it, the three digits are visible with stroke `rgb(204, 34, 41)`, and at 1440 the two arrows are visible with stroke `rgb(0, 184, 124)`;
- at 360 the arrows are not displayed;
- with reduced motion emulated, everything is visible without scrolling.

### Screenshots

The agent shoots `.screenshots/hiw-1440-light.png`, `.screenshots/hiw-1440-dark.png` and `.screenshots/hiw-360-light.png` after the drawing ends and checks the arrows look hand-drawn and touch nothing.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| copy | Copy rules still hold | `npm run check:copy` exits 0 |
| hiw-draw | The digits, arrows and observer are there | `node scripts/check-design.mjs hiw-draw` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| drawing | The band draws on scroll as specified | `npm run check:hiw-draw` exits 0 |
| shots | The band screenshots exist | `ls .screenshots/hiw-1440-light.png .screenshots/hiw-1440-dark.png .screenshots/hiw-360-light.png` exits 0 |

## Out of scope

- The band's copy, heading and paper.
- The hero's digits and /connect's notebook.
- Arrows on phones.
