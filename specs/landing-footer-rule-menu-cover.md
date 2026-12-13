# Landing redesign; the footer's rule in light mode, and nothing showing through the menu

## Context

Two loose ends. In light mode the footer is the tint, like the Story band on `/about` above it, and it has no top rule there (only `dark:border-t`), so the letter runs into the footer with nothing between them; spec `specs/landing-sections.md` gives every band a 1px rule at 12% on its top edge. And in a screenshot of the open menu at 768 by 800 (spec `specs/landing-nav-menu.md`), part of the hero's headline seemed to show near the panel's bottom edge, though the check's corner points found the panel on top.

## Requirements

- The footer has a 1px top rule at 12% in both themes (mesa in light, papel in dark), like every band.
- The open menu covers the page below the bar entirely at every width below 1024px; nothing of the page shows through it or past its bottom edge. If something does, it is fixed at its cause, not by covering it again.

## The checks

`scripts/check-design.mjs` adds the id `footer-rule`; the `<footer>` in `Footer.astro` has `border-t` and `border-mesa/12` outside any `dark:` variant.

`scripts/check-navbar.mjs`, below 1024px with the menu open and still, takes `document.elementFromPoint` on a grid of points over the panel (every 40px across and down, from just under the bar to 2px above the viewport's bottom) and fails on any point whose element is not inside `#nav-menu`.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| footer | The footer has its rule in both themes | `node scripts/check-design.mjs footer-rule` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| navbar | The menu covers the page at every width | `npm run check:navbar` exits 0 |

## Out of scope

- The navbar from 1024px up.
- The menu's contents and motion.
