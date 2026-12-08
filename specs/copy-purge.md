# Copy purge: long texts, long dashes and «» quotes

## Context

Same purge as `redcheck-frontend/specs/copy-purge.md`, for the landing. Its copy mixes long dashes (`—`, `–`) and Spanish angle quotes (`«»`, added in the Connect AI section and `/connect`), and some texts run long. The person wants short, plain copy: no long dashes, straight double quotes (`"`) instead of `«»`, no paragraph-length texts where a sentence does.

## Requirements

### Rules for visible text

Visible text is everything a visitor or an agent reads: page text, `data-es` / `data-en` values, `aria-label`, `title`, `alt`, `<title>` and meta descriptions, the JSON-LD, and `public/llms.txt`, `public/auth.md` and `public/robots.txt` comments meant for agents.

1. **No long dashes.** No `—` or `–`. Rewrite with a comma, a colon, a period or parentheses. A range uses "a" / "to" or a plain hyphen.
2. **Straight double quotes.** `«` and `»` become `"`. Inside an HTML attribute delimited by `"`, use `&quot;` or switch the attribute to single quotes.
3. **No arrows for menu paths.** No U+2192 arrow between menu items: write the path in words ("Abre X y entra en Y", "Open X and go to Y"). The Connect AI steps on `/connect` and in the section match `redcheck-frontend`'s `ConnectAiModal.tsx` word for word, as rewritten in its own purge (PR #40). A keyboard hint like "(U+2192)" in parentheses is fine.
4. **Short.** Headlines a few words; section intros and card texts one or two short sentences, ideally under 160 characters; nothing over 220 characters. Keep the meaning and the facts; cut repetition and filler. `llms.txt` and `auth.md` are reference docs for agents: rules 1 and 2 apply, and long lines are fine where they carry facts, but cut filler.
5. Spanish and English stay equivalent, same tone (`CLAUDE.md`'s copy tone: direct, "tú", casual English).

Not in scope: HTML and JS comments, `CLAUDE.md`/`AGENTS.md`, specs.

### A check that keeps it this way

`scripts/check-copy.mjs` (plain Node, no new dependency), run as `node scripts/check-copy.mjs`, reads every file under `src/` and `public/llms.txt`, `public/auth.md`, removes HTML comments (`<!-- -->`), `/* */` block comments and `//` line comments (only where `//` starts a line or follows whitespace, so URLs survive), and exits 1 listing file, line and text when the rest contains `—`, `–`, `«`, `»` or a U+2192 arrow (not counting one alone in parentheses, a key hint), or a `data-es` / `data-en` value longer than 220 characters. Otherwise it prints "copy ok" and exits 0. `package.json` gets a `check:copy` script for it.

### Docs

- `CLAUDE.md` is a symlink to `AGENTS.md`: the "Copy style" note (the rules and `npm run check:copy`) goes in `AGENTS.md`. Also fix its now-wrong example "no MCP server" (the MCP server exists; the Core API still has no dynamic client registration) and add a short note on the Connect AI section and `/connect` (their steps mirror `redcheck-frontend`'s `ConnectAiModal.tsx` word for word). If `AGENTS.md` has uncommitted changes from the person, leave those lines alone and only add or change these.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| copy | No long dashes, «», menu arrows or over-long texts | `node scripts/check-copy.mjs` exits 0 |

## Out of scope

- The web app and the MCP server (their own specs).
- Changing layout or features.
