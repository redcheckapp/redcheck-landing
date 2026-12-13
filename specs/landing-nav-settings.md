# Landing redesign; quieter language and theme controls in the navbar

## Context

The language and theme buttons (spec `specs/landing-nav-controls.md`) are two bordered 36px squares. From 1024px they sit next to the bordered "Iniciar sesión" and the solid "Crear cuenta", four boxes in a row (spec `specs/landing-nav-desktop.md`); in the menu below 1024px they are two loose squares between the links and the account buttons (spec `specs/landing-nav-menu.md`). The person dislikes both. They chose plain controls without a box on the bar, and settings rows at the end of the menu.

## Requirements

- From 1024px the language button shows the code of the language it switches to ("EN" or "ES") as text and the theme button its moon or sun, with no border and no fill, in mesa at 64% (papel in dark), full ink on hover, as the links. A 1px rule at 12%, 20px tall, separates them from the account buttons. The bar still fits one line at 1024px in both languages.
- Below 1024px the controls are two rows at the end of the menu, after "Iniciar sesión" and "Crear cuenta", each at least 48px tall and as wide as the menu, with a 12% rule between them and above the first. Each row is one button; its name on the left, 16px ("Idioma"/"Language", "Tema"/"Theme"), and its two options on the right ("Español" and "English", "Claro"/"Light" and "Oscuro"/"Dark"), the current one in full ink and the other at 64%. Pressing the row switches to the other option. The language names stay in their own language.
- `#lang-toggle`, `#theme-toggle` and `#lang-flag` keep their ids and behaviour, so the scripts and checks that use them still work; every element still exists once, and the buttons keep their accessible names.
- The links keep their order and the menu its motion (spec `specs/landing-nav-menu-motion.md`), the rows coming in last. The focus order follows what is shown at each width.

## The checks

`scripts/check-navbar.mjs` also checks, below 1024px with the menu open, that the language and theme rows are below "Crear cuenta", in that order, at least 48px tall and at least 90% of the menu's inner width; that each holds its name and both options; and that the current option is full ink and the other is not. From 1024px it checks that the language and theme buttons have no border and no background, that their names ("Idioma", "Tema") and options are not shown, and that a 1px rule is shown between the theme button and the login.

`AGENTS.md`'s navbar bullet describes the controls at both widths, pointing to this spec.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| navbar | The bar and the menu are as specified at every width | `npm run check:navbar` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| hero-fit | The hero still fits the first screen | `npm run check:hero-fit` exits 0 |
| features | The Features slides still switch language | `npm run check:features-autoplay` exits 0 |
| docs | The agent docs point to this spec | `grep -q specs/landing-nav-settings.md AGENTS.md` exits 0 |

## Out of scope

- What the language and theme switches do, and the cookies they write.
- The footer.
