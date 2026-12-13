# Landing redesign; the hero's check, further up and right

## Context

Spec `specs/landing-hero-check-align.md` raised the hero's check by 0.15 rules and moved it to 0.4em after the struck text, but the person sees no difference; the move was too small. They want it clearly higher and further right.

## Requirements

- The check's anchor offset from the end of the struck text is between 0.55em and 0.65em (about 0.6em).
- The check sits about 0.35 rules higher than before `specs/landing-hero-check-align.md`; its bottom offset is between -0.2625 and -0.1625 rules below 640px (about -0.2125, from the original -0.5625), and between -0.45 and -0.35 rules from 640px up (about -0.4, from the original -0.75). Its size does not change.
- The final values are chosen within those ranges by looking at the screenshots.
- Below 640px the check still covers neither the first day nor the second task and stays inside the viewport; from lg up it still ends inside the first screen.
- The strike, the pen's timing and reduced motion do not change.

## The checks

`scripts/check-design.mjs`'s id `hero-check-align` takes these ranges; `left` in em between 0.55 and 0.65, and `bottom` as `calc(var(--rule) * -N)` with N between 0.1625 and 0.2625 in the base rule and between 0.35 and 0.45 in the 640px rule.

`npm run check:hero-phone` and `npm run check:hero-fit` still pass, and their screenshots are refreshed.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| align | The check's offsets are in the new range | `node scripts/check-design.mjs hero-check-align` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| phone | The phone hero still passes | `npm run check:hero-phone` exits 0 |
| fit | The desktop hero still fits | `npm run check:hero-fit` exits 0 |
| shots | The hero screenshots exist | `ls .screenshots/hero-360-light.png .screenshots/hero-390-en-dark.png .screenshots/hero-1440-light.png` exits 0 |

## Out of scope

- The check's path, size and ink.
- The strike and the rest of the list.
