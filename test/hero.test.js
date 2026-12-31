// Tests: initHero() reduced-motion guard (Review Focus #4)
// Run: node test/hero.test.js
const { strict: assert } = require("node:assert");
const { initHero } = require("../site/main.js");

function harness({ reduced }) {
  let rafCalls = 0;
  const canvas = {
    width: 0,
    height: 0,
    getContext: () => ({
      clearRect() {},
      fillRect() {},
      fillText() {},
      canvas,
      globalAlpha: 1,
      beginPath() {},
      arc() {},
      fill() {},
      moveTo() {},
      lineTo() {},
      stroke() {},
    }),
  };
  globalThis.document = {
    getElementById: (id) => (id === "hero-canvas" ? canvas : null),
    addEventListener() {},
  };
  globalThis.matchMedia = (q) => ({ matches: reduced, media: q });
  globalThis.requestAnimationFrame = () => {
    rafCalls++;
  };
  globalThis.cancelAnimationFrame = () => {};
  return { rafCalls: () => rafCalls };
}

// Reduced motion: the loop must not start at all.
{
  const h = harness({ reduced: true });
  initHero();
  assert.equal(h.rafCalls(), 0, "no rAF scheduled when reduced-motion is set");
}

// Normal: the loop starts (at least one rAF call on the first frame).
{
  const h = harness({ reduced: false });
  initHero();
  assert.ok(h.rafCalls() >= 1, "rAF scheduled when reduced-motion is off");
}

// No canvas on the page: no crash, no loop.
{
  const h = harness({ reduced: false });
  globalThis.document = { getElementById: () => null, addEventListener() {} };
  globalThis.matchMedia = () => ({ matches: false });
  globalThis.requestAnimationFrame = () => {};
  initHero();
  assert.equal(h.rafCalls(), 0, "no loop when #hero-canvas is absent");
}

console.log("hero.test.js: all assertions passed");
