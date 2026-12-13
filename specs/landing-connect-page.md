# Landing redesign, part 13; the /connect page in the new style

## Context

`/connect` (`src/pages/connect.astro`, spec `specs/connect-ai.md`) was left out of part 2 (`specs/landing-sections.md`), so it is still the old template; a centred heading with one word in red, an ALL CAPS label, `rounded-2xl` cards with soft shadows and blur, `gray-*` and raw hex, pill numbers. This brings it into the bands of the rest of the landing. The person also wants the "¿Usas Gemini CLI?" note gone from Gemini's steps, which amends `specs/connect-ai.md`.

## Requirements

### Bands

The page is three full-width bands, as part 2 sets them; each with the page's column (`max-w-6xl`, `px-6`), left aligned text, `band-grain`, and a 1px rule at 12% on its top edge (mesa in light, papel in dark).

| Band | Light mode | Dark mode |
|---|---|---|
| Intro and connector URL | papel | mesa |
| The three assistants | tint | carpeta |
| What to ask, and control | papel | mesa |

The footer follows, as on the home page.

### Intro and connector URL

- The heading "Usa RedCheck desde tu IA" / "Use RedCheck from your AI" in Fraunces at section size (36px on phones, 48 to 56px from md, weight 600, line height about 1.05, `text-balance`), with no word set apart by color. It clears the fixed navbar.
- The lead under it as now, 19 to 21px at 64%, at most 52ch.
- The connector URL under them; a sentence case label at 64% ("URL del conector" / "Connector URL", no `uppercase` or tracking), the URL in a code field (4px radius, 1px border at 12%, the tint in light mode and carpeta in dark) and a "Copiar" / "Copy" button beside it, flat, 4px radius, 1px border at 12%, no shadow. The copy script stays as it is.

### The three assistants

- Three columns from md up, stacked on phones, with no cards; each column opens with a 1px rule at 12%, then the name in Atkinson 800 at about 28px, its note at 64%, and the four steps.
- Each step is its number in Atkinson 800 at 64% (no pill, no circle), then its text at 18px with line height 1.5. The steps keep their words, which mirror the app's guide.
- Gemini's "¿Usas Gemini CLI?" note goes, with its command and copy button; the three columns have the same structure.
- The plan note under the columns, at 64%, left aligned.

### What to ask, and control

- Two columns from md up. Each a heading in Atkinson 800 at about 28px.
- "¿Qué le puedo pedir?" lists the examples as lines between 12% rules, like the hero's list, each in straight double quotes; no boxes.
- "Tú tienes el control" keeps its five points with their lucide icons at 64%, like the home page's ConnectAI points.
- The source link is an underlined text link like the hero's "Crear cuenta", with no icon.

### Everywhere on the page

No `rounded-lg`, `rounded-xl`, `rounded-2xl` or `rounded-full`, no `shadow-*`, `blur` or `backdrop-blur`, no `uppercase`, no raw hex, no `gray-*`, no `ExternalLink` icon. Colors from the tokens; mesa or papel at 64% and 12%.

### Docs

`AGENTS.md`'s Connect AI note says the `/connect` page is in the bands of part 2 and has no Gemini CLI note. `specs/connect-ai.md` is not edited; this spec amends it.

### The checks

`scripts/check-design.mjs` adds the id `connect-page`; `src/pages/connect.astro` has none of the classes and words listed under "Everywhere on the page", nor "Gemini CLI", and has `band-grain` and `font-display`.

### Screenshots

The agent shoots `/connect` full height into `.screenshots/connect-page-1440-light.png`, `.screenshots/connect-page-1440-dark.png` and `.screenshots/connect-page-360-light.png`, and checks them against this spec.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| copy | Copy rules still hold | `npm run check:copy` exits 0 |
| connect-page | The page is in the new style | `node scripts/check-design.mjs connect-page` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| shots | The page screenshots exist | `ls .screenshots/connect-page-1440-light.png .screenshots/connect-page-1440-dark.png .screenshots/connect-page-360-light.png` exits 0 |

## Out of scope

- The step texts, the examples and the control points; they keep their words.
- `redcheck-frontend`'s guide; if it has a Gemini CLI note too, removing it there is its own change.
- The navbar, the footer and the home page.
