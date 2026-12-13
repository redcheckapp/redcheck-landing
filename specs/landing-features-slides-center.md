# Landing redesign, part 8; the slides centred on a computer

## Context

Part 7 (`specs/landing-features-slides-size.md`) made the slide at most 600px wide from md up, left aligned in the page's column. On a wide screen that leaves the slide stuck to the left with an empty half beside it. This amends part 7's alignment only.

## Requirements

- From md up the slide (name, pen line, text and frame) and the controls under it are centred in the page's column, still at most 600px wide. Their contents keep their own alignment; the name, text, counter and links stay left aligned inside the 600px, so the slide reads like the phone's.
- The band's heading and lead stay where they are, left aligned, as part 2 asks of every band.
- Phones stay exactly as they are; there the slide already fills the column.
- Everything else in parts 6 and 7 holds.

### Docs

`AGENTS.md`'s Features slides note says the slide is centred from md up.

### The checks

`scripts/check-features-autoplay.mjs` adds, at 1440 by 900, that the shown frame's centre and the controls' centre are both within 1px of the centre of `#features-index`.

### Screenshots

The agent shoots `.screenshots/slides-1440-light.png` again with the band in view and checks it against this spec.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| copy | Copy rules still hold | `npm run check:copy` exits 0 |
| design-all | Every part 1 check still passes | `npm run check:design` exits 0 |
| hero-fit | The hero still fits the first screen | `npm run check:hero-fit` exits 0 |
| slides | The slides still work, at their size, centred | `npm run check:features-autoplay` exits 0 |
| shots | The desktop slides screenshot exists | `ls .screenshots/slides-1440-light.png` exits 0 |

## Out of scope

- The slides on phones.
- The band's heading and lead, and every other band.
