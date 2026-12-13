# Landing redesign; the hero's check sits with its struck task

## Context

In the hero the check that closes the first task hangs a little too low and too close to the end of the struck text, so it reads as below the task rather than beside it. The person wants it raised a little and moved a little to the right, at every width.

## Requirements

- The check's anchor offset from the end of the struck text grows from 0.25em to between 0.35em and 0.5em.
- The check rises by 0.1 to 0.2 rules at every width; its bottom offset goes from -0.5625 rules to between -0.4625 and -0.3625 rules below 640px, and from -0.75 rules to between -0.65 and -0.55 rules from 640px up (which includes the first screen layout from lg up). Its size does not change.
- The final values are chosen within those ranges by looking at the screenshots, so the check's stem starts near the strike and its tip rises past the top of the text.
- Below 640px the check still covers neither the first day nor the second task and stays inside the viewport; from lg up it still ends inside the first screen.
- The strike, the pen's timing and reduced motion do not change.

## The checks

`scripts/check-design.mjs` adds the id `hero-check-align`; in `src/components/Hero.astro` the `.hero-check` rules set `left` in em between 0.35 and 0.5, and `bottom` as `calc(var(--rule) * -N)` with N between 0.3625 and 0.4625 in the base rule and between 0.55 and 0.65 in the 640px rule.

`npm run check:hero-phone` and `npm run check:hero-fit` still pass, and their screenshots are refreshed.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| align | The check's offsets are in range | `node scripts/check-design.mjs hero-check-align` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| phone | The phone hero still passes | `npm run check:hero-phone` exits 0 |
| fit | The desktop hero still fits | `npm run check:hero-fit` exits 0 |
| shots | The hero screenshots exist | `ls .screenshots/hero-360-light.png .screenshots/hero-390-en-dark.png .screenshots/hero-1440-light.png` exits 0 |

## Out of scope

- The check's path, size and ink.
- The strike and the rest of the list.
