# Landing redesign; the navbar menu opens and closes with motion

## Context

Spec `specs/landing-nav-menu.md` made the menu below 1024px open and close at once. The person wants a short, smooth and quiet animation when the two lines are pressed, so the menu feels unrolled from the bar rather than switched on.

## Requirements

- The two lines turn into the X by moving to the middle and rotating, over about 240ms with an easing that slows at the end (`cubic-bezier(0.22, 1, 0.36, 1)`), and back the same way on closing.
- Opening, the panel unrolls from the bar downward; a `clip-path` from `inset(0 0 100% 0)` to `inset(0)` over about 280ms with the same easing. No bounce, no scale, no blur.
- Its contents come in one after another, about 35ms apart from the first row to the account buttons, each fading in from 6px higher over about 220ms.
- Closing plays the panel's unrolling backward over about 180ms, and only then hides it; the contents do not stagger out. Opening again while it closes reverses at once.
- Under `prefers-reduced-motion: reduce` nothing animates; it opens and closes at once, as now.
- Everything else from spec `specs/landing-nav-menu.md` holds; what the menu holds, how it closes, focus going back to the button, the bar never hiding while open, and the navbar from 1024px up.

## The checks

`scripts/check-navbar.mjs` waits for the motion to end before measuring the open and the closed menu (500ms), and adds, below 1024px,

- that right after pressing the button the panel has a running animation or transition (`getAnimations()` is not empty), and that the lines have one too;
- that 500ms after Escape the panel is not shown;
- that with `reducedMotion: 'reduce'` the panel is fully shown at once after pressing the button, with no running animation, and gone at once after Escape.

`AGENTS.md`'s navbar bullet mentions the motion and reduced motion, pointing to this spec.

## Acceptance criteria

| Id | Check | How |
|---|---|---|
| build | The site builds | `npm run build` exits 0 |
| navbar | The menu works and moves as specified at every width | `npm run check:navbar` exits 0 |
| design-all | Every design check passes | `npm run check:design` exits 0 |
| hero-phone | The hero on phones still passes | `npm run check:hero-phone` exits 0 |
| docs | The agent docs point to this spec | `grep -q specs/landing-nav-menu-motion.md AGENTS.md` exits 0 |

## Out of scope

- What the menu holds and its layout.
- The navbar from 1024px up.
