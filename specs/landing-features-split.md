# Landing redesign; Features side by side, no counter, swipe only on phones

## Context

The Features slides show one feature at a time, centred in a 600px column; its name, pen line and text over its picture, then a counter ("1 de 5") and the "Anterior" and "Siguiente" links (specs `specs/landing-features-slides.md`, `specs/landing-features-slides-size.md`, `specs/landing-features-slides-center.md`). The person wants the desktop slide split, with the feature and its text on the left and the picture on the right, nothing centred; no counter; and no "Anterior" and "Siguiente" on phones, where a swipe already passes the slides.

## Requirements

### Desktop (from 1024px up)

- Each slide is two columns across the band's column; on the left its name, the pen line, its text and, on the connect slide, the "Cómo conectarlo" link, stacked from the top; on the right its frame, at most 600 by 450 (4 to 3), as now. The left column takes the rest of the width, with 64px between them. The text keeps its 60ch limit.
- The slide is no longer centred; the left column starts at the column's left edge, with the heading above.
- The controls sit under the slide, left aligned.

### Between 768 and 1023px

The slide stays stacked as now, at most 600px wide, but left aligned instead of centred, and so do the controls.

### The counter

The "1 de 5" counter is removed from the page, in both languages. The slides keep their accessible labels ("1 de 5" as `aria-label`). "En pausa" still shows while a slide is held, as now.

### Phones (below 768px)

"Anterior" and "Siguiente" are not shown. A swipe or drag on the frame and the arrow keys still pass the slides, and a tap still holds them.

### Unchanged

The timer and pen line, the times (14s for the connect slide, 7s for the others), what pauses and holds, the slide movement, reduced motion, the band's height staying the tallest slide's, the chat restarting with its slide, and the stacked layout without the script.

## The checks

`scripts/check-features-autoplay.mjs` changes;

- at 1440 by 900, the shown frame's left edge is right of the slide name's right edge and of the text's right edge, its top within 1px of the name's top or below, the name starts within 1px of the column's left edge, and the frame ends within 1px of the column's right edge; the frame stays within 600 by 450 and the slide under 800px tall; the "centred" checks go;
- at 1440 and 360 there is no visible `.features-count` and no visible text matching "de 5" or "of 5" in the band;
- at 360 the "Anterior" and "Siguiente" buttons are not displayed, and its tap and swipe checks pass the slides with a swipe on the frame instead of tapping "Siguiente";
- the rest of its checks hold. It also saves `.screenshots/features-1440-light.png`, `.screenshots/features-1440-dark.png` and `.screenshots/features-360-light.png` of the band.

`scripts/check-design.mjs` adds the id `features-split`; `src/components/Features.astro` has no `features-count`, and `src/styles/global.css` has a rule for `.feature-panel` inside a `min-width: 1024px` media query with `grid-template-columns`.

`AGENTS.md`'s Features bullet says the slide is split from 1024px up, has no counter, and has no "Anterior" and "Siguiente" on phones, pointing to this spec.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| copy | Copy rules still hold | `npm run check:copy` exits 0 |
| split | The split, without a counter, is in place | `node scripts/check-design.mjs features-split` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| features | The slides lay out and play as specified | `npm run check:features-autoplay` exits 0 |
| chat | The connect chat still passes | `npm run check:connect-chat` exits 0 |
| docs | The agent docs point to this spec | `grep -q specs/landing-features-split.md AGENTS.md` exits 0 |
| shots | The Features screenshots exist | `ls .screenshots/features-1440-light.png .screenshots/features-1440-dark.png .screenshots/features-360-light.png` exits 0 |

## Out of scope

- The features' texts and screenshots.
- The band's heading, lead and spacing.
- The chat itself.
