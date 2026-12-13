# Landing redesign; the hero on phones, and a green demo button

## Context

On phones the hero's task list breaks; at 28px the tasks wrap to two lines, so the first task's strike splits in two and the check lands on its second line, and the other tasks wrap too. It looks careless next to the desktop list. Separately, the person wants the "Probar la demo" button in hecho, the green used elsewhere on the page.

## Requirements

### The demo button

- "Probar la demo" is `bg-hecho`, with its text in mesa (`text-mesa`) in both themes, since papel on hecho is about 2.6:1 and mesa on hecho about 7.5:1. Hover is `bg-hecho/90`, and its focus outline is hecho. Its shape, size and copy stay.
- "Crear cuenta" does not change.

### The list on phones (below 640px)

- Every task is one line at every width from 360 to 639px, in both languages. To fit, below 640px each task shows a shorter text, with the same meaning and in the same casual tone, held in its own `data-es` and `data-en` pair (shown only below 640px; the full text is shown from 640px up). Below 640px the task size goes from 28px to between 22 and 26px, whatever fits best. The rule stays 44px, and the text keeps its baseline on a rule.
- The first task's short text is struck by the same two word by word pen strokes and checked by the same check, in the same sequence; the strike reads as one line.
- The check stays inside the viewport and covers neither the day under it nor the next task. It may be smaller than on desktop (no less than 1.25 rules wide).
- The numbers and the days stay as they are, the days on the rule under their task.
- Reduced motion and the language swap keep working; the strokes of the hidden variant (short or full, es or en) never show.

### From 640px up

Nothing changes in the list; `npm run check:hero-fit` still passes.

### The checks

A new `scripts/check-hero-phone.mjs` (run as `npm run check:hero-phone`, after a build), at 360, 390 and 430 wide by 800 tall, in both languages, after the pen ends;

- every visible task's text is one line (its height is one rule, within 1px);
- the check's box is inside the viewport and does not intersect the first day's text box or the second task's text box;
- the page's `scrollWidth` equals the viewport width.

At 1440 by 900 it checks the demo button's background is `rgb(0, 184, 124)` and its text `rgb(11, 17, 32)`, in both themes.

`scripts/check-design.mjs` adds the id `hero-cta-green`; the demo link in `Hero.astro` has `bg-hecho` and `text-mesa`, and no `bg-boli`.

### Docs

`AGENTS.md` gets a short note in the hero's paper bullet that below 640px each task has a short text so it stays on one line, pointing to this spec.

### Screenshots

The agent shoots `.screenshots/hero-360-light.png`, `.screenshots/hero-360-dark.png`, `.screenshots/hero-390-en-dark.png` and `.screenshots/hero-1440-light.png` after the pen ends, and checks the list looks as clean as on desktop.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| copy | Copy rules still hold | `npm run check:copy` exits 0 |
| cta | The demo button is green with mesa text | `node scripts/check-design.mjs hero-cta-green` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| phone | The list stays on one line per task on phones | `npm run check:hero-phone` exits 0 |
| fit | The desktop hero still fits | `npm run check:hero-fit` exits 0 |
| docs | The agent docs point to this spec | `grep -q specs/landing-hero-phone.md AGENTS.md` exits 0 |
| shots | The hero screenshots exist | `ls .screenshots/hero-360-light.png .screenshots/hero-360-dark.png .screenshots/hero-390-en-dark.png .screenshots/hero-1440-light.png` exits 0 |

## Out of scope

- The headline, the lead and "Crear cuenta".
- The list from 640px up.
- The app's own buttons in `redcheck-frontend`.
