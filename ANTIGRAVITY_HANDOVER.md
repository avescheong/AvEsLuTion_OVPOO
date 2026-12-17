# ANTIGRAVITY_HANDOVER.md — AvEsLuTion_OVPOO Modular v1.2

## Architecture & Module Contract
- **Zero-Build, Zero-CDN, Offline-First:** Runs via `file://`, GitHub Pages, or Netlify without bundlers or external CDNs.
- **Namespace:** `window.AvEsLuTion` exposes `Modules`, `OvpooEngine`, `Store`, `Hyperframe`, `ThemeController`, and `DiffVisualizer`.
- **CSS Cascade Order:**
  1. `css/01-tokens.css` — Root variables & base reset
  2. `css/02-hyperframe.css` — Act 1 fixed stage, topbar, buttons, runway, seam bridge
  3. `css/03-workbench.css` — Act 2 smoked-glass workbench, OVPOO coach, diff grid, modal, toast
  4. `css/04-theme-light.css` — High-contrast Classic Light theme (`html[data-theme="light"]`)
  5. `css/05-responsive.css` — Dual-aspect `9:16` portrait framing, mobile scroll-fade, `prefers-reduced-motion`
- **JS Load Order (`<script defer>`):**
  1. `js/core/module-registry.js`
  2. `js/core/ovpoo-engine.js`
  3. `js/core/storage.js`
  4. `js/modules/*.js` (auto-register into `AvEsLuTion.Modules`)
  5. `js/app.js` (initializes core UI, calls `Modules.initAll(ctx)` and `Modules.emit("onRender", payload)`)

## Engineering Invariants
- Never exceed `500 KB` on `index.html` (currently ~13 KB).
- Keep `web_qa_gate.py` at **0 Errors, 0 Warnings, 0 MWG issues**.
- Keep `node scripts/verify_repo.js` passing before every commit/release.
- Never commit `Archive/`, `*.zip`, or `*.part_*` into Git (enforced by `.gitignore`).
