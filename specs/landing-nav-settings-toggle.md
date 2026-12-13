# Landing redesign; language and theme as segmented toggles in the menu

## Context

Below 1024px the language and theme controls are settings rows at the end of the menu, "Idioma" and "Tema" with their two options in text (spec `specs/landing-nav-settings.md`). The person prefers them back where the old buttons were, between the links and the account buttons, as toggles. They chose segmented toggles, each showing both options with the current one filled.

## Requirements

- Below 1024px the language and theme controls sit side by side in one row, between the links and "Iniciar sesión", 24px from each; the settings rows and their names ("Idioma", "Tema") are gone, and the menu's order is again the links, the controls, the account buttons.
- Each control is one segmented toggle, 40px tall, with a 12% border and a 4px radius, holding two segments at least 44px wide; "ES" and "EN" for the language, the sun and the moon for the theme. The current segment is filled in full ink (mesa with papel text, papel with mesa text in dark mode), the other has no fill and its text or icon at 64%. Pressing the toggle switches to the other option.
- `#lang-toggle`, `#theme-toggle` and `#lang-flag` keep their ids and behaviour, and the buttons keep their accessible names. From 1024px nothing changes (spec `specs/landing-nav-settings.md`).
- The menu's motion stays (spec `specs/landing-nav-menu-motion.md`), the controls coming in after the links and before the account buttons.

## The checks

`scripts/check-navbar.mjs`, below 1024px with the menu open, checks instead that the language and theme toggles are below "Sobre RedCheck" and above "Iniciar sesión", on one row, each 40px tall (within 1px); that each shows two segments at least 44px wide and no "Idioma" or "Tema"; and that the current segment's fill is full ink while the other has none.

`AGENTS.md`'s navbar bullet describes the toggles, pointing to this spec.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| navbar | The bar and the menu are as specified at every width | `npm run check:navbar` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| features | The Features slides still switch language | `npm run check:features-autoplay` exits 0 |
| docs | The agent docs point to this spec | `grep -q specs/landing-nav-settings-toggle.md AGENTS.md` exits 0 |

## Out of scope

- The bar from 1024px.
- What the language and theme switches do.
