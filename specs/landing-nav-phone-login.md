# Landing redesign; the wordmark back on phones, an icon login there

## Context

To fit the language and theme buttons in the navbar on phones, spec `specs/landing-nav-controls.md` hid the word "REDCHECK" below 640px. The person wants the word back, and the login button without its text instead.

## Requirements

- The word "REDCHECK" shows next to the logo icon at every width again, 16px below 640px and 20px from there, as before `specs/landing-nav-controls.md`.
- Below 640px the login button shows only its icon (the log in icon, or the dashboard icon when there is a session), square, 32px tall like the language and theme buttons. Its text stays in the button, visually hidden (`sr-only`) below 640px and shown from 640px up, so its accessible name is "Iniciar sesión" or "Log in", or "Ir a mi panel" or "Go to dashboard" with a session, and the language swap and the session script keep working on it.
- From 640px up the navbar is as it is now.
- At every width from 360px up nothing in the navbar overlaps or wraps, and the navbar does not overflow.

## The checks

`scripts/check-navbar.mjs` changes;

- the word "REDCHECK" is displayed at every width;
- below 640px the login button is at most 40px wide and its text is visually hidden (its box at most 1px), and its accessible name (`#smart-auth-text`'s text) is "Iniciar sesión" in Spanish and "Log in" after the language switch;
- from 640px up the login text is displayed;
- the rest of its checks hold.

`scripts/check-design.mjs` adds the id `nav-phone-login`; in `src/components/Navbar.astro` the wordmark has no `hidden` class and `#smart-auth-text` has `sr-only`.

## Screenshots

`check-navbar.mjs` still saves `.screenshots/nav-360-light.png`, `.screenshots/nav-360-dark.png` and `.screenshots/nav-1440-light.png`; the agent opens them and checks the navbar looks tidy.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| copy | Copy rules still hold | `npm run check:copy` exits 0 |
| login | The wordmark shows and the phone login is an icon | `node scripts/check-design.mjs nav-phone-login` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| navbar | The navbar fits at every width | `npm run check:navbar` exits 0 |
| hero-phone | The phone hero still passes | `npm run check:hero-phone` exits 0 |
| shots | The navbar screenshots exist | `ls .screenshots/nav-360-light.png .screenshots/nav-360-dark.png .screenshots/nav-1440-light.png` exits 0 |

## Out of scope

- The login button from 640px up.
- The language and theme buttons and the connect link.
