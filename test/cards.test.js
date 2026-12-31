// Tests: pure card/social renderers in site/main.js
// Run: node test/cards.test.js
const { strict: assert } = require("node:assert");
const {
  escapeHtml,
  renderGameCard,
  renderGameCards,
  renderSocials,
} = require("../site/main.js");

// 1. liveUrl + repoUrl → lazy iframe + "View source" link
{
  const card = renderGameCard({
    title: "X",
    tech: ["js"],
    liveUrl: "https://a.io/x",
    repoUrl: "https://gh/a/x",
  });
  assert.ok(card.includes("<iframe"), "iframe present when liveUrl set");
  assert.ok(card.includes('loading="lazy"'), "iframe must be lazy-loaded");
  assert.ok(card.includes('src="https://a.io/x"'), "iframe src is the liveUrl");
  assert.ok(card.includes("View source"), "repoUrl yields a View source link");
  assert.ok(card.includes('href="https://gh/a/x"'), "View source links to repoUrl");
}

// 2. no liveUrl, no thumbnail → generated placeholder, never an iframe or <img>
{
  const card = renderGameCard({ title: "Y", tech: ["js"] });
  assert.ok(!card.includes("<iframe"), "no iframe without liveUrl");
  assert.ok(!card.includes("<img"), "no <img> without thumbnail");
  assert.ok(card.includes("thumb-placeholder"), "placeholder div used instead");
  assert.ok(card.includes("Y"), "placeholder shows the game title");
}

// 3. each tech entry becomes its own chip span
{
  const card = renderGameCard({ title: "Z", tech: ["a", "b"] });
  const chips = card.match(/class="chip"/g);
  assert.equal(chips.length, 2, "one chip span per tech entry");
  assert.ok(card.includes(">a<"), "chip a");
  assert.ok(card.includes(">b<"), "chip b");
}

// 4. liveUrl without repoUrl → source link omitted, no "undefined" leaks
{
  const card = renderGameCard({ title: "W", tech: ["js"], liveUrl: "https://a.io/w" });
  assert.ok(!card.includes("undefined"), "no undefined strings in card");
  assert.ok(!card.includes("View source"), "no source link without repoUrl");
}

// 5. socials: entries missing label or url are skipped, not rendered as dead links
{
  const html = renderSocials([
    { label: "GitHub", url: "https://gh" },
    { url: "no-label" },
  ]);
  assert.equal(
    (html.match(/<a/g) || []).length,
    1,
    "incomplete social entries are skipped"
  );
  assert.ok(html.includes("GitHub"), "complete entry still renders");
}

// 6. thumbnail present → <img> with an onerror fallback so a 404 never shows a broken image
{
  const card = renderGameCard({ title: "T", tech: ["js"], thumbnail: "img.png" });
  assert.ok(card.includes("<img"), "thumbnail renders an <img>");
  assert.ok(card.includes('src="img.png"'), "img src is the thumbnail path");
  assert.ok(card.includes("onerror="), "img carries an onerror fallback");
  assert.ok(!card.includes("undefined"), "no undefined leaks");
}

// escapeHtml: the five HTML-unsafe characters
assert.equal(escapeHtml("&"), "&amp;");
assert.equal(escapeHtml("<"), "&lt;");
assert.equal(escapeHtml(">"), "&gt;");
assert.equal(escapeHtml('"'), "&quot;");
assert.equal(escapeHtml("'"), "&#39;");
assert.equal(escapeHtml('a&"<>b'), "a&amp;&quot;&lt;&gt;b");

console.log("cards.test.js: all assertions passed");
