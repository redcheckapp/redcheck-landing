# Landing redesign; HowItWorks draws as you swipe on phones

## Context

On phones the "Sin curva de aprendizaje." steps are a swipe row (spec `specs/landing-hiw-swipe.md`), but the pen still draws all five strokes in one go when the band comes into view (spec `specs/landing-hiw-draw.md`), so the arrow from 2 to 3 is drawn off screen and is already there when you swipe. The person wants it drawn when you reach step 2.

## Requirements

### Phones (below md)

- When the band comes into view (the trigger of `specs/landing-hiw-draw.md`), the pen draws digit 1, arrow 1 (curve, then head) and digit 2, with the same timings as now (digit 2 starts 1.2s in).
- The arrow from 2 to 3 and digit 3 wait. They draw the first time step 2 is the snapped step, that is, the row has scrolled so step 2's left edge is within 24px of the row's left padding edge; the curve starts at once (0.5s), the head right after it (0.12s), and digit 3 0.18s after the head ends (0.22s). They play once per page load; swiping back and forth does not draw them again.
- If the person swipes to step 2 or 3 before the first part has started, the first part still draws first when the band comes into view, and the second follows right after it.
- Under reduced motion, or without the script, everything shows drawn, as now.

### From md up

Nothing changes; the five strokes draw in one go as `specs/landing-hiw-draw.md` says.

### The checks

`scripts/check-hiw-draw.mjs` changes its 360 by 800 part;

- 3s after the band is scrolled into view, digits 1 and 2 and arrow 1 are drawn, and arrow 2 and digit 3 are still hidden;
- after scrolling the row to step 2 (instant), and 1.5s later, arrow 2 (both paths) and digit 3 are drawn, in hecho and boli;
- the 1440 part is unchanged.

### Docs

`AGENTS.md`'s HowItWorks bullet says that on phones the second arrow and the 3 draw when you swipe to step 2, and points to this spec.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| drawing | The band draws in two parts on phones | `npm run check:hiw-draw` exits 0 |
| docs | The agent docs point to this spec | `grep -q specs/landing-hiw-swipe-draw.md AGENTS.md` exits 0 |
| shots | The phone screenshots exist | `ls .screenshots/hiw-360-light.png .screenshots/hiw-360-dark.png` exits 0 |

## Out of scope

- Desktop timing.
- The row's layout and the arrows' shape.
