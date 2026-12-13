# Landing redesign, part 17; one line per step on a computer

## Context

Part 15 (`specs/landing-connect-notebook.md`) puts the picker's steps on ruled paper in a column at most 60ch wide. At that width several steps wrap, and some leave a single word on their second rule (Claude's step 2 ends with "arriba." alone). On ruled paper that reads badly. The page's column is wide enough to hold every step on one line on a computer.

## Requirements

- From lg (1024px) up, the steps' column has no 60ch limit; it takes the page's column, so every step of every assistant fits on one line, in both languages.
- Below lg the steps keep wrapping, as they must, and stay on the rules.
- Nothing else changes; the texts keep their words, the numbers and the paper stay as in parts 15 and 16.

### Docs

`AGENTS.md`'s /connect note says the steps are one line each from lg up.

### The checks

`scripts/check-connect-picker.mjs` adds, at 1440 by 900 and 1024 by 768, in Spanish and in English, for each of the three assistants; every step is exactly one rule tall, within 1px.

### Screenshots

The agent shoots `.screenshots/connect-page-1440-light.png` with ChatGPT chosen (its steps are the longest) and checks each step is one line.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| copy | Copy rules still hold | `npm run check:copy` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| picker | The picker works, one line per step from lg up | `npm run check:connect-picker` exits 0 |
| shots | The page screenshot exists | `ls .screenshots/connect-page-1440-light.png` exits 0 |

## Out of scope

- The step texts, which mirror the app's guide.
- Phones and tablets, where the steps wrap.
