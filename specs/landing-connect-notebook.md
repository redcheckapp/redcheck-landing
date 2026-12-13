# Landing redesign, part 15; the AI picker's steps in the notebook

## Context

Part 14 (`specs/landing-connect-picker.md`) shows the chosen assistant's four steps on `/connect` with plain gray numbers on the band's tint. The person wants them to read like the home page; the numbers handwritten by the red pen as in the hero, on ruled paper like a notebook.

## Requirements

### The paper

- Under the names row, the chosen panel (its note and its four steps) and the plan note sit on ruled paper that runs the full width of the band, as the hero's paper does; the text keeps the page's column.
- The rules are one 1px line per `--rule` of 32px at 6% (mesa in light mode, papel in dark), from an SVG tile in a `data:image/svg+xml` URI like `.hiw-paper`'s, never a filter, placed under the text baseline so every line of text sits on a rule.
- Every line on the paper is one rule tall; the note (16px), the steps (18px) and the plan note (16px) all have a line height of `--rule`. The steps follow each other with no blank line; the note, the steps and the plan note are one blank rule apart. The paper starts and ends with one empty rule.
- Without the script, the three stacked panels sit on the same paper, and their names too.

### The numbers

- Each step's number is the hero's handwritten digit drawn as a boli pen stroke (SVG paths, viewBox 24 by 32, `stroke="currentColor"` in boli, round caps); 1, 2 and 3 are the hero's paths, and 4 is a new one in the same hand. They stand on the rule of the step's first line, in a column about 1.5rem wide.
- When a panel shows (on load and on each choice), its numbers draw one after another with the pen, as in the hero; each over 0.22s, 0.18s apart. Before a number starts it is hidden, so nothing shows ahead of the pen (as part 11 asks of every stroke). Under `prefers-reduced-motion` they show drawn at once.
- The rest of part 14 holds; the names row, the pen line under the chosen name, the hash and the keyboard.

### Docs

`AGENTS.md`'s /connect note says the steps are on ruled paper with the hero's handwritten numbers.

### The checks

`scripts/check-connect-picker.mjs` adds, at 1440 by 900 and 360 by 800;

- the shown panel has four number SVGs, their paths' stroke is boli (`rgb(204, 34, 41)`), and 1.5s after a choice they are all visible;
- every step's line height equals the paper's `--rule`, and the top of every step is a whole number of rules from the top of the paper, within 1px.

`scripts/check-design.mjs` adds the id `connect-notebook`; `src/pages/connect.astro` has the hero's three digit paths and `connect-paper`, and `src/styles/global.css` has a `.connect-paper` rule with a `data:image/svg+xml` background.

### Screenshots

The agent shoots `.screenshots/connect-page-1440-light.png`, `.screenshots/connect-page-1440-dark.png` and `.screenshots/connect-page-360-light.png` and checks the text sits on the rules and the numbers look like the hero's.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| copy | Copy rules still hold | `npm run check:copy` exits 0 |
| connect-notebook | The paper and the digits are there | `node scripts/check-design.mjs connect-notebook` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| picker | The picker works, with its digits on the rules | `npm run check:connect-picker` exits 0 |
| shots | The page screenshots exist | `ls .screenshots/connect-page-1440-light.png .screenshots/connect-page-1440-dark.png .screenshots/connect-page-360-light.png` exits 0 |

## Out of scope

- The intro band and the what to ask and control band.
- The step texts, which mirror the app's guide.
- The hero and HowItWorks.
