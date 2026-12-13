# Landing redesign; HowItWorks swipes on phones

## Context

On phones the "Sin curva de aprendizaje." band stacks its three steps one under another and leaves out the arrows (spec `specs/landing-hiw-draw.md`). The person wants the steps side by side there too, passed with a horizontal swipe, so the band reads as the same left to right path as on desktop.

## Requirements

### The row

- Below md the three steps sit in one row that scrolls sideways, with native scroll snapping (`scroll-snap-type: x mandatory`, each step `scroll-snap-align: start`). Each step is 80% of the column wide, so the next one peeks in from the right; the gap between them stays 48px (`gap-x-12`).
- It scrolls with the finger and with a trackpad; no buttons, dots or autoplay. The scrollbar is hidden.
- The row keeps the page's left padding (24px) at its start and ends with the same space after the last step, so the first and last steps line up with the text above.
- The page itself never scrolls sideways; only the row does.
- Every line still sits on a rule; the row does not change the steps' line heights or their 64px top.
- From md up nothing changes; three columns, no scrolling.

### The arrows

- The two arrows show on phones too, with the same geometry as from md up (from just right of a number, across the gap, to 8px before the next number), and scroll with the steps.

### The drawing

- The order and timing of specs/landing-hiw-draw.md hold at every width, started the first time 40% of the row is in view; reduced motion and no script show everything drawn.

### Docs

CLAUDE.md gets one line under Brand & style conventions on HowItWorks; the numbers drawn in boli with the arrows in hecho, and the swipe row on phones, pointing to both specs.

### The checks

`scripts/check-hiw-draw.mjs` changes its phone part, at 360 by 800;

- the three steps' tops are equal (one row), the row's `scrollWidth` is larger than its `clientWidth`, and the document's `scrollWidth` equals the viewport width;
- after scrolling the row to its end, the third step is fully inside the viewport;
- the arrows are displayed with stroke `rgb(0, 184, 124)` and drawn 3s after the band is scrolled into view, and each one ends before the next number.

`scripts/check-design.mjs` adds the id `hiw-swipe`; `src/styles/global.css` has a `.hiw-steps` rule with `scroll-snap-type: x mandatory` inside a `max-width: 767.98px` media query.

### Screenshots

The agent shoots `.screenshots/hiw-360-light.png`, `.screenshots/hiw-360-dark.png` and `.screenshots/hiw-1440-light.png` and checks the peeking step, the arrows and the rules.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| copy | Copy rules still hold | `npm run check:copy` exits 0 |
| hiw-swipe | The phone row is in the CSS | `node scripts/check-design.mjs hiw-swipe` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| drawing | The band draws and swipes as specified | `npm run check:hiw-draw` exits 0 |
| shots | The band screenshots exist | `ls .screenshots/hiw-360-light.png .screenshots/hiw-360-dark.png .screenshots/hiw-1440-light.png` exits 0 |

## Out of scope

- Autoplay, dots and buttons.
- The band's copy, heading and paper.
- The Features slides.
