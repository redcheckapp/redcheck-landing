# Landing redesign; language and theme in the navbar

## Context

The language and theme buttons float in the bottom left corner (`FloatingControls.astro`, rendered by `Layout.astro`). On phones they cover the hero's second number on the first screen, and the left edge of the text of every band as you scroll. The person wants them in the navbar, at every width, and no longer floating.

## Requirements

### The controls

- The language and theme buttons move into the navbar's right group, between "Conecta tu IA" and the login button, at every width and on every page that uses `Layout.astro` (the home page and /connect). Nothing floats in the bottom left corner any more; the scroll to top button stays as it is.
- They keep their ids (`lang-toggle`, `lang-flag`, `theme-toggle`), labels, behaviour and script; the language button still shows the code of the language it switches to, and the theme button the moon or the sun.
- They are square, 32px below 640px and 36px from 640px up, with the navbar's 4px radius, a 1px rule at 12% and no fill of their own, so they read as quiet tools next to the solid login button. Focus outline in boli, as now.
- The component is renamed from `FloatingControls.astro` to `NavControls.astro`, rendered by `Navbar.astro`, and `Layout.astro` no longer renders it.

### Room on phones

- Below 640px the word "REDCHECK" next to the logo is hidden, and the red logo icon stays (it keeps an accessible name, "RedCheck"). From 640px up it shows as now.
- At every width from 360px up nothing in the navbar overlaps or wraps, and the navbar does not overflow.

### Docs

`AGENTS.md` says the language and theme are toggled from the navbar (instead of the floating controls, bottom left) and that the swap script lives in `NavControls.astro`, pointing to this spec.

### The checks

A new `scripts/check-navbar.mjs` (run as `npm run check:navbar`, after a build), on `/` and `/connect/`, at 360, 390, 430, 768, 1024 and 1440 wide;

- `#lang-toggle` and `#theme-toggle` are inside `#smart-navbar-container`, visible and inside the viewport;
- the logo, the connect link, the two controls and the login button do not overlap each other, each is one line tall, and the nav's `scrollWidth` equals its `clientWidth`;
- below 640px the word "REDCHECK" is not displayed, from 640px up it is;
- clicking `#lang-toggle` sets `<html lang>` to `en`, and clicking `#theme-toggle` toggles the `dark` class on `<html>`;
- nothing fixed sits in the bottom left quarter of the viewport.

`scripts/check-design.mjs` adds the id `nav-controls`; `src/components/FloatingControls.astro` is gone, `src/layouts/Layout.astro` does not mention `FloatingControls` or `NavControls`, and `src/components/Navbar.astro` renders `NavControls`.

### Screenshots

The agent shoots `.screenshots/nav-360-light.png`, `.screenshots/nav-360-dark.png` and `.screenshots/nav-1440-light.png` and checks the navbar looks tidy and the hero's numbers are uncovered.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| copy | Copy rules still hold | `npm run check:copy` exits 0 |
| nav-controls | The controls live in the navbar | `node scripts/check-design.mjs nav-controls` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| navbar | The navbar holds the controls at every width | `npm run check:navbar` exits 0 |
| hero-fit | The desktop hero still fits and switches language | `npm run check:hero-fit` exits 0 |
| hero-phone | The phone hero still passes | `npm run check:hero-phone` exits 0 |
| picker | The /connect picker still switches language | `npm run check:connect-picker` exits 0 |
| chat | The connect chat still passes | `npm run check:connect-chat` exits 0 |
| features | The Features slides still pass | `npm run check:features-autoplay` exits 0 |
| hiw | HowItWorks still passes | `npm run check:hiw-draw` exits 0 |
| docs | The agent docs point to this spec | `grep -q specs/landing-nav-controls.md AGENTS.md` exits 0 |
| shots | The navbar screenshots exist | `ls .screenshots/nav-360-light.png .screenshots/nav-360-dark.png .screenshots/nav-1440-light.png` exits 0 |

## Out of scope

- The navbar's auto hide on scroll, the login button and the connect link.
- The scroll to top button.
- The app's own navbar in `redcheck-frontend`.
