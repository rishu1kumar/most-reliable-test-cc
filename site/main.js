// site/main.js — pure renderers + DOM wiring for the portfolio.
//
// The renderer functions are pure (data in → HTML string out) so they are
// unit-testable in Node. init() is the only function that touches document.
//
// Works two ways (see content.js):
//   - Browser: <script src="main.js"> after content.js
//   - Node:    require("./main.js")

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// One game card as an HTML string.
// - liveUrl   → lazy <iframe> preview
// - (no liveUrl) → generated .thumb-placeholder div (never a broken <img>)
// - repoUrl   → "View source" link (omitted if absent)
// - thumbnail → <img> only when present
function renderGameCard(game, index) {
  const chips = (game.tech || [])
    .map((t) => `<span class="chip">${escapeHtml(t)}</span>`)
    .join("");

  let preview;
  if (game.liveUrl) {
    preview = `<iframe class="game-frame" loading="lazy" src="${escapeHtml(
      game.liveUrl
    )}" title="${escapeHtml(game.title)}" frameborder="0"></iframe>`;
  } else if (game.thumbnail) {
    preview = `<img class="game-thumb" src="${escapeHtml(
      game.thumbnail
    )}" alt="${escapeHtml(game.title)}">`;
  } else {
    preview = `<div class="thumb-placeholder">${escapeHtml(game.title)}</div>`;
  }

  const source = game.repoUrl
    ? `<a class="source-link" href="${escapeHtml(
        game.repoUrl
      )}" target="_blank" rel="noopener">View source</a>`
    : "";

  return `<article class="game-card">
  ${preview}
  <div class="card-body">
    <h3 class="card-title">${escapeHtml(game.title)}</h3>
    <p class="card-desc">${escapeHtml(game.description || "")}</p>
    <div class="chips">${chips}</div>
    ${source}
  </div>
</article>`;
}

function renderGameCards(games) {
  return (games || []).map((g, i) => renderGameCard(g, i)).join("\n");
}

// One <a> per social; entries missing label or url are skipped entirely.
function renderSocials(socials) {
  return (socials || [])
    .filter((s) => s && s.label && s.url)
    .map(
      (s) =>
        `<a class="social-link" href="${escapeHtml(
          s.url
        )}" target="_blank" rel="noopener">${escapeHtml(s.label)}</a>`
    )
    .join("\n");
}

// init() — DOM wiring. Guarded so Node test runs (no document) are fine.
function init() {
  if (typeof document === "undefined") return;
  const content = globalThis.CONTENT;
  if (!content) return;

  const byId = (id) => document.getElementById(id);
  if (byId("profile-name")) byId("profile-name").textContent = content.PROFILE.name;
  if (byId("profile-pitch")) byId("profile-pitch").textContent = content.PROFILE.pitch;
  if (byId("profile-about")) byId("profile-about").textContent = content.PROFILE.about;
  const grid = byId("games-grid");
  if (grid) grid.innerHTML = renderGameCards(content.GAMES);
  const socials = byId("socials");
  if (socials) socials.innerHTML = renderSocials(content.SOCIALS);
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", init);
}

if (typeof module !== "undefined")
  module.exports = { escapeHtml, renderGameCard, renderGameCards, renderSocials, init };
