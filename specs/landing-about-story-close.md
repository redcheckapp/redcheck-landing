# Landing redesign; the letter's last line across the band, signed with the pen

## Context

On `/about` the letter in the Story band ends with a bold paragraph, "No es solo un proyecto; es la herramienta que construí para dominar mi tiempo, y ahora está lista para ayudarte a ti." It sits in the letter's column and reads like one more paragraph. The person wants it to stand out, spanning the whole width, as the letter's close.

## Requirements

- The last line leaves the letter's column and goes under the photo and the letter, spanning the band's whole content width at every width (both grid columns from 768px up).
- It is set in Fraunces (`font-display`, semibold) at the section heading size (36px on phones, 48 to 56px from md), balanced, with no max width of its own. It is no longer bold Atkinson.
- A 1px rule at 12% (mesa in light, papel in dark) runs above it, with space on both sides of the rule (about 64px above the rule and 40px between rule and text on phones, more from md).
- Under its last words ("ayudarte a ti." / "help you.") the pen draws a boli line, an SVG path with `pathLength="1"` stretched to those words' width, drawn once from left to right the first time the line comes into view. Without the script or under reduced motion the line shows drawn.
- The language swap keeps working; the last words sit in their own element with `data-es` and `data-en`, and the pen line is outside any element the swap rewrites.
- The copy does not change. The photo, the heading, the greeting and the rest of the letter keep their places (spec `specs/landing-about-story-phone.md`).

## The checks

`scripts/check-story.mjs` adds, at every width it already measures and in both languages,

- that `.story-close` is as wide as the grid's content box (within 1px), below the letter's last paragraph and, from 768px up, below the figure too;
- that its font family is Fraunces and its font size at least 32px on phones and at least 48px from 1024px up;
- that it holds an SVG path with `pathLength="1"` whose box is under the last words, within their left and right edges plus 4px;
- that once scrolled into view, after 1.5s, the path's computed `stroke-dashoffset` is 0.

`AGENTS.md`'s /about bullet mentions the closing line and its pen, pointing to this spec.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| story | The band and its closing line lay out and draw as specified | `npm run check:story` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| copy | The copy rules hold | `npm run check:copy` exits 0 |
| docs | The agent docs point to this spec | `grep -q specs/landing-about-story-close.md AGENTS.md` exits 0 |

## Out of scope

- The footer and the intro band.
- The rest of the letter's layout.
