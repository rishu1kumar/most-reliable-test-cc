# Portfolio Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a dark, single-page, hand-rolled portfolio site in `site/` for a JavaScript game developer, with playable game cards driven by a data file, deployable to GitHub Pages with zero build tooling.

**Architecture:** Static site: `index.html` + `style.css` + `content.js` (all data: profile, games, socials) + `main.js` (renders sections from content.js, hero canvas flourish). Card rendering is a pure function so it's testable in plain Node with no dependencies. GitHub Pages serves the `site/` subdirectory only (per spec's design-review call — `docs/` and `.remember/` never published).

**Tech Stack:** Vanilla HTML/CSS/JS, zero dependencies. Tests: `node:assert` run directly with `node test/file.test.js` — no test framework, matching the "no build step" constraint.

**Spec:** `docs/superpowers/specs/2026-12-31-portfolio-design.md`

## Global Constraints

- No frameworks, no build pipeline, no external dependencies (spec: "No backend, no framework… no build pipeline").
- All site files under `site/`; GitHub Pages source = `site/` (spec design-review call).
- All asset paths relative; no hardcoded `username.github.io` URLs (spec: sidestep repo name/username).
- No external images or icon fonts: thumbnails generated in-code, socials as text links (spec: "Generated (canvas/CSS), not external images"; "no icon fonts").
- Page weight kept light: lazy-load any game iframes (`loading="lazy"`).
- Content (name, pitch, games, socials) ships as clearly-marked placeholders in `content.js` only (spec: content layer pending Rishu).

## Review Focus

Failure modes the spec implies but card/render tests don't all exercise; each is pinned to a task below:

1. **Game entry without `liveUrl`** — card must show "View source" (repo link) and never render an empty iframe. → pinned to Task 2.
2. **Game entry without `thumbnail`** — card falls back to a generated placeholder, no broken image. → pinned to Task 2.
3. **Social entry missing** — footer omits that link entirely instead of rendering a dead `undefined` link. → pinned to Task 3.
4. **`prefers-reduced-motion`** — hero canvas animation must not run. → pinned to Task 4.
5. **Mobile viewport** — card grid collapses to one column, no horizontal scroll on a 375px-wide phone. → pinned to Task 4 (visual check).

---

### Task 1: Scaffold repo + content data file

**Files:**
- Create: `site/content.js`
- Create: `test/content.test.js`
- Modify: git init at repo root (first commit)

**Interfaces:**
- Consumes: nothing (first task).
- Produces: `site/content.js` exporting (via `globalThis.CONTENT`, so it works as a plain script tag in the browser AND via `require` in Node):
  - `CONTENT.PROFILE`: `{ name, pitch, about }` — strings, placeholders.
  - `CONTENT.GAMES`: array of `{ title, description, tech: string[], liveUrl?: string, repoUrl?: string, thumbnail?: string }` — 3 placeholder entries; one includes `liveUrl` to exercise the iframe path.
  - `CONTENT.SOCIALS`: array of `{ label, url }` — 4 placeholder entries (GitHub, itch.io, LinkedIn, Email).
- `content.js` must be loadable two ways: `if (typeof module !== "undefined") module.exports = { CONTENT }` at the end.

- [ ] **Step 1: Write the failing test**

Create `test/content.test.js` using `node:assert/strict`. Load content with `require("../site/content.js")`. Assert:
- `CONTENT.PROFILE.name` and `.pitch` are non-empty strings.
- `CONTENT.GAMES` is an array of length ≥ 3; every entry has `title` (string) and `tech` (non-empty array of strings).
- At least one entry has a truthy `liveUrl`.
- `CONTENT.SOCIALS` is an array; every entry has `label` and `url` strings.
- Every entry with `liveUrl` also has a `repoUrl` or a `liveUrl` that is a valid URL (`new URL(liveUrl)` does not throw).

- [ ] **Step 2: Run test to verify it fails**

Run: `node test/content.test.js`
Expected: FAIL — `Cannot find module '../site/content.js'`

- [ ] **Step 3: Implement `site/content.js`**

Plain data file, no logic. Placeholder values clearly marked with a top comment: `// PLACEHOLDER DATA — replace with real content`. Use the exact shape from Interfaces.

- [ ] **Step 4: Run test to verify it passes**

Run: `node test/content.test.js`
Expected: exit 0, no output.

- [ ] **Step 5: Commit**

```bash
git init
git add site/content.js test/content.test.js
git commit -m "add site scaffold: content data module with placeholder data

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 2: Pure game-card renderer + tests

**Files:**
- Create: `site/main.js`
- Create: `test/cards.test.js`

**Interfaces:**
- Consumes: content shape from Task 1 (`{ title, description, tech, liveUrl?, repoUrl?, thumbnail? }`).
- Produces: in `site/main.js` (same dual-export pattern as content.js):
  - `renderGameCard(game, index) -> string` — returns the card's HTML string. Rules:
    - If `game.liveUrl` truthy: an `<iframe loading="lazy" src={liveUrl}>` as the card preview.
    - Else: a generated placeholder div (CSS class `thumb-placeholder` with the game's title in it) — never a broken `<img>`.
    - `game.repoUrl` present → a "View source" link; absent → omit the link, don't render `undefined`.
    - `tech` rendered as `<span>` chips joined by nothing (each chip its own span, class `chip`).
  - `renderGameCards(games) -> string` — maps `renderGameCard`, joined with `"\n"`.
  - `renderSocials(socials) -> string` — one `<a>` per entry, skipping any entry missing `label` or `url` (Review Focus #3).

- [ ] **Step 1: Write the failing tests**

`test/cards.test.js` (`node:assert/strict`, require `../site/main.js`). Tests:
1. `renderGameCard({title:"X", tech:["js"], liveUrl:"https://a.io/x", repoUrl:"https://gh/a/x"})` contains `<iframe` and `loading="lazy"` and the exact `src` URL; and contains a "View source" link.
2. `renderGameCard({title:"Y", tech:["js"]})` (no liveUrl, no thumbnail) does NOT contain `<iframe` or `<img`, and DOES contain `thumb-placeholder` and the title "Y".
3. `renderGameCard({title:"Z", tech:["a","b"]})` contains two `class="chip"` occurrences for "a" and "b".
4. `renderGameCard({title:"W", tech:["js"], liveUrl:"https://a.io/w"})` (no repoUrl) contains no `undefined` string.
5. `renderSocials([{label:"GitHub", url:"https://gh"}, {url:"no-label"}])` renders exactly one `<a` and that one contains "GitHub".

- [ ] **Step 2: Run tests to verify they fail**

Run: `node test/cards.test.js`
Expected: FAIL — `Cannot find module '../site/main.js'`

- [ ] **Step 3: Implement the three functions in `site/main.js`**

Pure string builders; no DOM access in these functions (the DOM wiring lands in Task 3). HTML-escape user data: a tiny `escapeHtml(s)` helper handling `& < > " '` is required for `title`, `label`, URLs — put it in `site/main.js` and export it too.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node test/cards.test.js`
Expected: exit 0.

- [ ] **Step 5: Commit**

```bash
git add site/main.js test/cards.test.js
git commit -m "add pure card/social renderers with fallbacks and tests

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 3: Page shell — index.html + style.css wired to content

**Files:**
- Create: `site/index.html`
- Create: `site/style.css`

**Interfaces:**
- Consumes: `CONTENT` (Task 1) and `renderGameCards`, `renderSocials` (Task 2) via `<script src="content.js">` + `<script src="main.js">` (both plain script tags; relative paths only).
- Produces: `main.js` gains `init()` (exported) that: fills `#profile-name`, `#profile-pitch` from `CONTENT.PROFILE`; sets `#games-grid`'s innerHTML to `renderGameCards(CONTENT.GAMES)`; sets `#socials`'s innerHTML to `renderSocials(CONTENT.SOCIALS)`.

- [ ] **Step 1: Write `site/index.html`**

Structure, dark-theme section order from spec: sticky `<nav>` (wordmark, links to `#games` `#about` `#contact`, GitHub text link) → `<header class="hero">` with `<h1 id="profile-name">` + `<p id="profile-pitch">` + CTA `<a href="#games">` + `<canvas id="hero-canvas">` → `<section id="games">` with `<div id="games-grid">` → `<section id="about">` → `<footer id="contact">` with `<nav id="socials">`. Script tags at end of `<body>`.

- [ ] **Step 2: Write `site/style.css`**

Dark palette (near-black bg, one accent color), system font stack, card grid `repeat(auto-fill, minmax(280px, 1fr))`, chips as rounded spans, `.thumb-placeholder` styled to look intentional (gradient + centered title), sticky nav. No external fonts/images.

- [ ] **Step 3: Add `init()` to `site/main.js`**

Per Interfaces. Guard: if `#games-grid` is absent, return (keeps Node tests runnable — they must still pass after this change).

- [ ] **Step 4: Verify**

Run: `node test/content.test.js && node test/cards.test.js` (must still pass)
Run: `node --check site/main.js`
Open `site/index.html` in a browser: hero shows placeholder name/pitch, 3 cards render (one iframe, two placeholders), footer shows 4 placeholder links.

- [ ] **Step 5: Commit**

```bash
git add site/index.html site/style.css site/main.js
git commit -m "add page shell: layout, dark theme, content wiring

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 4: Hero canvas flourish + motion/mobile polish

**Files:**
- Modify: `site/main.js` (new `initHero()`), `site/style.css`

**Interfaces:**
- Consumes: `#hero-canvas` from Task 3.
- Produces: `initHero()` — a cheap canvas animation (spec: "canvas-based and cheap — no heavy deps"): drifting particles/dots with subtle connecting lines, sized to the hero, `requestAnimationFrame` loop. Must check `matchMedia("(prefers-reduced-motion: reduce)")` and skip the loop entirely when reduced (Review Focus #4).

- [ ] **Step 1: Implement `initHero()` in `site/main.js`** and call it from `init()`.

- [ ] **Step 2: Add mobile media query in `site/style.css`** — grid to one column under ~480px; nav links wrap.

- [ ] **Step 3: Verify**

Run: both Node test files (still pass) + `node --check site/main.js`.
Browser at 375px width: no horizontal scroll; one-column cards (Review Focus #5).
Browser with "reduce motion" emulated in devtools: canvas stays blank/still.

- [ ] **Step 4: Commit**

```bash
git add site/main.js site/style.css
git commit -m "add hero canvas flourish with reduced-motion guard, mobile layout

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 5: Deploy instructions + final weight check

**Files:**
- Create: `DEPLOY.md` (repo root — NOT under `site/`, so it never publishes)

**Interfaces:**
- Consumes: finished `site/` from Tasks 1–4.
- Produces: `DEPLOY.md` with exact GitHub Pages steps: create repo, push `site/` contents as the Pages source folder (repo settings → Pages → source = `site/` branch), note that `docs/`, `.remember/`, `test/`, `DEPLOY.md` are excluded from publication.

- [ ] **Step 1: Write `DEPLOY.md`** per Interfaces.

- [ ] **Step 2: Final checks**

Run: `du -sh site/` — expect well under 200 KB total (spec: light page weight).
Run: both Node test files one final time.
Browser: reload the page, confirm no console errors, iframe card loads (or shows a network error only if the placeholder URL is fake — expected with placeholders).

- [ ] **Step 3: Commit**

```bash
git add DEPLOY.md
git commit -m "add GitHub Pages deploy instructions

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

## Self-Review notes

- Spec coverage: hero, games grid (iframe/fallback), about, contact, data-driven cards, dark theme, Pages from `site/`, generated thumbnails, lazy iframes, no framework, no external assets — all mapped to Tasks 1–5. Placeholder content layer = Task 1 shape.
- "Left to builder" items (exact spacing, breakpoint values, particle style) are decided inside tasks 3–4 as stated, not left open.
- No build step anywhere; tests run with bare `node`.
