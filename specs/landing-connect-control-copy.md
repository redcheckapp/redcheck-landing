# Landing redesign; a shorter "Tú tienes el control" on /connect

## Context

On `/connect`, "Tú tienes el control" lists what the person keeps in hand when an AI connects (spec `specs/connect-ai.md`), then links to the MCP server's code. The person wants two lines out and one reworded.

## Requirements

- The point "Con una cuenta demo solo puede leer." / "With a demo account it can only read." is removed, with its icon import if nothing else uses it.
- The link "El código es abierto: redcheckapp/redcheck-mcp" / "The code is open source: redcheckapp/redcheck-mcp" is removed.
- The point on what it can do reads "Puede hacer lo mismo que tú en la app, nada más; así que no puede cambiar tu contraseña ni borrar tu cuenta." / "It can do what you can do in the app, nothing more; so it can't change your password or delete your account.", a semicolon instead of the colon.
- The other points stay as they are.

## The checks

`scripts/check-design.mjs` adds the id `connect-control-copy`; `connect.astro` does not mention "cuenta demo", "demo account", "redcheck-mcp" or "El código es abierto", and holds both new sentences word for word.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| control | The control list reads as asked | `node scripts/check-design.mjs connect-control-copy` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| copy | The copy rules still hold | `npm run check:copy` exits 0 |

## Out of scope

- `llms.txt` and the other agent files.
- The rest of `/connect`.
