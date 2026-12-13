# Landing redesign; the menu's toggles line up with the login button

## Context

Below 1024px the language and theme toggles sit side by side above "Iniciar sesión" and "Crear cuenta" (spec `specs/landing-nav-settings-toggle.md`). Their left edge matches the login's, but the pair ends past the login's right edge, so the two rows do not line up. The person wants the toggles aligned with the login button.

## Requirements

- Below 1024px the two toggles together span exactly the login button's width; the language toggle's left edge on the login's left edge, the theme toggle's right edge on the login's right edge, 12px apart, each half of what is left. Their segments share each toggle's width equally.
- Everything else in the toggles stays (spec `specs/landing-nav-settings-toggle.md`), and nothing changes from 1024px.

## The checks

`scripts/check-navbar.mjs`, below 1024px with the menu open, also checks that the language toggle's left edge and the theme toggle's right edge are within 1px of the login's, and that the two toggles are equally wide (within 1px).

`AGENTS.md`'s navbar bullet mentions it, pointing to this spec.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| navbar | The bar and the menu are as specified at every width | `npm run check:navbar` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| docs | The agent docs point to this spec | `grep -q specs/landing-nav-toggles-align.md AGENTS.md` exits 0 |

## Out of scope

- The bar from 1024px.
- The account buttons.
