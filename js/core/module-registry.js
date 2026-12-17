/* js/core/module-registry.js — Extensible Module Registry for Future Add-Ons */
(function (global) {
  "use strict";
  const NS = (global.AvEsLuTion = global.AvEsLuTion || {});
  const registry = [];

  NS.Modules = {
    register(mod) {
      if (!mod || !mod.id) throw new Error("Module requires an id");
      if (registry.some(m => m.id === mod.id)) return;
      registry.push(mod);
    },
    list() {
      return registry.map(m => ({ id: m.id, name: m.name || m.id, version: m.version || "1.0.0" }));
    },
    initAll(ctx) {
      for (const mod of registry) {
        if (typeof mod.init === "function") {
          try { mod.init(ctx); } catch (err) { console.error(`[Module:${mod.id}] init error:`, err); }
        }
      }
    },
    emit(hookName, payload) {
      for (const mod of registry) {
        if (typeof mod[hookName] === "function") {
          try { mod[hookName](payload); } catch (err) { console.error(`[Module:${mod.id}] ${hookName} error:`, err); }
        }
      }
    }
  };
})(window);
