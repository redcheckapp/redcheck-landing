# Dashboard link points at the app's real domain

## Context

With a session open (`redcheck_session=active` cookie), `Navbar.astro` turns the login button into "Ir a mi Panel" / "Go to Dashboard", but its link is `https://app.redcheck.es/`, an old domain. The app lives at `my.redcheckapp.com`, which is where the login button already points.

## Requirements

- The "Go to Dashboard" link goes to `https://my.redcheckapp.com/dashboard`.
- The app's base URL is written once in `Navbar.astro` (a constant both links use), so the two can't drift apart again.
- No other link on the site points at `redcheck.es`.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| copy | Copy style still holds | `node scripts/check-copy.mjs` exits 0 |

## Out of scope

- How the `redcheck_session` cookie is set, and the login button itself.
