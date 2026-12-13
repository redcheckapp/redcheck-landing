# Landing redesign; the connector URL on one line, with an icon copy button

## Context

On `/connect` the connector URL sits in a box with a "Copiar" button beside it (spec `specs/landing-connect-page.md`). On phones the URL, 16px with `break-all`, wraps onto two lines. The person wants it on one line, and the button as only its icon at every width. At 13px the URL needs about 242px and only about 234 are left at 360px beside a 44px button, so on phones it goes to 12px.

## Requirements

- At every width the copy button is a 44px square with only its icon; the word "Copiar" is hidden visually but stays its accessible name, and still changes on copy ("Copiado", "Copied"), so screen readers hear it. Since the word no longer shows, the icon turns into a check for the same 1.5s, so a copy is seen too. The URL and the button stay on one row.
- Below 640px the URL is 12px; from 640px it stays 16px. It never wraps.
- From 360px wide the whole URL shows on one line inside its box, with nothing cut off. Narrower screens scroll it sideways inside the box rather than wrap it.

## The checks

`scripts/check-connect-picker.mjs` also checks, on `/connect/` at 360, 390, 430 and 1440 wide, that the URL's box is one line tall (its height at most its line height plus its padding and border), that its content does not overflow it, that the copy button is beside it on the same row, at least 44px wide and tall, and shows no visible text, and that the button's accessible name holds "Copiar" (or "Copy" in English); and that after a click, with the clipboard granted, the button shows the check and its name holds "Copiado".

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| picker | The /connect page holds, URL included | `npm run check:connect-picker` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |

## Out of scope

- The URL itself and what the button copies.
- The rest of `/connect`.
