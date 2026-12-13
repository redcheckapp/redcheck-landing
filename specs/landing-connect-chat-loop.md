# Landing redesign, part 12; the AI chat plays out in a loop

## Context

The "Tu agenda, desde tu IA" band (`ConnectAI.astro`, spec `specs/connect-ai.md`) shows a mock chat as one still picture; the person's message, "Usando RedCheck para crear tareas", the reply and the three tasks. A still picture does not show the process. The person wants a simple loop that plays it out; the message typed live, sent, the tool call working, and the reply streamed like an LLM's, ending on exactly the picture there is now.

## Requirements

### The loop

One cycle, then it starts again, for as long as the band is in view:

1. The conversation is empty; the input shows its placeholder.
2. The person's message is typed into the input a character at a time (about 30ms each), with a caret, on one line; if it is longer than the input, the start scrolls out of view to the left so the end being typed is always seen.
3. It is sent; the input goes back to its placeholder and the message shows as the bubble on the right.
4. "Usando RedCheck para crear tareas" shows, and a wave of light runs through its letters from left to right, again and again, for about 2.5s; each letter goes from the 64% gray to full ink and back, a little after the one before. Then it stays still, at 64%, as now.
5. The reply streams in a few characters at a time, like an LLM's; first "Hecho, he creado 3 tareas en RedCheck.", then each task row with its name and its day. A row's rules show when its first characters arrive.
6. The full picture holds for about 5s, exactly as the band is now; then the conversation fades out and the cycle starts again.

A whole cycle takes about 15s.

### Rules

- The chat window never changes size; everything not yet shown keeps its place, hidden, so nothing on the page moves.
- The end of every cycle is the markup there is now, text and classes; without the script, the chat is that still picture.
- Under `prefers-reduced-motion` nothing plays; the still picture shows.
- Off screen (under a quarter of the chat in view) or in a hidden tab, the loop pauses where it is and resumes from there.
- On a language change the cycle starts again from the empty conversation, in the new language; every text comes from the elements' own `data-es` and `data-en`, so no copy is duplicated in the script.
- The chat stays `aria-hidden`, as now; the script is inline, like the other bands'.
- Colors stay the band's own; mesa or papel at 64% and full, no new hue.

### Docs

`AGENTS.md` gets a "Connect AI chat" note on the loop, its steps and where it lives.

### The checks

`scripts/check-connect-chat.mjs` (run as `npm run check:connect-chat` after a build) serves `dist/` like the other checks and, at 1440 by 900 and at 360 by 800 with the band in view:

- the chat's height stays within 1px of its height at load during a whole cycle (sampled every 250ms);
- within 4s of load the input shows part of the message, and the bubble is hidden;
- at some point in the cycle the status line has one span per letter, animated;
- at about 13s, the bubble, the status, the reply and the three rows are visible, with the same text as the built page's markup;
- the cycle starts again (the bubble is hidden again) within 20s of load;
- with reduced motion, the still picture shows at load and stays;
- after switching to English, the end of the cycle shows the English texts.

### Screenshots

The agent shoots `.screenshots/connect-1440-light.png` at the end of a cycle and `.screenshots/connect-1440-typing.png` while it types, and checks them against this spec.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| copy | Copy rules still hold | `npm run check:copy` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| hero-fit | The hero still fits the first screen | `npm run check:hero-fit` exits 0 |
| slides | The features slides still work | `npm run check:features-autoplay` exits 0 |
| connect-chat | The chat loop works as above | `npm run check:connect-chat` exits 0 |
| shots | The chat screenshots exist | `ls .screenshots/connect-1440-light.png .screenshots/connect-1440-typing.png` exits 0 |

## Out of scope

- The band's text, list and link, and the `/connect` page.
- Any other chat content; the conversation stays the one there is now.
