/* js/app.js — AvEsLuTion_OVPOO Main Workbench Controller */
// --- UI STATE & CONTROLLER (Full v2.2 Auto-Detect + Inline Coach Parity) ---
const state = {
  raw: "",
  manualDomain: null,
  detected: { domain: "everyday", source: "default", altDomain: null },
  selectedChipIds: new Set(),
  userFills: {},
  focusedLetter: null,
  altitude: "ready",
  viewMode: "prompt",
  autoClean: true,
  manualEdit: null,
  exampleIdx: 0,
  library: [],
  customChips: []
};

const $ = id => document.getElementById(id);
let toastTimer = null;

function showToast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}

function escapeHtml(s) {
  return String(s || "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}

function copyText(text) {
  if (!text) return showToast("Nothing to copy yet");
  const fallback = () => {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); showToast("Copied to clipboard"); }
    catch (_) { showToast("Select and copy manually"); }
    document.body.removeChild(ta);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast("Copied to clipboard"), fallback);
  } else {
    fallback();
  }
}

function getActiveDomain() { return state.manualDomain || state.detected.domain || "everyday"; }
function getAvailableChips(domainId) {
  return [...(OvpooEngine.DOMAINS[domainId]?.chips || []), ...state.customChips.filter(c => c.domain === "all" || c.domain === domainId)];
}

function scrollToWorkbench() {
  const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  $("workbench").scrollIntoView({ behavior: rm ? "auto" : "smooth" });
}

function renderAll() {
  state.detected = OvpooEngine.detectDomain(state.raw);
  const isAutoMode = state.manualDomain === null;
  const activeDomain = getActiveDomain();
  const detectedLabel = OvpooEngine.DOMAINS[state.detected.domain]?.label || "Everyday & Creative";
  const activeLabel = OvpooEngine.DOMAINS[activeDomain]?.label || "Everyday & Creative";

  const allChips = getAvailableChips(activeDomain);
  const selectedChips = allChips.filter(c => state.selectedChipIds.has(c.id));
  const alts = OvpooEngine.buildAltitudes(state.raw, activeDomain, selectedChips, state.autoClean, state.userFills);
  const activeAlt = alts[state.altitude] || alts.ready;
  const baseAnalysis = OvpooEngine.analyze(state.raw, selectedChips, state.userFills);
  const shownAnalysis = activeAlt.analysis;

  // Drive background Hyperframe monolith charge from live OVPOO score!
  Hyperframe.setWorkbenchScore(state.raw.trim() ? shownAnalysis.score : 15);

  const autoBtnLabel = state.raw.trim() && state.detected.source === "auto" ? `Auto (${detectedLabel})` : "Auto-Detect";
  const domainBtns = Object.values(OvpooEngine.DOMAINS).map(d => {
    const isManualAct = !isAutoMode && state.manualDomain === d.id;
    return `<button type="button" class="topic-opt ${isManualAct ? "active" : ""}" data-domain="${d.id}" aria-pressed="${isManualAct}">${escapeHtml(d.label)}</button>`;
  }).join("");

  $("topicSegment").innerHTML = `
    <button type="button" class="topic-opt auto-opt ${isAutoMode ? "active" : ""}" data-domain="__auto__" aria-pressed="${isAutoMode}">${escapeHtml(autoBtnLabel)}</button>
    <span class="topic-divider" aria-hidden="true"></span>
    ${domainBtns}
  `;

  if (isAutoMode) {
    $("topicStatus").textContent = state.raw.trim() && state.detected.source === "auto" ? `Auto-detected: ${detectedLabel}` : "Auto-detect is on";
    $("btnReturnAuto").style.display = "none";
  } else {
    $("topicStatus").textContent = `Pinned to ${activeLabel}`;
    $("btnReturnAuto").style.display = "inline-flex";
  }

  if (isAutoMode && state.detected.altDomain) {
    const altCfg = OvpooEngine.DOMAINS[state.detected.altDomain];
    $("tieText").textContent = `This also fits ${altCfg.label}.`;
    $("btnSwitchAlt").dataset.alt = altCfg.id;
    $("btnSwitchAlt").textContent = `Use ${altCfg.label}`;
    $("tieStrip").classList.add("show");
  } else {
    $("tieStrip").classList.remove("show");
  }

  $("starterStrip").classList.toggle("hidden", state.raw.trim().length > 0);

  const inputSc = baseAnalysis.score;
  const finSc = shownAnalysis.score;
  const cls = finSc >= 80 ? "hi" : finSc >= 40 ? "mid" : "";
  $("scoreDisplay").innerHTML = state.raw.trim() && finSc > inputSc
    ? `<span>${inputSc}</span> &rarr; <span class="${cls}">${finSc}/100</span>`
    : `<span class="${cls}">${finSc}/100</span>`;

  $("shortNote").classList.toggle("show", baseAnalysis.isShortFollowUp);

  $("ovpooBar").innerHTML = baseAnalysis.letterResults.map(L => {
    const clsState = !state.raw.trim() ? "" : (L.passed ? "pass" : "miss");
    const foc = state.focusedLetter === L.id ? "focused" : "";
    const stTxt = !state.raw.trim() ? "Ready" : (L.passed ? "Covered" : "Add");
    return `<button type="button" class="ovpoo-btn ${clsState} ${foc}" data-letter="${L.id}" aria-pressed="${state.focusedLetter === L.id}"><span class="ovpoo-char">${L.char}</span><span class="ovpoo-name">${escapeHtml(L.shortName)}</span><span class="ovpoo-state">${stTxt}</span></button>`;
  }).join("");

  const focusedObj = OvpooEngine.LETTERS.find(l => l.id === state.focusedLetter);
  let visibleChips = allChips;
  if (focusedObj) {
    $("coachTitle").textContent = `${focusedObj.char}: ${focusedObj.name}`;
    $("coachQuestion").textContent = focusedObj.question;
    $("btnShowMissing").style.display = "inline-flex";
    $("coachInputRow").classList.add("show");
    $("coachInput").placeholder = focusedObj.placeholder;
    $("coachInput").value = state.userFills[focusedObj.id] || "";
    visibleChips = allChips.filter(c => c.dim === focusedObj.id);
  } else {
    $("btnShowMissing").style.display = "none";
    $("coachInputRow").classList.remove("show");
    const missSet = new Set(baseAnalysis.missingIds);
    const priority = allChips.filter(c => state.selectedChipIds.has(c.id) || missSet.has(c.dim));
    visibleChips = [...priority, ...allChips.filter(c => !state.selectedChipIds.has(c.id) && !missSet.has(c.dim))];
    $("coachTitle").textContent = state.raw.trim() && priority.length
      ? `Fill your ${priority.length} missing OVPOO area${priority.length > 1 ? "s" : ""}`
      : `1-click helpers for ${activeLabel}`;
    $("coachQuestion").textContent = "Tap any letter above to type your own detail, or tap a ready-made helper below.";
  }

  const letterLabelMap = { objective: "O", variables: "V", purpose: "P", operational: "O", output: "O" };
  $("userFills").innerHTML = Object.entries(state.userFills)
    .filter(([, v]) => v && v.trim())
    .map(([k, v]) => `<span class="fill-pill"><span><strong>${letterLabelMap[k]}:</strong> ${escapeHtml(v)}</span><button type="button" data-remove-fill="${k}" aria-label="Remove ${k} detail">&times;</button></span>`)
    .join("");

  $("chipWrap").innerHTML = visibleChips.map(c => {
    const sel = state.selectedChipIds.has(c.id);
    return `<button type="button" class="helper-chip ${sel ? "selected" : ""}" data-chip="${escapeHtml(c.id)}" aria-pressed="${sel}">${escapeHtml(c.label)}</button>`;
  }).join("");

  $("strengthGrid").innerHTML = ["quick", "ready", "full"].map(k => {
    const item = alts[k];
    const act = state.altitude === k;
    const scCls = item.score >= 80 ? "hi" : item.score >= 40 ? "mid" : "";
    return `<button type="button" class="strength-btn ${act ? "active" : ""}" data-alt="${k}" aria-pressed="${act}"><span class="strength-top"><span class="strength-name">${escapeHtml(item.name)}</span><span class="strength-score ${scCls}">${item.score}/100</span></span><span class="strength-desc">${escapeHtml(item.desc)} (${item.words} words)</span></button>`;
  }).join("");

  const finalOut = state.manualEdit !== null ? state.manualEdit : activeAlt.text;
  const outEl = $("compiledOutput");
  if (outEl.value !== finalOut) outEl.value = finalOut;

  if (window.AvEsLuTion && window.AvEsLuTion.Modules) {
    window.AvEsLuTion.Modules.emit("onRender", { state, baseAnalysis, shownAnalysis, finalOut, finSc });
  }

  const outWords = finalOut ? finalOut.split(/\s+/).filter(Boolean).length : 0;
  $("wordMeta").textContent = `${outWords} words`;
  $("editedFlag").classList.toggle("show", state.manualEdit !== null);

  Store.lsSet("ovpoo_hf_draft_v1", { raw: state.raw, manualDomain: state.manualDomain, altitude: state.altitude });
}

function renderLibrary() {
  $("libCount").textContent = String(state.library.length);
  const q = ($("libSearch").value || "").trim().toLowerCase();
  const items = state.library.filter(it => !q || (it.title || "").toLowerCase().includes(q) || (it.compiled || "").toLowerCase().includes(q));
  if (!items.length) {
    $("libList").innerHTML = `<div class="empty-state">No saved prompts yet. Tap Save to library on any prompt to keep it offline.</div>`;
    return;
  }
  $("libList").innerHTML = items.map(it => `
    <div class="list-row">
      <div class="list-row-head"><strong>${escapeHtml(it.title || "Untitled prompt")}</strong><span class="list-row-meta">${escapeHtml(OvpooEngine.DOMAINS[it.domain]?.label || "Everyday & Creative")}</span></div>
      <p>${escapeHtml((it.compiled || "").slice(0, 220))}${(it.compiled || "").length > 220 ? "..." : ""}</p>
      <div class="row-group">
        <button type="button" class="btn-primary" data-lib-copy="${escapeHtml(it.id)}">Copy</button>
        <button type="button" data-lib-load="${escapeHtml(it.id)}">Load</button>
        <button type="button" class="btn-quiet" data-lib-del="${escapeHtml(it.id)}">Delete</button>
      </div>
    </div>
  `).join("");
}

function renderCustomChips() {
  if (!state.customChips.length) {
    $("customChipsList").innerHTML = `<div class="empty-state">No custom chips yet. Add your favorite recurring rules above.</div>`;
    return;
  }
  $("customChipsList").innerHTML = state.customChips.map(c => `
    <div class="list-row">
      <div class="list-row-head"><strong>${escapeHtml(c.label)}</strong><span class="list-row-meta">${escapeHtml(c.dim.charAt(0).toUpperCase() + c.dim.slice(1))}</span></div>
      <p>${escapeHtml(c.text)}</p>
      <button type="button" class="btn-quiet" data-chip-del="${escapeHtml(c.id)}">Delete</button>
    </div>
  `).join("");
}

function switchTab(name) {
  document.querySelectorAll(".nav-tab").forEach(b => {
    const active = b.dataset.tab === name;
    b.classList.toggle("active", active);
    b.setAttribute("aria-selected", active ? "true" : "false");
  });
  document.querySelectorAll(".tab-panel").forEach(p => p.classList.toggle("active", p.id === `tab-${name}`));
}

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 500);
}

function loadExampleAt(index) {
  const ex = OvpooEngine.EXAMPLES[index % OvpooEngine.EXAMPLES.length];
  state.raw = ex.text; state.manualDomain = null; state.manualEdit = null;
  state.selectedChipIds.clear(); state.userFills = {}; state.focusedLetter = null;
  $("rawInput").value = ex.text;
  renderAll();
  showToast(`Loaded: ${ex.label}`);
}

function applyCoachFill() {
  if (!state.focusedLetter) return;
  const val = $("coachInput").value.trim();
  if (val) { state.userFills[state.focusedLetter] = val; showToast("Added to your prompt"); }
  else delete state.userFills[state.focusedLetter];
  $("coachInput").value = "";
  state.focusedLetter = null;
  state.manualEdit = null;
  renderAll();
}

document.addEventListener("DOMContentLoaded", async () => {
  Hyperframe.start();
  await Store.openDB();
  state.library = await Store.getAll("library", "ovpoo_lib_v2");
  state.customChips = await Store.getAll("chips", "ovpoo_chips_v2");

  const draft = Store.lsGet("ovpoo_hf_draft_v1", null);
  if (draft && draft.raw) {
    state.raw = draft.raw; state.manualDomain = draft.manualDomain || null; state.altitude = draft.altitude || "ready";
    $("rawInput").value = state.raw;
  }

  $("btnJumpWorkbench").addEventListener("click", scrollToWorkbench);
  $("btnHeroStart").addEventListener("click", scrollToWorkbench);
  $("btnBeatStart").addEventListener("click", scrollToWorkbench);
  $("brandHome").addEventListener("click", e => {
    e.preventDefault();
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: rm ? "auto" : "smooth" });
  });

  document.querySelectorAll(".nav-tab").forEach(btn => btn.addEventListener("click", () => switchTab(btn.dataset.tab)));
  $("btnForgotOvpoo").addEventListener("click", () => $("ovpooModal").classList.add("open"));
  $("btnCloseModal").addEventListener("click", () => $("ovpooModal").classList.remove("open"));
  $("ovpooModal").addEventListener("click", e => { if (e.target === $("ovpooModal")) $("ovpooModal").classList.remove("open"); });

  $("rawInput").addEventListener("input", e => {
    const prevEmpty = !state.raw.trim();
    state.raw = e.target.value;
    if (prevEmpty && state.raw.trim()) state.manualDomain = null;
    state.manualEdit = null;
    renderAll();
  });

  $("btnExample").addEventListener("click", () => loadExampleAt(state.exampleIdx++));
  $("starterStrip").addEventListener("click", e => { const b = e.target.closest("[data-starter]"); if (b) loadExampleAt(Number(b.dataset.starter)); });
  $("btnClear").addEventListener("click", () => {
    state.raw = ""; state.manualDomain = null; state.manualEdit = null;
    state.selectedChipIds.clear(); state.userFills = {}; state.focusedLetter = null;
    $("rawInput").value = "";
    renderAll();
  });
  $("chkClean").addEventListener("change", e => { state.autoClean = e.target.checked; state.manualEdit = null; renderAll(); });

  $("topicSegment").addEventListener("click", e => {
    const btn = e.target.closest("[data-domain]");
    if (!btn) return;
    const d = btn.dataset.domain;
    if (d === "__auto__") { state.manualDomain = null; showToast("Auto-detect turned back on"); }
    else state.manualDomain = (state.manualDomain === d) ? null : d;
    state.manualEdit = null;
    renderAll();
  });
  $("btnReturnAuto").addEventListener("click", () => { state.manualDomain = null; state.manualEdit = null; renderAll(); showToast("Auto-detect turned back on"); });
  $("btnSwitchAlt").addEventListener("click", e => { state.manualDomain = e.target.dataset.alt; state.manualEdit = null; renderAll(); });

  $("ovpooBar").addEventListener("click", e => {
    const btn = e.target.closest("[data-letter]");
    if (!btn) return;
    const id = btn.dataset.letter;
    state.focusedLetter = (state.focusedLetter === id) ? null : id;
    renderAll();
    if (state.focusedLetter) $("coachInput").focus();
  });
  $("btnShowMissing").addEventListener("click", () => { state.focusedLetter = null; renderAll(); });
  $("btnApplyFill").addEventListener("click", applyCoachFill);
  $("coachInput").addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); applyCoachFill(); }
  });
  $("userFills").addEventListener("click", e => {
    const rm = e.target.closest("[data-remove-fill]");
    if (!rm) return;
    delete state.userFills[rm.dataset.removeFill];
    state.manualEdit = null;
    renderAll();
  });
  $("chipWrap").addEventListener("click", e => {
    const btn = e.target.closest("[data-chip]");
    if (!btn) return;
    const id = btn.dataset.chip;
    if (state.selectedChipIds.has(id)) state.selectedChipIds.delete(id);
    else state.selectedChipIds.add(id);
    state.manualEdit = null;
    renderAll();
  });
  $("strengthGrid").addEventListener("click", e => {
    const btn = e.target.closest("[data-alt]");
    if (!btn) return;
    state.altitude = btn.dataset.alt;
    state.manualEdit = null;
    renderAll();
  });

  $("compiledOutput").addEventListener("input", e => {
    state.manualEdit = e.target.value;
    $("editedFlag").classList.add("show");
    const w = e.target.value.trim() ? e.target.value.trim().split(/\s+/).length : 0;
    $("wordMeta").textContent = `${w} words`;
  });
  $("btnResetEdit").addEventListener("click", () => { state.manualEdit = null; renderAll(); });
  $("btnCopyMain").addEventListener("click", () => copyText($("compiledOutput").value.trim()));
  $("btnExportTxt").addEventListener("click", () => {
    const txt = $("compiledOutput").value.trim();
    if (!txt) return showToast("Nothing to download yet");
    downloadFile(`aveslution-ovpoo-prompt-${Date.now()}.txt`, txt, "text/plain;charset=utf-8");
  });
  $("btnSaveLib").addEventListener("click", async () => {
    const compiled = $("compiledOutput").value.trim();
    if (!compiled) return showToast("Type a prompt first");
    const item = { id: "p_" + Date.now(), title: (state.raw.trim() || compiled).slice(0, 60), raw: state.raw, compiled, domain: getActiveDomain(), savedAt: new Date().toISOString() };
    await Store.putItem("library", "ovpoo_lib_v2", item);
    state.library = await Store.getAll("library", "ovpoo_lib_v2");
    renderLibrary();
    showToast("Saved to library");
  });

  $("libSearch").addEventListener("input", renderLibrary);
  $("libList").addEventListener("click", async e => {
    const cp = e.target.closest("[data-lib-copy]");
    if (cp) { const it = state.library.find(x => x.id === cp.dataset.libCopy); if (it) copyText(it.compiled); return; }
    const ld = e.target.closest("[data-lib-load]");
    if (ld) {
      const it = state.library.find(x => x.id === ld.dataset.libLoad);
      if (it) { state.raw = it.raw || it.compiled; state.manualDomain = null; state.manualEdit = null; $("rawInput").value = state.raw; switchTab("forge"); renderAll(); showToast("Loaded into editor"); }
      return;
    }
    const dl = e.target.closest("[data-lib-del]");
    if (dl) { await Store.deleteItem("library", "ovpoo_lib_v2", dl.dataset.libDel); state.library = await Store.getAll("library", "ovpoo_lib_v2"); renderLibrary(); showToast("Removed from library"); }
  });

  $("btnExportBackup").addEventListener("click", () => downloadFile("aveslution-ovpoo-backup.json", JSON.stringify({ version: "hf-1.0", exportedAt: new Date().toISOString(), library: state.library, chips: state.customChips }, null, 2), "application/json"));
  $("btnImportBackup").addEventListener("click", () => $("fileImport").click());
  $("fileImport").addEventListener("change", e => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const data = JSON.parse(reader.result);
        for (const it of (data.library || [])) await Store.putItem("library", "ovpoo_lib_v2", it);
        for (const ch of (data.chips || [])) await Store.putItem("chips", "ovpoo_chips_v2", ch);
        state.library = await Store.getAll("library", "ovpoo_lib_v2");
        state.customChips = await Store.getAll("chips", "ovpoo_chips_v2");
        renderLibrary(); renderCustomChips(); renderAll();
        showToast("Backup restored");
      } catch (_) { showToast("Invalid backup file"); }
    };
    reader.readAsText(file);
  });

  $("btnAddChip").addEventListener("click", async () => {
    const label = $("chipLabel").value.trim(), domain = $("chipDomain").value, dim = $("chipLetter").value, text = $("chipText").value.trim();
    if (!label || !text) return showToast("Please fill both label and instruction");
    await Store.putItem("chips", "ovpoo_chips_v2", { id: "uc_" + Date.now(), label, domain, dim, text });
    state.customChips = await Store.getAll("chips", "ovpoo_chips_v2");
    $("chipLabel").value = ""; $("chipText").value = "";
    renderCustomChips(); renderAll();
    showToast("Custom chip saved");
  });
  $("customChipsList").addEventListener("click", async e => {
    const dl = e.target.closest("[data-chip-del]"); if (!dl) return;
    await Store.deleteItem("chips", "ovpoo_chips_v2", dl.dataset.chipDel);
    state.customChips = await Store.getAll("chips", "ovpoo_chips_v2");
    renderCustomChips(); renderAll();
    showToast("Chip removed");
  });



  // Smooth return to Hero Beat 0 when clicking brand mark
  const brandHome = $("brandHome");
  if (brandHome) {
    brandHome.addEventListener("click", e => {
      e.preventDefault();
      const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: rm ? "auto" : "smooth" });
    });
  }

  // Escape key closes Forgot OVPOO modal & restores focus
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && $("ovpooModal").classList.contains("open")) {
      $("ovpooModal").classList.remove("open");
      $("btnForgotOvpoo").focus();
    }
  });


  // 1-Tap Copy & Open in Gemini
  $("btnOpenGemini").addEventListener("click", () => {
    const txt = $("compiledOutput").value;
    if (!txt.trim()) return showToast("Write a prompt first");
    copyText(txt);
    showToast("Copied! Paste into Gemini");
    window.open("https://gemini.google.com/", "_blank", "noopener,noreferrer");
  });

  if (window.AvEsLuTion && window.AvEsLuTion.Modules) {
    window.AvEsLuTion.Modules.initAll({ state, engine: OvpooEngine, store: Store, hyperframe: Hyperframe, renderAll, showToast, copyText });
  }

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }

  renderAll();
  renderLibrary();
  renderCustomChips();
});
