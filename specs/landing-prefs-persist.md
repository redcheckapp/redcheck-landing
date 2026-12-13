# Landing redesign; the language and theme follow you across the landing's pages

## Context

The person, in light mode on the home page, goes to `/about` or `/connect` and lands in dark mode. The theme and language are set before paint by `Layout.astro`'s head script and saved by `NavControls.astro` to a cookie scoped to `.redcheckapp.com` (`src/utils/cookies.ts`), so the app at `my.redcheckapp.com` follows, and to `localStorage` (spec `specs/landing-nav-controls.md`). Two weak spots show in the code. The language is read only from the cookie, which browsers reject on any host outside `redcheckapp.com` (localhost, previews), so it falls back to Spanish on every page. The theme reads the cookie before `localStorage`, so a stale `rc_theme` cookie (one without the domain, or one the app wrote) can override the choice just made. Which of these the person hits is to be confirmed by the check below before fixing.

## Requirements

- A theme or language chosen on any page of the landing holds on `/`, `/about` and `/connect` when moving between them by the navbar's links or by loading the URL, on `redcheckapp.com` and on any other host, whatever the system's color scheme.
- Choosing writes the same value everywhere it is kept (the shared cookie and `localStorage`), and also clears any `rc_theme` or `rc_lang` cookie on the page's own host without the domain, so an older value cannot win. On load, a value set on the shared cookie still wins over `localStorage`, so a change made in the app at `my.redcheckapp.com` carries over; where no cookie can exist, `localStorage` decides; with neither, the system's scheme and Spanish.
- No flash of the wrong theme; it is still set before paint.

## The checks

`scripts/check-prefs.mjs` (`npm run check:prefs`), after a build, serves `dist/` and drives Chromium in two setups: on `127.0.0.1`, and as `https://redcheckapp.com` (requests routed to `dist/`, so the shared cookie is accepted). In each, with the system in dark and in light, it chooses the opposite theme and English on `/`, then visits `/about/` and `/connect/` by the navbar link and by loading the URL, and checks `<html>` keeps the chosen theme and `lang="en"` each time; then it switches back on `/connect/` and checks `/` follows. As `redcheckapp.com` it also starts with a stale host-only `rc_theme=dark` cookie and checks that choosing light holds across pages. Without any saved value it checks the page follows the system's scheme and is in Spanish.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| prefs | The theme and language hold across pages | `npm run check:prefs` exits 0 |
| navbar | The navbar's controls still work | `npm run check:navbar` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |

## Out of scope

- The app at `my.redcheckapp.com`.
- What the toggles look like.
