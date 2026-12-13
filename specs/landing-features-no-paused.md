# Landing redesign; no "En pausa" label in Features

## Context

In the Features slides (spec `specs/landing-features-slides.md`) a tap or click on the frame holds the slide until the next one, and the controls then show "En pausa" / "Paused". The pen line under the slide's name already stops while held, so the person finds the label obvious and wants it gone.

## Requirements

- The "En pausa" / "Paused" text and its holder (`.features-status`, `.features-held`) are removed from `Features.astro`, and their rules from `global.css`.
- Holding still works as now; a tap or click on the frame holds the slide, the pen line stops, and the next slide (by hand or by swipe) releases it.
- The controls keep "Anterior" and "Siguiente" from 768px up, and nothing on phones.

## The checks

`scripts/check-design.mjs` adds the id `features-no-paused`; `Features.astro` and `global.css` do not mention `features-held`, `features-status`, "En pausa" or "Paused".

`scripts/check-features-autoplay.mjs` no longer looks for the label; it checks instead that after a click on the frame the pen line's animation is paused and no label appears in the controls.

`AGENTS.md`'s Features bullet no longer mentions "En pausa", pointing to this spec.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| no-paused | The label is gone | `node scripts/check-design.mjs features-no-paused` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| features | The slides still play, hold and lay out | `npm run check:features-autoplay` exits 0 |
| docs | The agent docs point to this spec | `grep -q specs/landing-features-no-paused.md AGENTS.md` exits 0 |

## Out of scope

- How the slides play, pause and hold.
- The Features layout.
