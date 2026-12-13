# Landing redesign; Features centred again at mid widths

## Context

Spec `specs/landing-features-split.md` split the Features slides from 1024px up and left aligned the stacked slide between 768 and 1023px. With the window at half a desktop screen (about 950px wide) the slide now hangs on the left with empty space on the right. The person wants it centred there, as before (spec `specs/landing-features-slides-center.md`), and the split kept from 1024px up.

## Requirements

- Below 1024px the stacked slide is at most 600px wide and centred in the column again, and so are the controls (a box as wide as the slide, centred, with "Anterior" and "Siguiente" at its left from 768px up, and "En pausa" after them while held).
- From 1024px up nothing changes; the slide is split and left aligned.
- Phones keep no "Anterior" and "Siguiente" and no counter.

## The checks

`scripts/check-features-autoplay.mjs` adds, at 950 by 900, that the shown frame and the controls are centred in the column (within 1px), the frame at most 600px wide; and that the 1440 split checks still hold.

`scripts/check-design.mjs`'s id `features-split` also requires the `.is-slides .features-panels` rule outside any media query to have `margin-inline: auto`.

`AGENTS.md`'s Features bullet says the stacked slide is centred below 1024px, pointing to this spec.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| split | The split and the centring are in the CSS | `node scripts/check-design.mjs features-split` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| features | The slides lay out and play as specified | `npm run check:features-autoplay` exits 0 |
| chat | The connect chat still passes | `npm run check:connect-chat` exits 0 |
| docs | The agent docs point to this spec | `grep -q specs/landing-features-center-mid.md AGENTS.md` exits 0 |

## Out of scope

- The split layout from 1024px up.
- Phones.
