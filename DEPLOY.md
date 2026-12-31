# Deploying the portfolio to GitHub Pages

No build step, no dependencies — the `site/` folder **is** the website.

## 1. Push the repo

```bash
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```

(Work was done on a `portfolio-site` branch — merge it into `main` first if you keep branches.)

## 2. Point Pages at the `site/` folder

1. On GitHub, open the repo → **Settings** → **Pages**.
2. Under *Build and deployment → Source*, select **Deploy from a branch**.
3. Branch: `main`, Folder: **`/ (root)` → `site`** (choose the folder option and pick `site`).
4. Save. Pages will publish only the contents of `site/` — `index.html`, `style.css`, `content.js`, `main.js`.

### What never gets published

The Pages source folder is exactly `site/`, so these stay private to the repo:

| Path | Why it's excluded |
|------|-------------------|
| `docs/` | design spec + implementation plan |
| `test/` | Node tests |
| `.remember/` | local tooling state (also git-ignored) |
| `DEPLOY.md` | this file, at repo root |

## 3. Your URL

- `https://<your-username>.github.io/<repo-name>/`

All asset paths in `site/` are relative, so this also works as-is for:
a `username.github.io` custom repo (URL `https://<user>.github.io/`) or any
other static host (Netlify, Cloudflare Pages) where you publish the `site/`
folder as the site root.

## 4. After deploying

- Replace the placeholder content in `site/content.js` (name, pitch, games,
  socials) — that file is the **only** content edit needed; layout code is
  data-driven and untouched.
- Re-run the tests after content edits: `node test/content.test.js && node test/cards.test.js && node test/hero.test.js`
- Push again; Pages rebuilds automatically on push.
