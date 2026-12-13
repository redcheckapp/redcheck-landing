# Landing redesign; the hero's days beside their tasks on phones

## Context

Below 640px the hero's list puts each task's day on the rule under the task (spec `specs/landing-hero-phone.md`), while from 640px up the day sits on the same line, to the right. The person wants the phone list to read like the desktop one, with the day beside its task.

## Requirements

### The rows below 640px

- Each row is one line; the number, the task and its day share one rule, with the day right aligned in its own column (the desktop layout, `grid-cols-[2rem_1fr_auto]`), in 14px at 64%, its baseline on the rule.
- The rows stay one blank rule apart, so the list is shorter than now.
- To fit, below 640px the days show a short form, held in their own `data-es` and `data-en` pair and shown only there; "jue", "vie" and "sin prisa" in Spanish, "Thu", "Fri" and "no rush" in English. The tasks go to 22px, and their short texts may get shorter still, with the same meaning and tone, where one does not fit (as a start, "Entregar Redes" and "Estadística, tema 4" in Spanish). From 640px up the full days and texts show as now.
- There is at least 12px between the end of a task's text and its day, and the first task's check covers neither its day nor the second task, and stays inside the viewport.
- Reduced motion and the language swap keep working, and the hidden variants' strokes never show.

### From 640px up

Nothing changes; `npm run check:hero-fit` still passes.

### The checks

`scripts/check-hero-phone.mjs` changes, at 360, 390 and 430 wide, in both languages and both themes, after the pen ends;

- every row is one rule tall (within 1px), and its day's text box lies within its task's line box vertically, starts at least 12px right of the task's text and ends inside the viewport;
- the check is inside the viewport and does not intersect the first day's text box or the second task's text box;
- the page's `scrollWidth` equals the viewport width;
- the demo button part at 1440 stays as it is.

### Docs

`AGENTS.md`'s note on the phone hero says the days sit beside their tasks in a short form, pointing to this spec.

### Screenshots

`check-hero-phone.mjs` still saves `.screenshots/hero-360-light.png`, `.screenshots/hero-360-dark.png`, `.screenshots/hero-390-en-dark.png` and `.screenshots/hero-1440-light.png`; the agent opens them and checks the rows look like the desktop list.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| copy | Copy rules still hold | `npm run check:copy` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| phone | The phone rows hold task and day on one line | `npm run check:hero-phone` exits 0 |
| fit | The desktop hero still fits | `npm run check:hero-fit` exits 0 |
| docs | The agent docs point to this spec | `grep -q specs/landing-hero-phone-days.md AGENTS.md` exits 0 |
| shots | The hero screenshots exist | `ls .screenshots/hero-360-light.png .screenshots/hero-360-dark.png .screenshots/hero-390-en-dark.png .screenshots/hero-1440-light.png` exits 0 |

## Out of scope

- The list from 640px up.
- The headline, the lead and the buttons.
