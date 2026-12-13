# Landing redesign; the story's photo after the greeting on phones

## Context

On `/about` (spec `specs/landing-about-page.md`) the Story band stacks on phones as the whole letter first and the photo under it. The person does not like reading the whole text at once and then meeting the photo at the end. On phones the photo should come right after "Hola, soy Paco Molina.", so the greeting introduces the face and the letter is split in two.

## Requirements

- Below 768px the Story band reads, in order; the heading, the greeting "Hola, soy Paco Molina.", the photo with its caption, then the rest of the letter.
- On phones the photo is square (cropped from the top, `object-top`), the full width of the column, with the caption under it as now.
- From 768px up nothing changes; the photo and caption on the left at 3 to 4, the heading and the whole letter on the right.
- There is one `<figure>` and one image in `Story.astro`, never a copy shown only on phones; the order comes from the layout (a grid with areas, or `display: contents` on the letter's wrapper), so screen readers and the language swap see each element once.
- The copy, the photo file and the band's colors do not change.

## The checks

A new `scripts/check-story.mjs`, run as `npm run check:story` after a build, serves `dist/` with its own small node:http server like `check-navbar.mjs` and opens `/about/` in Playwright's Chromium, in both languages.

- At 360 and 390 wide, the figure's top is below the greeting's bottom and above the next paragraph's top, the image's width and height differ by at most 1px, and nothing overflows the viewport.
- At 1024 and 1440 wide, the figure is left of the heading, its top within 8px of the heading's top, and the image's height is 4/3 of its width within 1px.
- `Story.astro` has exactly one `<figure` and one `<img`.

`AGENTS.md`'s /about bullet says the photo follows the greeting on phones, pointing to this spec.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| story | The band lays out as specified on phones and desktop | `npm run check:story` exits 0 |
| about | The About page and its links still hold | `node scripts/check-design.mjs about-page` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| copy | The copy rules hold | `npm run check:copy` exits 0 |
| docs | The agent docs point to this spec | `grep -q specs/landing-about-story-phone.md AGENTS.md` exits 0 |

## Out of scope

- The desktop layout.
- The letter's copy and the photo itself.
- The intro band and the closing band of `/about`.
