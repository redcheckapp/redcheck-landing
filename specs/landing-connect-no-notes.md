# Landing redesign; no "where to use it" notes on /connect

## Context

On `/connect` each assistant's panel opens with a muted note on where it works ("claude.ai o la app de escritorio", "chatgpt.com o la app de escritorio", "la app de Gemini"; spec `specs/connect-ai.md`), one rule above its steps on the notebook (spec `specs/landing-connect-notebook.md`). The person wants those notes gone.

## Requirements

- The three notes are removed from `connect.astro`, with their `note` data and the `.connect-note` rule in `global.css`.
- As a picker, the steps start on the paper's first line, with no blank rule where the note was; without the script each panel keeps its name, a blank rule, then its steps. Every line still sits on a rule.
- Nothing else on `/connect` changes.

## The checks

`scripts/check-design.mjs` adds the id `connect-no-notes`; `connect.astro` and `global.css` do not mention `connect-note`, "app de escritorio", "desktop app" or "app de Gemini". `npm run check:connect-picker` still checks that every step sits on a rule, and also that, as a picker, the first step's top is one rule into the paper.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| no-notes | The notes are gone | `node scripts/check-design.mjs connect-no-notes` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| picker | The picker and its notebook still hold | `npm run check:connect-picker` exits 0 |

## Out of scope

- The steps' wording, which mirrors the app's modal.
- The rest of `/connect`.
