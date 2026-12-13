# Landing redesign; the footer gets its top padding back

## Context

Adding the footer's top rule (spec `specs/landing-footer-rule-menu-cover.md`) joined two classes into `dark:border-papel/12pt-16`, so Tailwind drops both. The footer lost its 64px top padding, and its content now touches the band above it (the red "Empieza hoy." on the home page), and the rule lost its dark mode color. The `footer-rule` check only looked for `border-t` and `border-mesa/12`, so it missed it.

## Requirements

- The `<footer>` carries `dark:border-papel/12` and `pt-16` as separate classes again, so its content starts 64px below its top rule and the rule is papel at 12% in dark mode.
- `node scripts/check-design.mjs footer-rule` also requires `dark:border-papel/12` and `pt-16` among the footer's classes, and fails on any class that joins two utilities (one holding a `/` followed by letters, like `papel/12pt-16`).

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| footer | The footer's rule and padding are in place | `node scripts/check-design.mjs footer-rule` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |

## Out of scope

- The footer's content and layout.
- The closing band above it.
