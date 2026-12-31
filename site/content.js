// PLACEHOLDER DATA — replace with real content
//
// This file is the single content layer for the site. Swap the values below
// for real data; layout code (main.js / index.html) stays untouched.
//
// Works two ways:
//   - Browser: <script src="content.js"> exposes globalThis.CONTENT
//   - Node:    require("../site/content.js") → { CONTENT }

globalThis.CONTENT = {
  PROFILE: {
    name: "Your Name",
    pitch: "I build JavaScript games in the browser.",
    about:
      "Second-year computer science student who ships playable things: " +
      "canvas engines, physics, and game loops from scratch. " +
      "Replace this with a few sentences about you.",
  },

  GAMES: [
    {
      title: "Game One (placeholder)",
      description:
        "Short description of what this game is and what you learned building it.",
      tech: ["Vanilla JS", "Canvas 2D"],
      // A liveUrl makes the card embed a playable iframe.
      liveUrl: "https://example.com/game-one-placeholder",
      repoUrl: "https://github.com/your-username/game-one-placeholder",
    },
    {
      title: "Game Two (placeholder)",
      description:
        "No live URL yet — the card falls back to a generated thumbnail and a source link.",
      tech: ["Three.js", "WebGL"],
      repoUrl: "https://github.com/your-username/game-two-placeholder",
      // OPTIONAL: a local/relative image path, e.g. "assets/game-two.png".
      // When set and no liveUrl, the card shows this image; if it 404s,
      // the card automatically falls back to the generated placeholder
      // (onerror in main.js), so a broken thumbnail can never ship.
      // thumbnail: "assets/game-two.png",
    },
    {
      title: "Game Three (placeholder)",
      description: "Another game, one more entry in this array is all it takes.",
      tech: ["PixiJS"],
      repoUrl: "https://github.com/your-username/game-three-placeholder",
    },
  ],

  SOCIALS: [
    { label: "GitHub", url: "https://github.com/your-username" },
    { label: "itch.io", url: "https://your-username.itch.io" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/your-username" },
    { label: "Email", url: "mailto:you@example.com" },
  ],
};

if (typeof module !== "undefined") module.exports = { CONTENT };
