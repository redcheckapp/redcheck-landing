# Landing redesign, part 14; pick your AI on /connect

## Context

Part 13 (`specs/landing-connect-page.md`) set the three assistants on `/connect` side by side, each with its four steps. That is twelve steps at once, and a person only needs the ones for the assistant they use. This asks which AI they use and shows only its steps, so the band reads clean. It amends part 13's assistants band only.

## Requirements

### The picker

- The band opens with the question "¿Qué IA usas?" / "Which AI do you use?" in Atkinson 800 at about 28px.
- Under it, the three names, Claude, ChatGPT and Gemini, in a row as a `tablist` of buttons, in Atkinson 800 at about 22px. The chosen one is at full color with a short boli pen line under it (a static SVG path, like the features' line, not animated); the others are at 64%, and full color on hover. No pills, boxes or underlines besides that line.
- Under the names, only the chosen assistant's panel; its note at 64% and its four steps as in part 13 (number in Atkinson 800 at 64%, text at 18px), in one column at most 60ch wide. The steps keep their words.
- Claude is chosen on load. If the URL's hash is `#claude`, `#chatgpt` or `#gemini`, that one is chosen instead, so links to one keep working, and choosing one updates the hash without scrolling.
- Choosing is instant, with no transition. The buttons are reachable by keyboard; the arrow keys move between them and choose, Home and End go to the first and last. `aria-selected` and `aria-controls` on the buttons, `role="tabpanel"` and `aria-labelledby` on the panels; the hidden panels have `hidden`.
- Without the script, the three panels show stacked, each under its name, so nothing is lost.
- The plan note stays under the panel, at 64%.

### Docs

`AGENTS.md`'s /connect note says the assistants are a picker, with Claude first and the hash choosing.

### The checks

`scripts/check-connect-picker.mjs` (run as `npm run check:connect-picker` after a build) serves `dist/` like the other checks and, at 1440 by 900 and at 360 by 800:

- on load only Claude's panel is visible, and its button has `aria-selected="true"`;
- clicking Gemini shows only Gemini's panel and sets the hash to `#gemini`;
- ArrowLeft from Gemini chooses ChatGPT, End chooses Gemini, Home chooses Claude;
- loading `/connect#chatgpt` shows only ChatGPT's panel;
- with JavaScript off, all three panels are visible.

### Screenshots

The agent shoots `.screenshots/connect-page-1440-light.png` and `.screenshots/connect-page-360-light.png` again, and checks them against this spec.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| copy | Copy rules still hold | `npm run check:copy` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| picker | The picker works as above | `npm run check:connect-picker` exits 0 |
| shots | The page screenshots exist | `ls .screenshots/connect-page-1440-light.png .screenshots/connect-page-360-light.png` exits 0 |

## Out of scope

- The intro band and the what to ask and control band.
- The step texts, which mirror the app's guide.
