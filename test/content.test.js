// Test: site/content.js shape contract
// Run: node test/content.test.js
const { strict: assert } = require("node:assert");
const { CONTENT } = require("../site/content.js");

// PROFILE
assert.equal(typeof CONTENT.PROFILE.name, "string", "PROFILE.name must be a string");
assert.ok(CONTENT.PROFILE.name.length > 0, "PROFILE.name must be non-empty");
assert.equal(typeof CONTENT.PROFILE.pitch, "string", "PROFILE.pitch must be a string");
assert.ok(CONTENT.PROFILE.pitch.length > 0, "PROFILE.pitch must be non-empty");

// GAMES
assert.ok(Array.isArray(CONTENT.GAMES), "GAMES must be an array");
assert.ok(CONTENT.GAMES.length >= 3, "GAMES must have at least 3 entries");
for (const g of CONTENT.GAMES) {
  assert.equal(typeof g.title, "string", "game title must be a string");
  assert.ok(Array.isArray(g.tech), "game tech must be an array");
  assert.ok(g.tech.length > 0, "game tech must be non-empty");
  for (const t of g.tech) assert.equal(typeof t, "string", "tech entry must be a string");
}
assert.ok(
  CONTENT.GAMES.some((g) => !!g.liveUrl),
  "at least one game must have a truthy liveUrl"
);
for (const g of CONTENT.GAMES) {
  if (g.liveUrl) {
    assert.ok(
      g.repoUrl || (() => {
        try { new URL(g.liveUrl); return true; } catch { return false; }
      })(),
      `game "${g.title}" with liveUrl must have repoUrl or a valid liveUrl URL`
    );
  }
}

// SOCIALS
assert.ok(Array.isArray(CONTENT.SOCIALS), "SOCIALS must be an array");
for (const s of CONTENT.SOCIALS) {
  assert.equal(typeof s.label, "string", "social label must be a string");
  assert.equal(typeof s.url, "string", "social url must be a string");
}

console.log("content.test.js: all assertions passed");
