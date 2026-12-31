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
    // onerror: a dead thumbnail URL swaps back to the generated
    // placeholder so a broken <img> can never ship.
    preview = `<img class="game-thumb" src="${escapeHtml(
      game.thumbnail
    )}" alt="${escapeHtml(game.title)}" onerror="this.replaceWith(Object.assign(document.createElement('div'), { className: 'thumb-placeholder', textContent: this.closest('.game-card').querySelector('.card-title').textContent }))">`;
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

// initHero() — cheap drifting-particles flourish on #hero-canvas.
// Skips the loop entirely when the user prefers reduced motion.
function initHero() {
  const canvas = document.getElementById("hero-canvas");
  if (!canvas) return;

  const reduce =
    typeof matchMedia === "function" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;

  const ctx = canvas.getContext("2d");
  const resize = () => {
    canvas.width = canvas.offsetWidth || canvas.width;
    canvas.height = canvas.offsetHeight || canvas.height;
  };
  resize();
  if (typeof window !== "undefined") window.addEventListener("resize", resize);

  const DOTS = 40;
  const dots = Array.from({ length: DOTS }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    vx: (Math.random() - 0.5) * 0.4,
    vy: (Math.random() - 0.5) * 0.4,
  }));

  const LINK_DIST = 110;

  function frame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (const d of dots) {
      d.x += d.vx;
      d.y += d.vy;
      if (d.x < 0 || d.x > canvas.width) d.vx *= -1;
      if (d.y < 0 || d.y > canvas.height) d.vy *= -1;
      ctx.fillStyle = "rgba(63, 185, 80, 0.9)";
      ctx.beginPath();
      ctx.arc(d.x, d.y, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = "rgba(63, 185, 80, 0.18)";
    ctx.lineWidth = 1;
    for (let i = 0; i < dots.length; i++) {
      for (let j = i + 1; j < dots.length; j++) {
        const dx = dots[i].x - dots[j].x;
        const dy = dots[i].y - dots[j].y;
        if (Math.hypot(dx, dy) < LINK_DIST) {
          ctx.beginPath();
          ctx.moveTo(dots[i].x, dots[i].y);
          ctx.lineTo(dots[j].x, dots[j].y);
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

// init() — DOM wiring. Guarded so Node test runs (no document) are fine.
// The PROFILE/GAMES/SOCIALS guards make a hand-edited content.js that
// dropped a section degrade to empty sections instead of blanking the
// page with an uncaught error.
function init() {
  if (typeof document === "undefined") return;
  const content = globalThis.CONTENT;
  if (!content) return;

  const byId = (id) => document.getElementById(id);
  if (byId("profile-name") && content.PROFILE) {
    byId("profile-name").textContent = content.PROFILE.name;
    if (byId("profile-pitch")) byId("profile-pitch").textContent = content.PROFILE.pitch;
    if (byId("profile-about")) byId("profile-about").textContent = content.PROFILE.about;
  }
  const grid = byId("games-grid");
  if (grid) grid.innerHTML = renderGameCards(content.GAMES);
  const socials = byId("socials");
  if (socials) socials.innerHTML = renderSocials(content.SOCIALS);
  initHero();
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", init);
}

if (typeof module !== "undefined")
  module.exports = {
    escapeHtml,
    renderGameCard,
    renderGameCards,
    renderSocials,
    init,
    initHero,
  };
