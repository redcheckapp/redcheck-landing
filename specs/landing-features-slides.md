# Landing redesign, part 6; the features as slides

## Context

Parts 4 and 5 (`specs/landing-features-autoplay.md`, `specs/landing-features-mobile.md`) made Features an index of four titles that plays on its own, with the chosen title's pen line as its progress. Seen on both screens, the person wants one feature at a time instead of the list of titles; its name, its text and its screenshot right under the text, passing to the next from right to left with a soft slide when the time is up. The pen line under the name stays, so people see when it will move on.

They also want to pass the features by hand, and agreed on these points. Under the screenshot go text links "Anterior" and "Siguiente" and a counter "2 de 4". Swiping on phones and dragging on a computer also pass them. After a manual change the autoplay goes on, from the new feature. The pointer over the screenshot pauses it, and a tap or click on the screenshot holds it until the next tap or click. The four short pen dashes as an indicator, one per feature, were the other option the person liked; they are kept for later (see Out of scope).

This replaces the index of parts 2, 4 and 5 at every width. Their frame, screenshots, copy, 7 second interval, pen line progress, off screen and hidden tab pauses, and reduced motion rule still hold.

## Requirements

### One feature at a time

- Once the script runs, the band shows one feature, a slide; its name (Atkinson 800, 28px from md up, 22px on phones) with the pen line under it, then its text, then its framed screenshot right under the text, then the controls. Without the script the four features stack as in part 2.
- The slides share one grid cell, so the band takes the tallest slide's height and nothing below it moves when the slide changes. A slide not shown is `visibility: hidden` and `inert`.
- From md up the slide is at most 880px wide, left aligned in the page's column, and the frame keeps part 2's rules but at 16 to 10, so the whole slide fits a 1440 by 900 screen. On phones it takes the column's width and the frame stays 4 to 3.
- The list of titles (`tablist`) and the "Pausar" button go.

### Passing on its own

- Every 7 seconds the next slide comes in from the right while the current one leaves to the left, over 400ms, easing out, as one movement (name, text and screenshot together); after the last comes the first, still from the right.
- The pen line under the name draws from left to right over those 7 seconds, as in part 4, and is the only sign of the time left.
- It starts when at least half of the band's slides are on screen, and pauses off screen and in a hidden browser tab.

### Passing by hand

- Under the frame, on one line; the counter on the left ("1 de 4" / "1 of 4", Atkinson 14px at 64%), and on the right "Anterior" / "Previous" and "Siguiente" / "Next" as underlined text links like the hero's "Crear cuenta", with no arrows or icons. They are buttons, reachable by Tab, and wrap around (Anterior from the first goes to the last).
- Swiping on a phone or dragging with the mouse across the frame passes it; more than 40px to the left goes to the next, to the right to the previous. The slide changes when the finger or button is released; it does not follow the finger.
- With focus inside the band, the left and right arrow keys pass it.
- A manual change slides the same way, from the right for "Siguiente" and from the left for "Anterior", and the 7 seconds start again from the new slide; autoplay goes on.

### Pausing

- The pointer over the frame pauses it, and leaving the frame resumes it.
- A tap or click on the frame (moving less than 10px) holds it; the line freezes where it is and "En pausa" / "Paused" shows after the counter, at 64%. The next tap or click on the frame resumes it. A finger kept down on the frame pauses it for as long as it is down.
- Focus inside the band pauses it, so keyboard users are never chased by it.
- A manual change while held keeps it held.

### Accessibility and motion

- The band's slides sit in a region with `aria-roledescription="carousel"` and a label; each slide is a group with `aria-roledescription="slide"` and a label like "2 de 4". No `aria-live`; autoplay never moves focus or scrolls the page.
- Under `prefers-reduced-motion` it never passes on its own, and a manual change is instant, with no slide.
- Every visible string has `data-es` and `data-en`.

### Docs

`AGENTS.md`'s Features note is rewritten for the slides; one slide at a time, the 7s pen line timer, the controls, swipe and drag, the pauses and the tap hold, and `npm run check:features-autoplay`.

### The checks

`scripts/check-features-autoplay.mjs` is rewritten for the slides. At 1440 by 900 and at 360 by 800 (the phone with touch), with the band in view, it fails if any of these does not hold.

- Exactly one slide is visible.
- After 8 seconds the second slide is shown.
- With the pointer over the frame for 8 seconds the slide does not change (desktop).
- After a click on the frame and the pointer moved away, the slide does not change in 8 seconds, and "En pausa" is visible; a second click resumes it and within 8 seconds it changes (desktop). A tap does the same on the phone.
- "Siguiente" shows the next slide and "Anterior" the previous, wrapping from the first to the last, and after "Siguiente" the slides keep passing on their own.
- Dragging the frame 100px to the left with the mouse shows the next slide (desktop).
- The band's height does not change by more than 1px between the first and the second slide (phone).
- With reduced motion the first slide is still shown after 8 seconds.

### Screenshots

The agent shoots `.screenshots/slides-1440-light.png`, `.screenshots/slides-1440-dark.png`, `.screenshots/slides-360-light.png` and `.screenshots/slides-360-dark.png` with the band in view (a fresh dev server, or the person's if it shows the new styles), opens them and checks one slide, the text above the screenshot, the controls and the line partly drawn.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| copy | Copy rules still hold | `npm run check:copy` exits 0 |
| design-all | Every part 1 check still passes | `npm run check:design` exits 0 |
| hero-fit | The hero still fits the first screen | `npm run check:hero-fit` exits 0 |
| slides | The slides pass, pause, hold and move by hand as above | `npm run check:features-autoplay` exits 0 |
| shots | The slides screenshots exist | `ls .screenshots/slides-1440-light.png .screenshots/slides-1440-dark.png .screenshots/slides-360-light.png .screenshots/slides-360-dark.png` exits 0 |

## Out of scope

- The indicator of four short pen dashes under the frame, one per feature and each a way to jump to it. The person liked it too; it is left for a later spec, to try against the counter once the slides are seen.
- The features' copy and screenshots, including the day history and routines images still pending.
- The slide following the finger while it moves.
- Every other band, and `redcheck-frontend`.
