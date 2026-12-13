# Landing redesign, part 18; connecting your AI becomes the first feature

## Context

The home page has its own "Tu agenda, desde tu IA" band (`ConnectAI.astro`, specs `specs/connect-ai.md`, `specs/landing-sections.md` and part 12, `specs/landing-connect-chat-loop.md`); the intro, three points on signing in, permissions and revoking, the "Cómo conectarlo" link and the looping mock chat. The three points repeat what `/connect` already says. The person wants the band folded into the Features slides (parts 6 to 9) as their first slide, with the looping chat as its picture, so the home page is one band shorter and the feature that sets RedCheck apart opens the carousel.

## Requirements

### The new first slide

- The Features slides get a fifth slide, first in order, with the same structure as the others; its name "Tu agenda, desde tu IA" / "Your planner, from your AI" with the pen line, its text, and its frame.
- Its text is the band's intro as it is now; "Conecta RedCheck con Claude, ChatGPT o Gemini y pídeles lo que harías tú: "¿qué tengo hoy?", "apúntame estas cinco tareas", "organízame la semana"." / "Connect RedCheck to Claude, ChatGPT or Gemini and ask for what you'd do yourself: "what's on today?", "add these five tasks", "plan my week"."
- Under the text, before the frame, the "Cómo conectarlo" / "How to connect it" link to `/connect`, an underlined text link like the hero's "Crear cuenta". It is a link, so a click on it never holds the slide.
- In the frame, instead of a screenshot, the mock chat of part 12, centred, `aria-hidden`, with its loop, its rules (it never changes size, its last frame is its markup, still under reduced motion and without the script, a language change starts it again) and its colors.

### The chat in the frame

- From md up the frame stays 4 to 3, at most 600 by 450 (part 7), and the whole chat fits inside it with the frame's padding; for that it is compact at every width, with 14px text (13px for its small lines), tighter padding and gaps, and the "Tu IA" bar kept.
- On phones the chat is more compact still; no "Tu IA" bar, 13px text, and the frame of this slide alone grows from 4 to 3 to the chat's height, so it reads. The band already takes the tallest slide's height, so it does not move when the slides change; the other slides keep their 4 to 3 frames.
- The chat's loop follows its slide. Each time its slide comes in (on load, by its turn, or by hand), the chat starts again from the empty conversation; while another slide is shown it is stopped. Within its slide, after the reply it holds the full picture until the slide passes; it does not fade and start again while its slide is still shown, unless the slide is paused or held long enough for a whole cycle plus its 5s hold, in which case it loops as in part 12.

### The timer

- Each slide's time is its pen line's duration. The other four keep 7s; this one lasts 14s, enough for the whole conversation to play and the full picture to be seen for a few seconds before the next slide. Its pen line draws over those 14s, so the person sees it lasts longer.
- Everything else in parts 6 to 9 holds; Anterior, Siguiente, swipe, drag, the arrow keys, the pauses and the hold. The counter reads "1 de 5".

### The home page

- `ConnectAI.astro` goes, and the home page loses the "Tu agenda, desde tu IA" band; the three points (signing in, permissions, revoking) are not shown on the home page any more, since `/connect` has them. The chat's markup and script move to a component of their own, `src/components/ConnectChat.astro`, used by the Features slide. The navbar's and the footer's "Conecta tu IA" links stay, to `/connect`.
- What `specs/connect-ai.md` asks of the home page section is replaced by this slide; this spec amends it, part 2 and part 12, which are not edited.

### Docs

`AGENTS.md`; the Features slides note says there are five, the first being the connect slide with the chat, 14s, and the per slide timer; the Connect AI chat note says it lives in `ConnectChat.astro`, inside that slide, and restarts with it; the Connect AI line about `ConnectAI.astro` goes.

### The checks

- `scripts/check-features-autoplay.mjs` follows five slides; the first passes after 14s (not before 13s, and by 15s), the others after 7s; at 1440 by 900 every frame, the chat's included, is at most 600 by 450, and the chat fits inside its frame; at 360 by 800 the screenshot slides' frames stay 312 by 234 within 1px, the chat fits inside its frame, and the band keeps its height while the slides change. All its other checks keep passing with the new count.
- `scripts/check-connect-chat.mjs` checks the chat inside its slide, at 1440 by 900 and 360 by 800; it keeps its size during a cycle, types, waves and streams, ends on its markup within 13s of its slide coming in, holds it while the slide is shown, starts again from empty when its slide comes back after Siguiente and Anterior, stays still under reduced motion, and ends on the English texts after a language change.
- `scripts/check-design.mjs` adds the id `connect-feature`; `src/components/ConnectAI.astro` does not exist, `src/pages/index.astro` does not mention it, and `src/components/Features.astro` uses `ConnectChat`.

### Screenshots

The agent shoots `.screenshots/features-1440-light.png`, `.screenshots/features-1440-dark.png` and `.screenshots/features-360-light.png` with the band in view at the end of the chat's conversation, and checks them against this spec.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| copy | Copy rules still hold | `npm run check:copy` exits 0 |
| connect-feature | The band is gone and the slide uses the chat | `node scripts/check-design.mjs connect-feature` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| hero-fit | The hero still fits the first screen | `npm run check:hero-fit` exits 0 |
| slides | Five slides, the first 14s, sizes as above | `npm run check:features-autoplay` exits 0 |
| chat | The chat loops inside its slide | `npm run check:connect-chat` exits 0 |
| picker | The /connect picker still works | `npm run check:connect-picker` exits 0 |
| shots | The band screenshots exist | `ls .screenshots/features-1440-light.png .screenshots/features-1440-dark.png .screenshots/features-360-light.png` exits 0 |

## Out of scope

- The `/connect` page.
- The other four features, their texts and their screenshots.
- `public/llms.txt`, `public/auth.md` and the JSON-LD, unless they point at the removed band by its anchor; then the anchor is updated and the report says so.
