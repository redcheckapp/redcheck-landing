# Landing redesign, part 16; the pen line under the chosen AI draws itself

## Context

Part 14 (`specs/landing-connect-picker.md`) puts a static boli pen line under the chosen assistant's name on `/connect`. Part 15 made the steps' numbers draw with the pen when a panel shows. The person wants the line under the name to draw too, from left to right, so choosing an AI reads as underlining it with the pen.

## Requirements

- When a name is chosen (on load and on each choice), its pen line draws from left to right over about 0.3s, with the pen's easing, as the hero's strokes do. Choosing the same name again does not draw it again.
- The lines under the other names stay hidden. Before the line starts it is hidden, so nothing shows ahead of the pen (as part 11 asks of every stroke).
- Under `prefers-reduced-motion` the line shows drawn at once.
- The rest of parts 14 and 15 holds; the numbers still draw after it.

### Docs

`AGENTS.md`'s /connect note says the line under the chosen name draws itself.

### The checks

`scripts/check-connect-picker.mjs` adds, at 1440 by 900; 50ms after choosing Gemini its line's path has a `stroke-dashoffset` above 0.5 (not yet drawn), and 1s after it is 0 and visible; the lines of Claude and ChatGPT are hidden.

### Screenshots

The agent shoots `.screenshots/connect-page-1440-light.png` after the line has drawn and checks it looks as in part 15.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| copy | Copy rules still hold | `npm run check:copy` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| picker | The picker works, with the line drawing | `npm run check:connect-picker` exits 0 |
| shots | The page screenshot exists | `ls .screenshots/connect-page-1440-light.png` exits 0 |

## Out of scope

- The names, the panels and the numbers.
- The features' pen line on the home page.
