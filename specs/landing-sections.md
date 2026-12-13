# Landing redesign, part 2; the sections below the hero

## Context

Part 1 (`specs/landing-base-hero.md`) laid the fonts, the palette tokens and the navbar, and rebuilt the hero as ruled paper corrected by a red pen. Everything below it is still a SaaS template; centered text, a black sans heading with one word in red in every section, `rounded-2xl` cards with soft shadows, a pill label, gradient text, blurred glows, arrows in buttons and meta strings joined with middle dots.

The references (Lando Norris, Because Recollection, Hermes Agent, Awwwards winners) work the other way. Full-width bands that change color hard, a serif against a strong sans, left alignment, texture instead of boxes, large imagery and one hand-made mark. This spec turns the rest of the page into bands of one notebook. The hero stays the only loud moment and the only place the pen moves.

Part 1 was marked done without anyone looking at the page, and the dev server was serving stale styles. So this spec also makes screenshots part of the work; nothing here is done until it has been seen.

Amended after the first build, seen in screenshots. The Features rows read as ugly (empty space beside screenshots cut at the edge, each a different height, old screenshots enlarged past their size), the founder's photo in red duotone did not work, and the chat as plain type was hard to read as a conversation with an assistant. Features becomes an index with one framed screenshot, the photo goes back to its own colors, and the chat gets an elegant window. The Problem backlog drops to 6% and follows the page's language, as decided during review.

Amended again after switching themes in the browser. In light mode the near-black bands (Problem, ConnectAI, the footer) and the screenshot frames broke the page too abruptly. They become a soft tint of mesa in light mode, so a band change reads by tone, rule and grain instead of a jump to black; dark mode keeps its bands, and the closing band stays boli in both as the one strong block.

## Requirements

### Bands

Each section is a full-width band with the page's column inside it (`max-w-6xl`, `px-6`), its text left aligned. Bands meet edge to edge, with no gaps, cards or rounded containers between them.

| Section | Light mode | Dark mode |
|---|---|---|
| Hero (part 1) | papel | mesa |
| Problem | tint, mesa text | carpeta |
| Features | papel | mesa |
| HowItWorks | papel, on ruled paper | mesa, on ruled paper |
| ConnectAI | tint, mesa text | carpeta |
| Story | papel | mesa |
| FinalCTA | boli, papel text | boli, papel text |
| Footer | tint, mesa text | mesa |

The tint is mesa at 6% over papel, a soft gray of the brand's dark; never white, never near black. In light mode every band boundary between papel and tint carries a 1px rule (mesa at 12%); in dark mode mesa and carpeta are close, so every boundary there carries a 1px rule (papel at 12%). Every band carries the grain, so bands read apart by tone, rule and texture, not by a jump in color. Where two bands of the same color meet (Features and HowItWorks) the same rule separates them in both modes.

The grain is the hero's tile (the same `feTurbulence` SVG in a `data:image/svg+xml` URI, about 200px, 4 to 5%), defined once in `global.css` as a class the bands share; mesa specks on light bands and on the tint, papel specks on dark ones. As in the hero, no CSS or SVG `filter` is applied to a band for it.

### Type

- Fraunces only for section headings, at section size; from md up between 48 and 56px, 36px on phones, weight 600, line height about 1.05, `text-balance`, never a word set apart by color, weight or italics. The giant Fraunces is the hero's alone. Problem and FinalCTA use the same size as every other section.
- Everything else is Atkinson Hyperlegible Next; feature and step titles in weight 800 at about 28px, body at 18 to 21px with line height 1.5 and at most 60ch, secondary text at 64%.
- Copy is sentence case ("Progreso visual constante", "Aviso legal").

### Problem

- Heading "La lista infinita paraliza." / "The endless list freezes you." and one line under it; "Decenas de entregas y repasos sin saber por dónde empezar agobian. RedCheck decide el orden y tú solo haces." / "Dozens of deadlines and reviews with no idea where to start is overwhelming. RedCheck picks the order and you just do the work."
- Behind the text, a long list of made-up student tasks (twenty or more, in Atkinson, at 6% of the text color, mesa in light mode and papel in dark, so the text over it reads easily) fills the band as texture, cut off at its edges. The list is `aria-hidden="true"`, and each task carries `data-es`/`data-en` so it follows the page's language.

### Features

- Heading "Funciones pensadas para ti." / "Features built for you.", nothing accented.
- An index from md up. On the left the four titles, stacked, in Atkinson 800 at about 28px; the selected one at full color with a short boli pen line under it (static, a drawn SVG path, not an animation), the others at 64%. On the right the selected feature's screenshot in its frame, and its text under the frame. Choosing a title shows its feature; the titles are buttons in a `tablist` with `aria-selected`, reachable by keyboard (Tab and the arrow keys), and the change is instant, with no transition. The first feature is selected on load. The script is small, inline and vanilla.
- On phones there is no index; the four features stack, each its title, its text and its framed screenshot. Without the script, the desktop layout falls back to the same stack, so nothing is hidden. No carousel and no swipe hint.
- The frame is the same for every feature; a panel in the tint in light mode and carpeta in dark mode, never near black on a light page, with the grain, a 4px radius and a 1px border at 12%, one fixed aspect ratio (about 4 to 3), with the screenshot centered inside at most its own pixel size and a margin around it, never enlarged and never cut. No shadow, blur or tinted frame.
- Screenshots keep the `<picture>` pattern in `AGENTS.md` (WebP plus fallback, width and height, lazy).
- Feature 3 becomes the day history. Title "Vuelve a cualquier día" / "Go back to any day"; text "Abre un día pasado y mira qué tenías, qué hiciste y qué quedó pendiente." / "Open a past day and see what you had, what you did and what was left." The person adds its screenshots as `public/images/history-{es,en}-{light,dark}.{png,webp}`. If they are not there when the work starts, the row keeps the current night mode media with the new copy and the report says so.
- No icon tiles above the titles.

### HowItWorks

- Heading "Sin curva de aprendizaje." / "No learning curve."
- Three steps on the hero's ruled paper (rules at 6%, the same data URI approach), in three columns from md up and stacked on phones, each a hand-drawn number, a title and two lines. No cards, icons, connecting line, carousel, tap hint or ripple.
- The numbers are the hero's handwritten 1, 2 and 3 (same paths), drawn static, with no `pen-stroke` class and no animation, in the text color (mesa in light mode, papel in dark), never boli.
- Steps; "Apunta tus tareas" / "Write down your tasks", "Añade tus asignaturas y tus tareas, prácticas y exámenes con su fecha límite." / "Add your subjects and your tasks, labs and exams with their due dates." Then "Pide el plan" / "Ask for the plan", "SmartCheck AI cruza tus tareas, detecta los cuellos de botella y te da el plan de hoy." / "SmartCheck AI looks across your tasks, spots the bottlenecks and gives you today's plan." Then "Ve tachando" / "Cross them off", "Céntrate en la lista que tienes delante y marca cada tarea al terminarla." / "Focus on the list in front of you and check off each task as you finish it."

### ConnectAI

- Heading "Tu agenda, desde tu IA." / "Your planner, from your AI.", nothing accented. The intro and the three points keep their words, without icon tiles. "Cómo conectarlo" becomes an underlined text link like the hero's "Crear cuenta", with no arrow, and the "Claude, ChatGPT, Gemini" line under it goes (the intro already names them).
- The chat mock stays HTML and `aria-hidden`, in an elegant chat window that no one could mistake for a real assistant (no product's logo, name or colors). The window is a panel with a 1px border at 12% and a 4px radius, papel in light mode and mesa in dark (so it stands off the band in both). Inside, the person's message as a bubble on the right (mesa at 6% in light mode, papel at 8% in dark, 4px radius); then the reply on the left, opened by a small sentence case line at 64% saying it is using RedCheck to create tasks, followed by the three created tasks drawn like the hero's list (Atkinson 800 task, its day at 64% on the right, a 12% rule between them); at the bottom an inactive input bar with the placeholder "Pregúntale lo que quieras" / "Ask it anything". No avatars, no middle dots.
- What `specs/connect-ai.md` requires of this section still holds.

### Story

- The photo, large, in its own colors as it is, with no duotone, tint or filter; a 4px radius, and no glow, floating profile card, hover scaling or border frame. Under it, in plain text, "Paco Molina, creador de RedCheck" / "Paco Molina, creator of RedCheck".
- Heading "De la hoja en blanco al código." / "From a blank page to code."; the pill label and the gradient line go. The letter keeps its words; its last paragraph is weight 700, without the green side border.

### FinalCTA

- The boli band; it stands out by its color, not by size. Heading at section size "Empieza hoy." / "Start today.", one line "Crea tu cuenta gratis y deja que RedCheck ordene tu día." / "Create your free account and let RedCheck put your day in order.", and one button "Crear cuenta" / "Create account" to the app's `/register` through `src/utils/appUrl.ts`; papel with mesa text, 4px radius, no arrow, glow or hover scaling.
- Papel on boli is 5.5 to 1, so all text in the band is papel at full opacity.

### Footer and floating controls

- Footer on the tint in light mode and mesa in dark; tokens instead of raw hex and `gray-*`, column labels in sentence case without `uppercase` or tracking, link hover in full text color (not blue), rules at 12%. Tagline "Tu agenda, con una IA que ordena el día por ti." / "Your planner, with an AI that puts your day in order." The logo and its rounded icon stay.
- `FloatingControls.astro` loses the emoji flags; the language button shows the other language's code as text ("EN" in Spanish, "ES" in English). Both it and `ScrollToTop.astro` become flat squares with a 4px radius, papel or mesa with a 12% border, no shadow, no scaling on press, no `gray-*` or raw hex.

### Everywhere in this spec

In the files it touches there are no `rounded-xl`, `rounded-2xl` or `rounded-3xl` (except the logo icon), no `shadow-*`, `blur`, `backdrop-blur`, `bg-gradient` or radial masks, no `hover:scale` or `active:scale`, no `ArrowRight`, no `uppercase`, no middle dots, no raw hex and no `gray-*`, `amber-*`, `purple-*`, `blue-*` or `emerald-*`. No section animates on scroll or on load; the hero's pen is the page's only motion, and the Features index only changes when someone chooses a title.

### The hero

Part 1 stays as specified. Only if the screenshots show it failing part 1 (text off the rules, strike under the text, the check pushing rows apart) does `Hero.astro` change, to meet part 1 and nothing more, keeping every part 1 check green.

### Screenshots before anything is done

Nothing in this spec is reported done, in part or whole, until it has been seen. The agent starts its own dev server (`npm run dev`, in the background, on the URL it prints; never a server left over from before, which may serve stale styles) and takes full-page screenshots with `npx playwright screenshot`, waiting at least 3 seconds so the pen has finished.

- `.screenshots/desktop-light.png` and `.screenshots/desktop-dark.png` at 1440 by 900.
- `.screenshots/mobile-light.png` and `.screenshots/mobile-dark.png` at 360 by 800.

Dark mode is set with Playwright's color scheme option, which the theme script follows when there is no cookie. The agent opens each screenshot, checks it against every section above, fixes what fails and shoots again. The report lists the four files and what was checked in each. English and reduced motion cannot be set from the screenshot command, so the report leaves them to the person. If Playwright has no browser installed, the agent stops and asks the person to run `npx playwright install chromium`. `.screenshots/` is git ignored.

### Docs

`AGENTS.md` gets a short note on the bands (the table above, the grain class and the rule between dark bands) and on screenshots being required before a design change is reported done. The "Palette tokens" note drops its line about sections still using raw hex. Styles a component needs go in `global.css` rather than a component `<style>` block when the dev server keeps serving the old block, and `AGENTS.md` says why.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| copy | Copy rules still hold | `npm run check:copy` exits 0 |
| design-all | Every part 1 check still passes | `npm run check:design` exits 0 |
| shots | The four screenshots exist | `ls .screenshots/desktop-light.png .screenshots/desktop-dark.png .screenshots/mobile-light.png .screenshots/mobile-dark.png` exits 0 |

The rules under "Everywhere in this spec" have no automatic check, since this work adds no scripts; the person reviews them in the diff and the screenshots, together with English and reduced motion in `astro dev`.

## Out of scope

- The `/connect` page beyond what it inherits from the layout, footer and controls.
- New check ids in `scripts/check-design.mjs`, and any change to `package.json`.
- Making the day history screenshots (the person does), and new screenshots for the other features.
- `redcheck-frontend`, and changing the Design direction itself.
