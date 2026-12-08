# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

This is the static marketing **landing page** for RedCheck, an AI-driven task/agenda platform. It is one of several decoupled services (landing page, SPA web app at `my.redcheckapp.com`, Java/Spring Boot API, Gemini-based AI engine) — this repo only contains the Astro-built landing page, served at `redcheckapp.com`. See `public/llms.txt` for the full cross-service architecture summary.

## Design direction

RedCheck's look is the red check of a corrector's pen on a dark desk; bold type, a hand-drawn mark and the brand colors. It must never look like a generic SaaS template or AI-generated UI. This is the target, and the current UI predates it; apply it to new and redesigned screens, and change existing screens wholesale only through a spec. `redcheck-frontend` and `redcheck-landing` share this section, so a change in one needs the other.

- **Colors.** Brand red `#cc2229` and green `#00b87c`, white, and the dark tones (`#0b1120`, `#111827`). Red is the brand and what needs attention; green is done. No other hues unless data needs them, and no gradients as decoration.
- **Type.** Fraunces for display, used big (landing headlines, the few hero moments in the app), and Atkinson Hyperlegible Next for everything else. Newsreader is the alternative serif if a spec needs a quieter display face; never use both at once. Never Inter or the system default in new work.
- **Shape.** Mostly square edges or a small radius (2 to 4px), chosen by hierarchy, never one radius for everything. No `rounded-2xl` cards, pill buttons or soft blurred shadows as the default look; pills only for real chips and toggles. Separate things with space, rules and type before reaching for a box. The rounded app icon is the logo and stays.
- **The hand-drawn mark.** The check is drawn as a pen stroke (an SVG path, animated once when something is completed). It is the one memorable element; spend boldness there and keep the rest quiet.
- **Landing and app.** The landing can be loud (huge type, duotone illustrations in the brand colors). The app is a daily tool; dense, calm and legible, with boldness only in login, empty states and completing a task. Accessibility settings (font size, colorblind filter) must keep working.
- **Never.** Long dashes, `«»` or curly quotes, emojis as icons or decoration, `→` in buttons or links, ALL CAPS eyebrow labels above headings, numbered markers (01, #1) on content that is not a sequence, meta strings joined with middle dots, one word accented in a headline, the same rounded card with a soft shadow for everything, fade-and-slide-up on every section, "label: explanation" lines in copy (prefer ";").
- **References.** landonorris.com, because-recollection.com/yelle, hermesagent.com and awwwards.com winners, for their overall style; confident type scale, strong contrast, hand-made marks, duotone imagery. Take the spirit, never copy them, and leave out their template tells (eyebrow labels, arrows, accented words), which are exactly what we avoid.

## Commands

When starting the dev server, use background mode: `astro dev --background`. Manage it with `astro dev stop`, `astro dev status`, and `astro dev logs`.

There is no lint or test script configured in `package.json`. Verify changes by running `npm run build` (must compile without errors) and by checking the page manually in the browser via `astro dev` — including both color themes and both languages (toggle with the floating controls, bottom-left).

## Architecture

- **Astro + Tailwind v4**, almost entirely `.astro` components with `is:inline` vanilla JS for interactivity — React (`@astrojs/react`, `lucide-react`) is used sparingly, just for icons. There is no client-side framework state; everything is DOM manipulation.
- **i18n without routing**: there is no `/en` or `/es` route split. Spanish is the default/hardcoded content; translatable elements carry `data-es` / `data-en` attributes holding both strings, and a small script in `FloatingControls.astro` swaps `textContent` and toggles `<html lang>` on demand. When adding user-facing text, add both `data-es` and `data-en` attributes (Spanish as the element's own inline text) rather than introducing a new i18n mechanism.
- **Dark mode**: pure CSS via Tailwind's `dark:` variant, driven by a `.dark` class on `<html>` (see `@custom-variant dark` in `src/styles/global.css`). Theme is initialized synchronously in an inline `<script>` in `Layout.astro`'s `<head>` (before paint) to avoid flash-of-wrong-theme, then toggled client-side by `FloatingControls.astro`.
- **Cross-subdomain state via cookies**: theme (`rc_theme`) and language (`rc_lang`) are persisted both to `localStorage` and to a cookie scoped to `.redcheckapp.com` (`src/utils/cookies.ts`), so preferences carry over to the `my.redcheckapp.com` SPA. Session detection in `Navbar.astro` checks for a `redcheck_session=active` cookie to swap the "Log In" CTA for a "Go to Dashboard" link pointing at the app.
- **Bilingual imagery**: feature screenshots exist as separate light/dark × es/en asset pairs under `public/images/` (e.g. `f1-es-light.png`, `f1-en-dark.png`), toggled via `lang-es-wrapper` / `lang-en-wrapper` containers and Tailwind's `dark:` classes rather than swapped by script. Since all four (or two, for the GIF) variants sit in the DOM at once and only one is ever shown, every one of these images ships as a `<picture>` with a `.webp` source (generated via `magick <file>.png -quality 82 <file>.webp`, ~80% smaller) plus the original PNG/GIF as fallback, with explicit `width`/`height` (prevents layout shift) and `loading="lazy" decoding="async"` (defers fetching the hidden lang/theme variants until they're actually shown). Follow this same pattern for any new feature image added here.
- **Agent/AI-discoverability files** live under `public/`: `llms.txt` (llmstxt.org-style architecture summary + link index for AI agents), `auth.md` (how an agent authenticates to the Core API — links `/.well-known/oauth-authorization-server` (RFC 8414), `/.well-known/oauth-protected-resource` (RFC 9728), `/.well-known/api-catalog` (RFC 9727)), `robots.txt` (per-AI-crawler `Allow` rules for GPTBot/ChatGPT-User/ClaudeBot/Claude-User/PerplexityBot/etc., plus a `Content-Signal: ai-train=no, search=yes, ai-input=yes` line — deliberately: agents may read this page as context to help a user, but not train on it), and a JSON-LD `@graph` (`SoftwareApplication` + `Organization` + `Person`) inline in `Layout.astro`. These describe the whole RedCheck ecosystem (SPA, API, AI engine), not just this repo — keep them in sync whenever a change here touches product capabilities, URLs, or auth flows they describe (e.g. new features, endpoint/domain changes), even though the systems they describe mostly live outside this repo. Don't invent capabilities these files don't actually have (e.g. the MCP server supports dynamic client registration, the Core API doesn't) — agent-facing docs lose value if they're inaccurate.

- **Connect AI** (spec `specs/connect-ai.md`) is the `ConnectAI.astro` section and the `/connect` page. Their steps mirror `redcheck-frontend`'s `ConnectAiModal.tsx` (`STEPS`) word for word, so a change in one needs the other.

## Brand & style conventions

- **Copy style** (spec `specs/copy-purge.md`). Visible text has no long dashes, uses straight double quotes instead of angle quotes, writes menu paths in words ("Abre X y entra en Y") instead of arrows, and stays short (no `data-es`/`data-en` value over 220 characters). `npm run check:copy` enforces it; comments are exempt.

- **Primary/accent color**: `#cc2229` (RedCheck red) — used for the logo mark, primary CTAs, and highlight accents. Reuse this exact hex rather than a Tailwind palette color.
- **Dark background**: `#0b1120` is the standard dark-mode surface color (body, cards), paired with Tailwind's `gray-*` scale for light mode — match existing components rather than introducing new neutrals.
- **Font**: Inter today (loaded via Google Fonts in `global.css`), no other typefaces in use. The target is Fraunces and Atkinson Hyperlegible Next (see Design direction), applied through specs.
- **Copy tone**: Spanish copy is direct, conversational, and second-person ("tú"), avoiding corporate/formal register — mirror the tone of existing sections (e.g. `Problem.astro`, `Features.astro`) when writing new copy, and keep the English translation equally casual rather than a stiff literal translation.
