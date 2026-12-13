# Landing redesign, part 1; base and hero

## Context

`CLAUDE.md`'s Design direction (shared with `redcheck-frontend`) describes a target the landing predates. It loads Inter from Google Fonts, sits on `gray-50` in light mode, and decorates with blurred red and green glows, a background grid, scroll particles, a scroll progress bar, `rounded-2xl` cards with soft shadows and arrows in buttons. The hero accents one word in red and shows `QuickDemo`, a fake macOS window about server keys and AWS credentials, unrelated to a student planner, looping every 8 seconds.

The redesign is split in two specs so the hero, which sets the style, is reviewed before it spreads. This one lays the base (fonts, palette tokens, global effects, navbar) and rebuilds the hero as a task list corrected once by a red pen. Part 2 restyles the remaining sections. Between the two the sections below the hero keep their old look in the new fonts; deploying before part 2 lands is the person's call.

Amended after a first build and a look at the references (Lando Norris, Because Recollection, Hermes Agent, Awwwards). The first hero was tidy but flat, a plain background, a thin small check and Fraunces in the headline and the tasks alike. This version gives the hero a surface (ruled paper with grain), a bolder inked pen and a clear serif and sans contrast, and drops the checkboxes and the "!" from the list.

## Requirements

### Palette tokens

`src/styles/global.css` defines the palette once in Tailwind's `@theme`, so part 2 reuses it instead of repeating hex values.

| Token | Value | Role |
|---|---|---|
| `--color-mesa` | `#0b1120` | Dark background; text in light mode |
| `--color-carpeta` | `#111827` | Dark surfaces (bands, blocks) |
| `--color-papel` | `#ffffff` | Light background; text in dark mode |
| `--color-boli` | `#cc2229` | The pen stroke, margin numbers, primary CTA, focus ring |
| `--color-hecho` | `#00b87c` | Done, and nothing else |

Secondary text is mesa or papel at 64% opacity and rules at 12%; no other hues and no Tailwind `gray-*` in what this spec touches. Two contrast limits hold everywhere. Boli on mesa is 3.4 to 1, so red is never body text in dark mode (the pen stroke and text of 24px or more only). Hecho on papel is 2.6 to 1, so green is never text in light mode and its glyph is mesa. White on a boli button is 5.5 to 1 and is fine.

`Layout.astro`'s body uses papel in light mode (instead of `gray-50`) and mesa in dark mode. The `theme-color` metas already match.

### Fonts

- Fraunces for display and Atkinson Hyperlegible Next for everything else, self-hosted as woff2 under `public/fonts/`, with no request to Google. Inter, its `@import` and both `preconnect` links go.
- Fraunces is cut to the Latin subset (Basic Latin plus Latin-1 and the punctuation Spanish needs) and to the `wght` and `opsz` axes only; `SOFT` and `WONK` are pinned to their defaults. Atkinson is cut to the same subset and its `wght` axis. Both come from their official OFL sources and are subset with fonttools (`pyftsubset` and `fontTools.varLib.instancer`); the commands go in a short comment at the top of the `@font-face` block so they can be rerun.
- Files are `public/fonts/fraunces-latin.woff2` (under 150 KB) and `public/fonts/atkinson-hyperlegible-next-latin.woff2` (under 90 KB), each with its OFL license next to it (`OFL-Fraunces.txt`, `OFL-Atkinson-Hyperlegible-Next.txt`). If a correct subset ends up larger than its cap, stop and agree a new cap with the person; never drop glyphs Spanish needs to fit.
- `@font-face` uses swap display and a matching `unicode-range`. `Layout.astro` preloads Fraunces, since the hero headline is the largest paint.
- `@theme` defines `--font-display` (Fraunces) and `--font-sans` (Atkinson Hyperlegible Next, then `system-ui`); `html` uses `--font-sans`.

### Global effects

- `ScrollParticles.astro` and `ScrollProgress.astro` are deleted and removed from `Layout.astro`. `@tsparticles/engine`, `@tsparticles/react` and `@tsparticles/slim` leave `package.json` (and the lockfile), as nothing else imports them.
- `FloatingControls.astro` and `ScrollToTop.astro` stay as they are (part 2).

### Navbar

`Navbar.astro` becomes a flat bar across the top; papel or mesa background, a 12% rule at the bottom, no blur, no shadow, no `rounded-2xl`. Its links and button use a 4px radius. The rounded logo icon stays. Visible labels go to sentence case ("Iniciar sesión", "Ir a mi panel", and their English pair), in both the markup and the script that swaps them. The auto-hide on scroll and the session check stay.

### Hero

`Hero.astro` is rebuilt, left aligned on a 12-column grid, with no glows, background grid, gradients, hover scaling or arrows. `QuickDemo.astro` is deleted. Fraunces appears once in the hero, in the headline; everything else is Atkinson.

- **Headline.** Fraunces, weight 600, no italics, `clamp()` from 72px (mobile) to 144px, line height 0.95, `text-balance` and a max width of about 12ch, no forced `<br>`. Copy "Tu día, en el orden correcto." / "Your day, in the right order.", with no word set apart.
- **Line under it.** Atkinson 21px, line height 1.5, max width 55ch. "Apunta tus tareas. SmartCheck AI las ordena por riesgo y tú solo vas tachando." / "Write down your tasks. SmartCheck AI puts them in order by risk and you just cross them off."
- **Calls to action.** "Probar la demo" / "Try the demo", a boli button with white text and a 4px radius, to the app's `/login`; next to it "Crear cuenta" / "Create account" as a text link to the app's `/register`. Both import the app URL from `src/utils/appUrl.ts`, which the navbar uses too, never a new literal.
- **The list.** Three tasks in Atkinson weight 800 (about 40px desktop, 28px mobile), each with a due day in Atkinson regular at 64%. "Entregar práctica de Redes", jueves; "Estudiar tema 4 de Estadística", viernes; "Repasar inglés", cuando puedas. English is "Hand in the Networks lab", Thursday; "Study unit 4 of Statistics", Friday; "Review English", whenever you can. No checkboxes on any row and no "!" or other priority mark; the margin number, the text and the day are all a row has. On mobile the day goes under the task. The list is an illustration, `aria-hidden="true"`; the headline and line carry the meaning.
- **Ruled paper.** The list sits on ruled paper. Horizontal rules (mesa or papel at 6%) run the full width of the viewport behind the list, one per row at a fixed spacing, and each task's baseline rests on its rule; the rows have no borders of their own. The rules are a repeating SVG background in a `data:image/svg+xml` URI, not a CSS gradient.
- **Grain.** A grain covers the whole hero, at 4 to 5% (papel specks on mesa, mesa specks on papel). It is a small tile (about 200px square) made with SVG `feTurbulence` in a `data:image/svg+xml` URI and repeated as a background image. No CSS or SVG `filter` is applied to the hero or its content for it, so it costs one decoded tile and never repaints with the animation.
- **The pen.** One sequence, about 2 seconds, once per page load and never on a loop or on language change. The pen writes 1, 2 and 3 in the left margin; strikes the first task with two overlapping strokes, the second slightly offset and a little later, as a real cross-out; then draws a large check after it, about one and a half rows tall, that runs over the rule below its row. As the check ends, the struck text drops to 64%. The check and the margin numbers stay boli; hecho no longer appears in the hero, the strike says done. Strokes are SVG paths animated with `stroke-dashoffset` in CSS, no JS and no library. Under `prefers-reduced-motion` the page loads already corrected.
- **Ink.** The strike and the check get an ink texture (uneven edges) from one SVG filter, `feTurbulence` plus `feDisplacementMap`, defined once in `PenCheck.astro`. It sits behind a single switch there (a constant such as `INK`), so it can be turned off in one place if it proves slow on phones; with it off the strokes render plain and the page still looks finished. The margin numbers stay plain either way.
- **Reuse.** The check path lives in `src/components/PenCheck.astro` (path, plus a prop to animate it or not). `redcheck-frontend`'s login will mirror the same path, so `AGENTS.md` notes that a change to it needs the other repo.

### A check that keeps it this way

`scripts/check-design.mjs` (plain Node, no new dependency, like `check-copy.mjs`) takes one check id as its argument, runs that check, prints "ok" and exits 0, or prints what failed and exits 1. An unknown id exits 2. The ids and what each checks are the acceptance criteria below. Part 2 adds its own ids to the same script. `package.json` gets a `check:design` script that runs every id in turn.

### Docs

`CLAUDE.md` is a symlink to `AGENTS.md`, so the notes go in `AGENTS.md`. Update "Font" (now Fraunces and Atkinson, self-hosted and subset), "Dark background" (light mode is papel and grays come from opacity, per the tokens) and "Primary/accent color" (use `--color-boli`); add the `PenCheck.astro` mirror note.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| copy | Copy rules still hold | `npm run check:copy` exits 0 |
| tokens | `global.css` defines `--color-mesa` `#0b1120`, `--color-carpeta` `#111827`, `--color-papel` `#ffffff`, `--color-boli` `#cc2229` and `--color-hecho` `#00b87c` | `node scripts/check-design.mjs tokens` exits 0 |
| no-google-fonts | No file under `src/` mentions `fonts.googleapis` or `fonts.gstatic` | `node scripts/check-design.mjs no-google-fonts` exits 0 |
| no-inter | `src/styles/` and `src/layouts/` never name the Inter font | `node scripts/check-design.mjs no-inter` exits 0 |
| fonts | Both woff2 files exist and are under their caps (150000 and 90000 bytes), and both OFL files exist and are not empty | `node scripts/check-design.mjs fonts` exits 0 |
| no-particles | `ScrollParticles.astro` and `ScrollProgress.astro` don't exist and `Layout.astro` doesn't name them | `node scripts/check-design.mjs no-particles` exits 0 |
| no-tsparticles | `package.json` has no `@tsparticles/` dependency | `node scripts/check-design.mjs no-tsparticles` exits 0 |
| light-papel | `Layout.astro` has no `bg-gray-50` | `node scripts/check-design.mjs light-papel` exits 0 |
| navbar-flat | `Navbar.astro` has no `rounded-2xl`, `shadow-xl` or `backdrop-blur` | `node scripts/check-design.mjs navbar-flat` exits 0 |
| hero-clean | `QuickDemo.astro` doesn't exist, and `Hero.astro` has no `QuickDemo`, `ArrowRight`, `blur-`, `linear-gradient`, `bg-gradient` or hover scaling | `node scripts/check-design.mjs hero-clean` exits 0 |
| hero-balance | `Hero.astro` uses `text-balance` and has no `<br` | `node scripts/check-design.mjs hero-balance` exits 0 |
| pen | `PenCheck.astro` exists, and it or `Hero.astro` has a `prefers-reduced-motion` rule | `node scripts/check-design.mjs pen` exits 0 |
| hero-no-box | `Hero.astro` has no checkbox (`hero-box`) and no priority mark (`urgent`) | `node scripts/check-design.mjs hero-no-box` exits 0 |
| hero-one-serif | `font-display` appears exactly once in `Hero.astro`, on the headline | `node scripts/check-design.mjs hero-one-serif` exits 0 |
| hero-paper | `Hero.astro` has a `data:image/svg+xml` background using `feTurbulence`, and no `<filter` element of its own | `node scripts/check-design.mjs hero-paper` exits 0 |
| pen-ink | `PenCheck.astro` defines the ink filter with `feDisplacementMap` behind one `INK` constant | `node scripts/check-design.mjs pen-ink` exits 0 |
| design-all | Every check above, through the npm script | `npm run check:design` exits 0 |

Checking the page itself stays manual, as `CLAUDE.md` asks; `astro dev`, both themes and both languages, the pen running once on load and not on language change, and the page already corrected with reduced motion on. On a mid-range phone the pen should run smoothly; if it stutters, turn `INK` off.

## Out of scope

- Problem, Features, HowItWorks, ConnectAI, Story, FinalCTA, Footer, `FloatingControls.astro` and `ScrollToTop.astro` (part 2).
- New app screenshots. The current ones show the old app UI and stay until the app is redesigned; part 2 frames them anew and adds the day history ones.
- The `/connect` page beyond what it inherits from the layout and navbar.
- `redcheck-frontend`'s login (its own spec), and changing the Design direction itself.
