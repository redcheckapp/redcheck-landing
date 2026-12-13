# Landing redesign; the full navbar from 1024px matches the menu

## Context

Below 1024px the navbar opens a menu with four links and two account buttons (spec `specs/landing-nav-menu.md`). From 1024px up it still shows the old bar; two links with icons ("Sobre RedCheck", "Conecta tu IA"), the language and theme buttons and a solid "Iniciar sesión", with no "Funciones", "Cómo funciona" or "Crear cuenta". The person wants the full bar to offer the same as the menu, laid out for a wide screen.

## Requirements

- From 1024px up the bar holds, left to right, the logo with its wordmark; the four links "Funciones", "Cómo funciona", "Conecta tu IA" and "Sobre RedCheck" (English as in the menu), as text without icons, 15px medium in mesa at 64% (papel in dark), full ink on hover; then, pushed to the right, the language and theme buttons, "Iniciar sesión" with a 12% border and no fill, and "Crear cuenta" solid mesa with papel text (papel with mesa text in dark). Both account buttons are 40px tall with a 4px radius.
- The link to the page being shown has `aria-current="page"` and full ink ("Conecta tu IA" on `/connect`, "Sobre RedCheck" on `/about`).
- It all fits on one line at 1024px and wider, in both languages, without overlap. If it does not fit at 1024px, the links' gap and padding shrink there, never the text size below 14px.
- With a session, the login button reads "Ir a mi panel" and goes to the dashboard, as now.
- Every element still exists once; the bar's group is still the menu below 1024px (spec `specs/landing-nav-menu.md`), and nothing below 1024px changes, motion included (spec `specs/landing-nav-menu-motion.md`).

## The checks

`scripts/check-navbar.mjs`, from 1024px, checks instead that the logo, the four links, the language and theme buttons, the login and "Crear cuenta" are all shown, in that order from left to right, each inside the viewport and at most 44px tall, without overlap and without the nav overflowing; that no link holds an icon; that the menu button is not shown; and that on `/connect/` and `/about/` the matching link has `aria-current="page"`.

`AGENTS.md`'s navbar bullet describes the bar from 1024px, pointing to this spec.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| navbar | The bar and the menu are as specified at every width | `npm run check:navbar` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| hero-fit | The hero still fits the first screen | `npm run check:hero-fit` exits 0 |
| docs | The agent docs point to this spec | `grep -q specs/landing-nav-desktop.md AGENTS.md` exits 0 |

## Out of scope

- The navbar below 1024px.
- The footer's links.
