# Landing redesign; the story moves to its own About page

## Context

The Story band ("De la hoja en blanco al código", `Story.astro`) closes the home page before the final call to action. The person wants it on its own page, reached from the navbar, so the home page stays about the product. There is one person behind RedCheck, so the page is the story behind it rather than a team page; if more people join, a section can go below the letter.

## Requirements

- A new page `src/pages/about.astro`, served at `/about`, with the Layout and the Footer like `connect.astro`. Its title is "La historia detrás de RedCheck · RedCheck" and it has a meta description in the same tone.
- The page opens with an `h1` "La historia detrás de RedCheck" / "The story behind RedCheck" on papel (dark mesa), with the top padding of the /connect intro so it clears the fixed navbar. Under it comes the Story band as it is now; its heading stays an `h2` and its copy and photo do not change.
- `index.astro` no longer renders `Story`; the home page bands still alternate as spec `specs/landing-sections.md` says.
- The navbar links to `/about` before "Conecta tu IA", with the same classes, reading "Sobre RedCheck" / "About". Below 640px it is an icon only (lucide `BookOpen`, 14px) with the text kept for screen readers, like the Connect link, so the navbar still fits from 360px.
- The footer's "Producto" column links to `/about` with the same text, after "Conecta tu IA".
- `public/llms.txt` lists the new page in its link index.
- Both languages and both themes work on the new page.

## The checks

`scripts/check-design.mjs` adds the id `about-page`; `src/pages/about.astro` exists and renders `Story` and an `h1`, `src/pages/index.astro` does not import `Story`, `Navbar.astro` and `Footer.astro` link to `/about`, and `public/llms.txt` mentions `/about`.

`scripts/check-navbar.mjs` also runs its checks on `/about/`.

`AGENTS.md` and `CLAUDE.md` say the Story band lives on `/about`, pointing to this spec.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| about | The page, the links and the home page are as specified | `node scripts/check-design.mjs about-page` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| copy | The copy rules hold | `npm run check:copy` exits 0 |
| navbar | The navbar fits on every page from 360 to 1440 | `npm run check:navbar` exits 0 |
| docs | The agent docs point to this spec | `grep -q specs/landing-about-page.md AGENTS.md` exits 0 |

## Out of scope

- The letter's copy and the photo.
- A team section.
- The Features band and the hero.
