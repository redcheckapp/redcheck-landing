# Landing redesign; a menu behind two lines below 1024px

## Context

Below 1024px the navbar squeezes the logo, two links as icons, the language and theme buttons and an icon login into one row (specs `specs/landing-nav-controls.md` and `specs/landing-nav-phone-login.md`). The person wants phones and half a desktop screen to show only the logo and a two line menu button, opening a full menu with the links in rows and the account buttons at the bottom. From 1024px up the navbar stays as it is for now; it will get its own spec.

## Requirements

- Below 1024px the bar shows the logo with its wordmark on the left and a menu button on the right, nothing else. The button is 40px square, no fill and no border, with two horizontal 2px lines 20px wide in mesa (papel in dark); open, the lines become an X. It has `aria-expanded`, `aria-controls` pointing at the menu, and the label "Menú / Menu".
- Pressing it opens the menu; a panel fixed under the bar, the full width and the rest of the viewport's height, papel in light and mesa in dark with the band grain, scrolling on its own if it is taller than the screen, while the page behind does not scroll. The bar stays shown while the menu is open (it never hides on scroll then).
- The panel holds, in order, with the page's horizontal padding,
  - four links as rows, each 20px bold, at least 56px tall, separated by 1px rules at 12%; "Funciones" (`/#features`), "Cómo funciona" (`/#how-it-works`), "Conecta tu IA" (`/connect`) and "Sobre RedCheck" (`/about`), with their English text;
  - the language and theme buttons, as they are now, in a row 24px under the last rule;
  - two buttons side by side, each half the width minus the gap, 48px tall, radius 4px; "Iniciar sesión" with a 12% border and no fill, and "Crear cuenta" (`<APP_URL>/register`, "Create account") solid mesa with papel text (papel with mesa text in dark). With a session, the login button reads "Ir a mi panel" and goes to the dashboard, as now.
- The X, the Escape key, a link in the menu and widening the window to 1024px or more close it; closing gives focus back to the menu button. No fade or slide; it opens and closes at once.
- From 1024px up the navbar looks and behaves exactly as now; the menu button, "Funciones", "Cómo funciona" and "Crear cuenta" are not shown, and the menu is never a panel.
- Each element exists once in the page. The menu's group is the bar's right group from 1024px up and the panel below, by CSS; so `#lang-toggle`, `#theme-toggle`, `#smart-auth-btn` and `#smart-auth-text` keep their ids, and the session and language scripts reach the one element.
- The phone login icon (spec `specs/landing-nav-phone-login.md`) is replaced; below 1024px the login is a full button in the menu.

## The checks

`scripts/check-navbar.mjs` keeps running on `/`, `/connect/` and `/about/` at 360, 390, 430, 768, 1024 and 1440, in both languages, and checks instead

- below 1024, that the bar shows only the logo, the wordmark and the menu button, without overlap or overflow; that the menu is closed at first; that pressing the button opens the panel with `aria-expanded="true"`, the four links, the language and theme buttons and the two buttons all visible inside the viewport and not overlapping; that the language and theme buttons work from there; that Escape closes it and the menu button has focus; and that a link in it closes it;
- from 1024, what it checks now (one line, no overlap, the wordmark, the login text, both buttons work) and that the menu button, "Funciones", "Cómo funciona" and "Crear cuenta" are not shown.

The other checks that switch the language below 1024px click `#lang-toggle` through the DOM (`element.click()` in `page.evaluate`), since it is inside the closed menu there.

`scripts/check-design.mjs`'s id `nav-phone-login` checks that the wordmark is never hidden and that `Navbar.astro` has a menu button with `aria-controls` and `aria-expanded`, instead of the login's `sr-only` text.

`AGENTS.md` says how the navbar works below 1024px, pointing to this spec.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| navbar | The bar and the menu work at every width | `npm run check:navbar` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| copy | The copy rules hold | `npm run check:copy` exits 0 |
| features | The Features slides still pass | `npm run check:features-autoplay` exits 0 |
| chat | The connect chat still passes | `npm run check:connect-chat` exits 0 |
| picker | The /connect picker still passes | `npm run check:connect-picker` exits 0 |
| story | The Story band still passes | `npm run check:story` exits 0 |
| hero-phone | The hero on phones still passes | `npm run check:hero-phone` exits 0 |
| hero-fit | The hero still fits | `npm run check:hero-fit` exits 0 |
| hiw | HowItWorks still draws | `npm run check:hiw-draw` exits 0 |
| docs | The agent docs point to this spec | `grep -q specs/landing-nav-menu.md AGENTS.md` exits 0 |

## Out of scope

- The navbar from 1024px up.
- The footer's links.
