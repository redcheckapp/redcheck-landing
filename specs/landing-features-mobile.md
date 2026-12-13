# Landing redesign, part 5; the features index on phones

## Context

Part 4 (`specs/landing-features-autoplay.md`) made the Features index play on its own from md up, with the chosen title's pen line as its progress. The person likes it and wants phones to show it the same way, instead of the four features stacked one after another (part 2, `specs/landing-sections.md`, kept for phones by part 4).

On a phone there is no room for two columns, so the index stacks; the four titles on top, then the frame, then the text. This amends parts 2 and 4 on phones only; md up stays exactly as it is.

## Requirements

### Layout below md

- Once the script has made the index, phones show it too; the four titles stacked on top, then the chosen feature's framed screenshot, then its text. No stack of four features any more, except without the script, where the stack in part 2 is the fallback.
- The titles are the same buttons in the same `tablist`, in Atkinson 800 at 20px with 12px between them, the chosen one at full color with the pen line under it and the others at 64%. They stay in one column, full width; no horizontal row, scrolling strip, carousel or swipe.
- The pause button stays under the titles, as from md up.
- The frame and its screenshots keep part 2's rules (same frame, never enlarged or cut).
- The band does not change height when the feature changes, so nothing below it moves while someone scrolls. The panels share one grid cell and the band takes the height of the tallest; a panel not chosen is hidden with `visibility: hidden` rather than `display: none`.

### Autoplay on phones

- Everything in part 4 holds below md too; every 7 seconds, the pen line as progress, the 200ms fade, paused off screen or in a hidden tab, stopped for good once someone chooses a title, never started under reduced motion.
- A touch on the frame or the text pauses it for as long as the finger is down; there is no hover on phones.

### Docs

`AGENTS.md`'s Features autoplay note says it now runs on phones too and that the panels share one grid cell so the band keeps its height.

### The checks

`scripts/check-features-autoplay.mjs` keeps every desktop check and replaces the phone one. At 360 by 800, with the index in view, it fails if the four titles are not visible as tabs, if after 8 seconds the second title is not selected, or if the band's height changes between the first and the second feature by more than 1px. With reduced motion at 360 by 800 the first title stays selected after 8 seconds.

### Screenshots

The agent starts its own dev server, or uses the person's if one is running and shows the new styles, and shoots `.screenshots/features-360-light.png` and `.screenshots/features-360-dark.png` at 360 by 800 with the index in view, then opens them and checks the titles, frame and text against this spec. The desktop shots from part 4 are taken again to confirm md up did not change.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| copy | Copy rules still hold | `npm run check:copy` exits 0 |
| design-all | Every part 1 check still passes | `npm run check:design` exits 0 |
| hero-fit | The hero still fits the first screen | `npm run check:hero-fit` exits 0 |
| autoplay | Features plays on desktop and on phones as above | `npm run check:features-autoplay` exits 0 |
| shots | The phone and desktop Features screenshots exist | `ls .screenshots/features-360-light.png .screenshots/features-360-dark.png .screenshots/features-1440-light.png .screenshots/features-1440-dark.png` exits 0 |

## Out of scope

- Any change to the index from md up.
- The features' copy and screenshots.
- Every other band, and `redcheck-frontend`.
