# Landing redesign; the system's theme and language until the person chooses

## Context

With nothing saved, the landing takes the system's color scheme once, on load, and always starts in Spanish (spec `specs/landing-prefs-persist.md`). The person wants the theme to always be the system's unless the visitor changes it with the button, and the language to be Spanish when the system is in Spanish and English in any other case, again unless the visitor chooses.

## Requirements

- Theme. With no choice saved (no `rc_theme` cookie, no `theme` in `localStorage`), the page follows `prefers-color-scheme`, on load and live; if the system switches while the page is open, the page switches too. Once the visitor presses the theme button, that choice is saved as now and wins on every page, and the system's changes no longer move it.
- Language. With no choice saved (no `rc_lang` cookie, no `lang` in `localStorage`), the page is in Spanish when the browser's first language (`navigator.languages[0]`, or `navigator.language`) starts with "es", and in English otherwise. Once the visitor presses the language button, that choice is saved as now and wins.
- Nothing is saved until the visitor presses a button, so following the system never writes a cookie.
- Still set before paint, with no flash of the wrong theme; the texts swap to English as they do today when the saved language is English.

## The checks

`scripts/check-prefs.mjs` checks, with nothing saved, that a browser in `es-ES` gets Spanish and browsers in `en-US` and `fr-FR` get English, that the theme follows the system's scheme on load and switches when the emulated scheme changes while the page is open, and that after the visitor presses the theme button a change of the system's scheme no longer moves it; and, as now, that choices hold across `/`, `/about` and `/connect`.

Every other Playwright check that expects the page to start in Spanish opens its pages with the `es-ES` locale, so it keeps testing what it tested.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| prefs | The system's theme and language, and the visitor's choices | `npm run check:prefs` exits 0 |
| navbar | The navbar holds | `npm run check:navbar` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| hero-fit | The hero fits | `npm run check:hero-fit` exits 0 |
| hero-phone | The hero holds on phones | `npm run check:hero-phone` exits 0 |
| features | The Features slides hold | `npm run check:features-autoplay` exits 0 |
| chat | The connect chat holds | `npm run check:connect-chat` exits 0 |
| picker | The /connect picker holds | `npm run check:connect-picker` exits 0 |
| hiw | HowItWorks holds | `npm run check:hiw-draw` exits 0 |
| story | The /about story holds | `npm run check:story` exits 0 |

## Out of scope

- The app at `my.redcheckapp.com`.
- Languages other than Spanish and English.
