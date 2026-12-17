# AvEsLuTion_OVPOO — Hyperframe Dual-Aspect Modular Edition (v1.2)

- **Live App (GitHub Pages):** https://avescheong.github.io/AvEsLuTion_OVPOO/
- **Main Hub:** https://avescheong.github.io/GitHub_Aves_Cheong/

Offline, zero-AI **OVPOO** (`Objective`, `Variables`, `Purpose`, `Operational`, `Output`) prompt companion for students, engineers, educators, and professionals. Runs 100% offline on iPhone (Safari PWA) and Windows (Edge/Chrome PWA or direct local HTML).

## Folder Structure
- `index.html` — Pure semantic HTML shell (~13 KB, zero inline CSS/JS)
- `css/` — Modular stylesheets (`01-tokens.css` → `05-responsive.css`)
- `js/core/` — `module-registry.js`, `ovpoo-engine.js`, `storage.js`
- `js/modules/` — Plug-and-play feature modules (`hyperframe-stage.js`, `theme-controller.js`, `diff-visualizer.js`, `example-plugin.js`)
- `js/app.js` — Main workbench controller & Service Worker registration
- `assets/` — Official SVG logo, 192/512 PWA icons, 4× 16:9 desktop WebP plates, 4× 9:16 portrait WebP plates
- `scripts/verify_repo.js` — Automated Node syntax & 1:1 asset verifier

## Adding a Future Module
1. Create `js/modules/your-module.js` using `js/modules/example-plugin.js` as a template.
2. Register it with `window.AvEsLuTion.Modules.register({ id, name, init(ctx), onRender(payload) })`.
3. Add `<script defer src="js/modules/your-module.js"></script>` in `index.html` right before `js/app.js`.
4. Add `"./js/modules/your-module.js"` to `ASSETS` in `sw.js` and bump `CACHE`.

## Verify Locally
```bash
node scripts/verify_repo.js
```

## Push to GitHub (Clean Repo or Dedicated Orphan Branch)
```bash
# Option A: New GitHub repository
git init -b main
git add .
git commit -m "Release AvEsLuTion_OVPOO Modular v1.2 (Dual-Aspect Hyperframe)"
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main

# Option B: Automatic GitHub Pages deployment
# Pushing to `main` automatically verifies and deploys to GitHub Pages via `.github/workflows/deploy-pages.yml`.

# Option C: Deploy directly to Netlify
# Drag-and-drop this folder into Netlify Drop, or connect the GitHub repo (publish = ".")
```

## Deep-Link Query Parameters
- `?theme=dark` — Opens in Obsidian Hyperframe Mode
- `?theme=light&mode=workbench` — Opens directly on the Classic Light Workbench
