# Landing redesign, part 9; less empty space in the Features band

## Context

The Features band keeps the spacing of part 2 (`specs/landing-sections.md`); 112px above and below on phones and 160px from md, plus 64px (96px from md) between the lead and the slides. Now that part 7 made the slide small and part 8 centred it, that space reads as empty; at 1440 the band is about 1300px tall for one 600px slide. This tightens the Features band only.

## Requirements

- The Features band's padding above and below is 80px on phones and 96px from md.
- The gap between the lead and the slides is 40px on phones and 48px from md.
- Everything inside the slide (name, pen line, text, frame, controls) and the slide's size stay as in parts 6 to 8.
- Every other band keeps its spacing.

### Docs

`AGENTS.md`'s Features slides note says the band is tighter than the others, and why.

### The checks

`scripts/check-features-autoplay.mjs` adds, at 1440 by 900, that the band's top edge is within 97px of the heading's top, the lead's bottom within 49px of the slide's name, and the controls' bottom within 97px of the band's bottom edge.

### Screenshots

The agent shoots `.screenshots/features-1440-light.png` and `.screenshots/features-360-light.png` with the whole band in view and checks them against this spec.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| copy | Copy rules still hold | `npm run check:copy` exits 0 |
| design-all | Every part 1 check still passes | `npm run check:design` exits 0 |
| hero-fit | The hero still fits the first screen | `npm run check:hero-fit` exits 0 |
| slides | The slides still work, with the band's new spacing | `npm run check:features-autoplay` exits 0 |
| shots | The band screenshots exist | `ls .screenshots/features-1440-light.png .screenshots/features-360-light.png` exits 0 |

## Out of scope

- Every other band's spacing.
- The slides themselves.
