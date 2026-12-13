# Landing redesign; no closing band on /about

## Context

Spec `specs/landing-about-page.md` gave `/about` the home page's closing band ("Empieza hoy.") after the Story band. The person does not want it there; the page is the story, and it ends with the letter and the footer.

## Requirements

- `src/pages/about.astro` no longer renders `FinalCTA`; the Story band is followed by the footer.
- The home page keeps its closing band.

## The checks

`scripts/check-design.mjs`'s id `about-page` also requires that `src/pages/about.astro` does not mention `FinalCTA`.

`AGENTS.md`'s /about bullet no longer lists the closing band, pointing to this spec.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| about | The About page has no closing band | `node scripts/check-design.mjs about-page` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| story | The Story band still lays out as specified | `npm run check:story` exits 0 |
| docs | The agent docs point to this spec | `grep -q specs/landing-about-no-cta.md AGENTS.md` exits 0 |

## Out of scope

- The home page.
- The Story band and the intro band.
