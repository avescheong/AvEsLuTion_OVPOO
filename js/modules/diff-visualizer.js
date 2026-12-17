/* js/modules/diff-visualizer.js — Live Before vs. After OVPOO Transformation Visualizer */
(function (global) {
  "use strict";
  const NS = (global.AvEsLuTion = global.AvEsLuTion || {});

  const DiffVisualizer = {
    id: "diff-visualizer",
    name: "Before vs. After OVPOO Diff Visualizer",
    version: "1.2.0",
    init(ctx) {
      const btnPrompt = document.getElementById("btnViewPrompt");
      const btnDiff = document.getElementById("btnViewDiff");
      if (btnPrompt) btnPrompt.addEventListener("click", () => { ctx.state.viewMode = "prompt"; ctx.renderAll(); });
      if (btnDiff) btnDiff.addEventListener("click", () => { ctx.state.viewMode = "diff"; ctx.renderAll(); });
    },
    onRender(payload) {
      const { state, baseAnalysis, shownAnalysis, finalOut, finSc } = payload;
      const outEl = document.getElementById("compiledOutput");
      const diffGrid = document.getElementById("diffGrid");
      const btnPrompt = document.getElementById("btnViewPrompt");
      const btnDiff = document.getElementById("btnViewDiff");
      if (!outEl || !diffGrid) return;

      const isDiff = state.viewMode === "diff";
      outEl.style.display = isDiff ? "none" : "block";
      diffGrid.classList.toggle("show", isDiff);
      if (btnPrompt) {
        btnPrompt.classList.toggle("active", !isDiff);
        btnPrompt.setAttribute("aria-pressed", String(!isDiff));
      }
      if (btnDiff) {
        btnDiff.classList.toggle("active", isDiff);
        btnDiff.setAttribute("aria-pressed", String(isDiff));
      }
      if (isDiff) {
        document.getElementById("diffBeforeScore").textContent = `${baseAnalysis.rawScore}/100`;
        document.getElementById("diffAfterScore").textContent = `${finSc}/100`;
        document.getElementById("diffBeforeTags").innerHTML = baseAnalysis.letterResults
          .map(L => `<span class="diff-tag ${L.passed ? "" : "miss"}">${L.char}: ${L.passed ? "✓" : "Missing"}</span>`)
          .join("");
        document.getElementById("diffAfterTags").innerHTML = shownAnalysis.letterResults
          .map(L => `<span class="diff-tag ${L.passed ? "" : "miss"}">${L.char}: ${L.passed ? "✓" : "Add"}</span>`)
          .join("");
        document.getElementById("diffBeforeBody").textContent = state.raw.trim() || "Type a rough prompt above to see the live transformation.";
        document.getElementById("diffAfterBody").textContent = finalOut || "Your structured OVPOO prompt will appear here.";
      }
    }
  };

  NS.DiffVisualizer = DiffVisualizer;
  if (NS.Modules) NS.Modules.register(DiffVisualizer);
})(window);
