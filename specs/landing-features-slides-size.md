# Landing redesign, part 7; smaller slides on a computer

## Context

Part 6 (`specs/landing-features-slides.md`) let a slide be up to 880px wide from md up, with the frame at 16 to 10. Seen on a computer, the screenshots are far too big for what they show; on a phone the same slide looks right. This amends part 6's size from md up only, so the slide on a computer reads like the phone's, just with more room around it.

## Requirements

- From md up the whole slide (name, pen line, text, frame and controls) is at most 600px wide, left aligned in the page's column as now, and the frame goes back to 4 to 3 like on phones, with 32px of padding inside. So the frame is at most 600 by 450 and a screenshot is never shown larger than its own pixel size, as part 2 asks.
- The text keeps 18px, so at that width it wraps to about four lines; nothing else in the slide changes.
- Phones stay exactly as they are.
- Everything else in part 6 holds; the movement, timer, controls, pauses and checks.

### Docs

`AGENTS.md`'s Features slides note says the slide is at most 600px wide from md up, with the frame at 4 to 3 at every width.

### The checks

`scripts/check-features-autoplay.mjs` adds a size check at 1440 by 900; the shown frame is at most 600px wide and 450px tall, and the slide from the top of its name to the bottom of the controls is under 800px tall. At 360 by 800 the frame stays the column's width (312px) at 4 to 3, within 1px.

### Screenshots

The agent shoots `.screenshots/slides-1440-light.png` and `.screenshots/slides-360-light.png` again with the band in view, and checks the desktop slide against this spec and that the phone one did not change.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| copy | Copy rules still hold | `npm run check:copy` exits 0 |
| design-all | Every part 1 check still passes | `npm run check:design` exits 0 |
| hero-fit | The hero still fits the first screen | `npm run check:hero-fit` exits 0 |
| slides | The slides still work, and their size is as above | `npm run check:features-autoplay` exits 0 |
| shots | The slides screenshots exist | `ls .screenshots/slides-1440-light.png .screenshots/slides-360-light.png` exits 0 |

## Out of scope

- The slides on phones.
- The screenshots themselves, and every other band.
