# Landing redesign; no button back to the top

## Context

Past half of any page a fixed button with a chevron appears in the bottom right corner to scroll back to the top (`ScrollToTop.astro`, rendered by `Layout.astro`). Since the bands share a tighter spacing (spec `specs/landing-band-spacing.md`) the pages are much shorter, and the person wants the button gone.

## Requirements

- `src/components/ScrollToTop.astro` is deleted and `Layout.astro` no longer imports or renders it, so no page has the button or its script.
- While there, the JSON-LD `Person` in `Layout.astro` points to `https://redcheckapp.com/about`, since the story left the home page (spec `specs/landing-about-page.md`) and `/#story` no longer exists.
- Nothing else changes.

## The checks

`scripts/check-design.mjs` adds the id `no-scroll-top`; `src/components/ScrollToTop.astro` does not exist, `src/layouts/Layout.astro` does not mention `ScrollToTop` or `#story`, and no built page in `dist/` has an element with the id `scroll-to-top`.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| no-button | The button is gone from every page | `node scripts/check-design.mjs no-scroll-top` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| navbar | The navbar and the corners still pass | `npm run check:navbar` exits 0 |

## Out of scope

- The navbar's hide on scroll.
- `scroll-smooth` on `<html>`, which in-page anchors still use.
