/* js/modules/theme-controller.js — One-Tap Obsidian <-> Classic Light Theme + Deep-Link Router */
(function (global) {
  "use strict";
  const NS = (global.AvEsLuTion = global.AvEsLuTion || {});

  const ThemeController = {
    id: "theme-controller",
    name: "Obsidian / Classic Light Theme Switcher",
    version: "1.2.0",
    init(ctx) {
      const themeBtn = document.getElementById("btnThemeToggle");
      function applyTheme(mode, silent) {
        const isLight = mode === "light";
        document.documentElement.dataset.theme = isLight ? "light" : "dark";
        const metaTheme = document.querySelector('meta[name="theme-color"]');
        if (metaTheme) metaTheme.setAttribute("content", isLight ? "#F4F6FA" : "#070B14");
        if (themeBtn) {
          themeBtn.textContent = isLight ? "Obsidian" : "Light";
          themeBtn.setAttribute("aria-pressed", String(isLight));
        }
        try { localStorage.setItem("aveslution_ovpoo_theme", isLight ? "light" : "dark"); } catch (_) {}
        if (!silent && ctx && typeof ctx.showToast === "function") {
          ctx.showToast(isLight ? "Classic Light mode on" : "Obsidian Hyperframe mode on");
        }
      }

      const urlParams = new URLSearchParams(window.location.search);
      const qTheme = urlParams.get("theme");
      let savedTheme = "dark";
      try { savedTheme = localStorage.getItem("aveslution_ovpoo_theme") || "dark"; } catch (_) {}
      applyTheme(qTheme === "light" || qTheme === "dark" ? qTheme : savedTheme, true);

      if (themeBtn) {
        themeBtn.addEventListener("click", () => {
          const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
          applyTheme(next, false);
        });
      }

      if (urlParams.get("mode") === "workbench") {
        requestAnimationFrame(() => {
          const wb = document.getElementById("workbench");
          if (wb) wb.scrollIntoView({ behavior: "auto" });
        });
      }

      this.applyTheme = applyTheme;
    }
  };

  NS.ThemeController = ThemeController;
  if (NS.Modules) NS.Modules.register(ThemeController);
})(window);
