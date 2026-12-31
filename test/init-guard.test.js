// Test: init() must not throw when CONTENT is missing PROFILE (owner typo case).
// Run: node test/init-guard.test.js
//
// Simulates module load in a DOM-ready browser: a document shim whose
// DOMContentLoaded registration fires the handler immediately, and whose
// getElementById returns element stubs so the element-assignment lines in
// init() actually evaluate CONTENT.PROFILE.* (the case under test).
const { strict: assert } = require("node:assert");

function loadMain() {
  const ctx = {
    clearRect() {}, beginPath() {}, arc() {}, fill() {},
    moveTo() {}, lineTo() {}, stroke() {},
  };
  const elStub = () => ({
    textContent: "",
    innerHTML: "",
    getContext: () => ctx,
    offsetWidth: 800,
    offsetHeight: 400,
  });
  globalThis.document = {
    readyState: "complete",
    addEventListener(ev, fn) {
      if (ev === "DOMContentLoaded") fn(); // DOM already ready → fire now
    },
    getElementById: () => elStub(),
  };
  globalThis.matchMedia = () => ({ matches: false });
  globalThis.requestAnimationFrame = () => {};
  delete require.cache[require.resolve("../site/main.js")];
  require("../site/main.js"); // registration runs init() at module load
}

// Normal: full CONTENT → init() runs without throwing.
{
  globalThis.CONTENT = {
    PROFILE: { name: "N", pitch: "P", about: "A" },
    GAMES: [],
    SOCIALS: [],
  };
  assert.doesNotThrow(loadMain, "init() with full CONTENT did not throw");
}

// Degenerate: owner typo'd content.js → PROFILE missing. Must NOT throw.
// (This is the regression the guard in init() protects against.)
{
  globalThis.CONTENT = { GAMES: [], SOCIALS: [] };
  assert.doesNotThrow(
    loadMain,
    "init() must not throw when CONTENT.PROFILE is absent"
  );
}

console.log("init-guard.test.js: all assertions passed");
