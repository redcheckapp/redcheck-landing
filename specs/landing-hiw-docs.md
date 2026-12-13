# Landing redesign; HowItWorks in the agent docs

## Context

Specs `specs/landing-hiw-draw.md` and `specs/landing-hiw-swipe.md` changed the "Sin curva de aprendizaje." band, and the second asked for a line about it in the agent docs. `CLAUDE.md` is a link to `AGENTS.md`, so the line goes in `AGENTS.md`.

## Requirements

- `AGENTS.md` gets one bullet under Brand & style conventions, before the /connect page's, on HowItWorks. It says the three numbers are the hero's digits in boli with a curved hecho arrow from each to the next, drawn in order by the pen the first time the steps come into view and shown drawn without the script or under reduced motion; that on phones the steps are one row passed with a swipe, the next one peeking in; that the arrows' width is set in `global.css`, since an absolute SVG takes its width from its viewBox; and that `npm run check:hiw-draw` (after a build) guards it. It points to both specs.
- It follows the copy rules of the rest of the file; no long dashes, arrows or curly quotes.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| draw-spec | The bullet points to the drawing spec | `grep -q specs/landing-hiw-draw.md AGENTS.md` exits 0 |
| swipe-spec | The bullet points to the swipe spec | `grep -q specs/landing-hiw-swipe.md AGENTS.md` exits 0 |
| check | The bullet names the check | `grep -q check:hiw-draw AGENTS.md` exits 0 |

## Out of scope

- Any change to the site or its checks.
