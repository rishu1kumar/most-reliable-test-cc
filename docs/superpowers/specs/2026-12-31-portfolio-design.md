# Design: JavaScript Game Developer Portfolio

Date: 2026-12-31
Owner: Rishu (2nd-year CS student, JavaScript game developer)
Status: Approved approach (dark, single-page, hand-rolled, playable games as the hero)

## Intent

A site Rishu can point at recruiters, game-dev contacts, and strangers that says
"this person makes fun, playable things and knows their JavaScript." Highest-leverage
move for a student: show the games actually running, not just describing them.

## Goals

- Playable games front and center (iframe-embedded when live; repo links + visuals when not).
- Dark, game-dev-coded aesthetic — fast, single page, no framework.
- Hand-rolled HTML/CSS/JS: the code itself is part of the portfolio signal.
- Easy to update: adding a new game = one array entry + one card, no build step.
- Deployable to GitHub Pages with zero build tooling.

## Non-goals

- No backend, no framework (React/Next/etc.), no build pipeline.
- No multi-page site, no blog, no job board-style resume PDF.
- Not a pixel-perfect clone of any existing template; no stock-photo aesthetic.

## Anti-goals (would make this a failure)

- Looks like a generic Bootstrap/template site.
- Games section is just a list of repo links with no preview.
- Slow on mobile, or unreadable on a phone.

## Constraints

- No existing live game URLs yet (to be confirmed — placeholders in content layer).
- Content (name, games, links) is being supplied by Rishu incrementally; design must
  work with clean placeholders so nothing blocks the build.
- Static hosting only (GitHub Pages).

## Approaches considered

1. **Hand-rolled static site (chosen).** Plain HTML/CSS/JS, zero dependencies.
   Fast, deployable anywhere, the source reads like a JS dev wrote it. Cost: every
   layout choice is ours — no free components. Fits the "know your JS" signal best.
2. React + Vite portfolio. More structure, but adds a build step and dilutes the
   "hand-crafted" signal for a mostly-static page. Rejected: overkill for the content.
3. Template/theme (e.g. a Next.js template). Fastest to look decent, but looks
   template-y — the anti-goal. Rejected.

## The design

Single page, dark theme, sections top to bottom:

- **Nav** (sticky, minimal): logo/wordmark + links (Games, About, Contact) + GitHub icon.
- **Hero**: name, one-line pitch ("I build JavaScript games in the browser"),
  one CTA ("See the games" → scrolls to Games), subtle game-adjacent flourish
  (e.g. a tiny canvas-based animated element — Rishu's choice to fill in).
- **Games** (the hero section): card grid. Each card: title, thumbnail/GIF,
  tech tags (canvas / Three.js / PixiJS / Phaser / vanilla), and a playable
  action — iframe embed if a live URL exists, else "View source" + "Play" links.
  Cards driven by a single `games.js` data array so adding a game is a one-line
  edit. Empty-state: 3 placeholder cards clearly marked as placeholders until
  real content lands.
- **About / Stack**: short paragraph + skill/tech chips (JS, the engines used,
  tooling).
- **Contact footer**: email, GitHub, itch.io, LinkedIn — whatever Rishu supplies.

## Content layer (pending Rishu)

Placeholder data lives in one file (`content.js` or the games data array) so Rishu
can drop in real name/pitch/games/links without touching layout code. Items:
name, one-line pitch, game list (title, link, tech, thumbnail), socials.

## Calls made during design review

- **Site files live in a `site/` subdirectory; GitHub Pages source is set to that folder.**
  Rationale: Pages serves the whole chosen folder, so a root deploy would expose
  `docs/` and `.remember/` publicly. A subdirectory deploy changes nothing else —
  all paths stay relative and the username is sidestepped. (Builder's call, flagged
  to Rishu.)
- **Socials/links start as clearly-marked placeholders** (GitHub, itch.io, LinkedIn,
  email) in the content file; Rishu trims/replaces later. Rishu was asked for
  GitHub/itch.io handles; not yet supplied — placeholders unblock the build.
- Thumbnail placeholders are generated (canvas/CSS), not external images — keeps
  the repo self-contained and the page weight tiny.

## Left to the builder

- Exact layout/spacing, thumbnail treatment, and the hero flourish (keep it
  canvas-based and cheap — no heavy deps).
- Responsive breakpoints; mobile-first check.
- GitHub Pages deploy config (no build step, just the repo as the site).
- Keep total page weight light: no icon fonts, system or self-hosted type,
  lazy-load any embeds.
