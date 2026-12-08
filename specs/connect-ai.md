# RedCheck from your AI: landing section and /connect page

## Context

`redcheck-mcp` (`https://mcp.redcheckapp.com/mcp`) lets Claude, ChatGPT or Gemini use a user's RedCheck by talking: see what's pending, create tasks from a list, plan the day, keep notes. The landing doesn't mention it, and its agent-facing files say the opposite: `CLAUDE.md` gives "no MCP server, no dynamic client registration" as an example of a capability not to invent, and `public/llms.txt` and `public/auth.md` describe the ecosystem without it.

The web app gets an in-app guide (`redcheck-frontend/specs/connect-ai.md`). This adds the public side: a section on the home page and a `/connect` page with the steps, a URL to share.

## Requirements

### Home page section: `ConnectAI.astro`

Between `HowItWorks` and `Story` in `src/pages/index.astro`.

- Title: "Tu agenda, desde tu IA" / "Your planner, from your AI". One line: "Conecta RedCheck con Claude, ChatGPT o Gemini y pídeles lo que harías tú: «¿qué tengo hoy?», «apúntame estas cinco tareas», «organízame la semana»." / "Connect RedCheck to Claude, ChatGPT or Gemini and ask for what you'd do yourself: \"what's on today?\", \"add these five tasks\", \"plan my week\"."
- Three short points, each with a lucide icon: you sign in with your RedCheck account; it can do what you can do in the app, nothing more; you can remove access any time in Settings → Connected apps.
- The three assistant names (text, no third-party logos) and a CTA "Cómo conectarlo" / "How to connect it" linking to `/connect`.
- A visual: a mock chat built in HTML/Tailwind (one user message, one assistant reply that lists created tasks), not a screenshot. It needs no image variants, and nothing in it pretends to be a real product's interface (no logos, no product colors). A real GIF can replace it later, following the bilingual `<picture>` pattern in `CLAUDE.md`.
- Copy tone as in `CLAUDE.md`: direct, "tú", English equally casual. Every text has `data-es` / `data-en`.

### `/connect` page: `src/pages/connect.astro`

Uses `Layout`, `Navbar` and `Footer` like the home page.

- Title, the one-line pitch, and the connector URL `https://mcp.redcheckapp.com/mcp` with a copy button (`is:inline` script, `navigator.clipboard`; on failure the URL stays selectable).
- One section per assistant, with an `id` (`#claude`, `#chatgpt`, `#gemini`) so a link can point to one, each with the **same four steps as the app's guide, word for word** (`redcheck-frontend`'s `ConnectAiModal.tsx` `STEPS`, spec `redcheck-frontend/specs/connect-ai-polish.md`): open, add with "the URL above", sign in, use. Menu names stay in English, quoted with «».

  | Step | Claude | ChatGPT | Gemini |
  |---|---|---|---|
  | 1 | Abre «Settings» → «Connectors». / Open «Settings» → «Connectors». | Abre «Settings» → «Apps & Connectors» → «Advanced settings» y activa «Developer mode». / Open «Settings» → «Apps & Connectors» → «Advanced settings» and turn on «Developer mode». | Abre el menú lateral (☰) → «Customise» → «Connectors». / Open the side menu (☰) → «Customise» → «Connectors». |
  | 2 | Pulsa «Add custom connector», llámalo RedCheck y pega la URL de arriba. / Press «Add custom connector», name it RedCheck and paste the URL above. | Pulsa «Create», llámalo RedCheck, pega la URL de arriba y elige OAuth. / Press «Create», name it RedCheck, paste the URL above and choose OAuth. | Pulsa «+ Custom» y pega la URL de arriba en «MCP server URL». / Press «+ Custom» and paste the URL above into «MCP server URL». |
  | 3 | Inicia sesión con tu cuenta de RedCheck y permite el acceso. / Sign in with your RedCheck account and allow access. | (same) | (same) |
  | 4 | En un chat, activa RedCheck en el menú de herramientas y pídele lo que necesites. / In a chat, turn RedCheck on from the tools menu and ask what you need. | En un chat, elige RedCheck en el menú + y pídele lo que necesites. / In a chat, pick RedCheck from the + menu and ask what you need. | En un chat, pídele lo que necesites, por ejemplo «¿Qué tengo pendiente hoy?». / In a chat, ask what you need, e.g. «What's pending today?». |

  Under Gemini's steps, a smaller "¿Usas Gemini CLI?" / "Using Gemini CLI?" note: `gemini mcp add --transport http redcheck https://mcp.redcheckapp.com/mcp` (copyable, wrapping, never a horizontal scrollbar), then "Después ejecuta /mcp auth redcheck dentro de gemini para iniciar sesión." / "Then run /mcp auth redcheck inside gemini to sign in."
- The three sections have the same structure and spacing, so none looks heavier than the others apart from Gemini's CLI note.
- The plan note ("not every plan of each assistant allows custom connectors"), and a short "What can I ask?" list of 4 or 5 example requests.
- Privacy and control: sign in with your account, revocable in Settings → Connected apps, access expires after 90 days; demo accounts can only read.
- A link to the source, `https://github.com/redcheckapp/redcheck-mcp`.
- Its own `<title>` and meta description.
- The step texts mirror the app's guide (`redcheck-frontend`'s `ConnectAiModal.tsx`): a change in one needs the other.

### Navigation

- The `Navbar` gets a link to `/connect`, "Conecta tu IA" / "Connect your AI", next to the existing links (same style, also in the mobile menu if there is one).
- The footer gets the same link.

### Agent-facing files

- `public/llms.txt`: add the MCP server to the architecture summary and the link index (URL, OAuth sign-in with dynamic client registration, tools by area, demo accounts read-only, source repo).
- `public/auth.md`: a section on how an MCP client authenticates (OAuth 2.1 through the MCP server's own authorization server, dynamic client registration, the token is a revocable RedCheck MCP token), next to the Core API flow.
- The JSON-LD in `Layout.astro`: mention the MCP integration in the `SoftwareApplication` (e.g. `featureList`), without inventing anything.
- `CLAUDE.md`: replace the "no MCP server, no dynamic client registration" example with one that is still true, and add a short note on the section, the `/connect` page and the coupling with the app's guide.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| page | The page exists | `test -f src/pages/connect.astro` exits 0 |
| section | The section is on the home page | `grep -q "ConnectAI" src/pages/index.astro` exits 0 |
| llms | `llms.txt` mentions the MCP server | `grep -q "mcp.redcheckapp.com" public/llms.txt` exits 0 |

The person also checks both themes and both languages in `astro dev`, as `CLAUDE.md` asks.

## Out of scope

- Changes to the web app or to `redcheck-mcp`.
- Third-party logos, screenshots or a recorded GIF.
- Analytics.
