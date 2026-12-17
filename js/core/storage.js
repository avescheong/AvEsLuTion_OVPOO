/* js/core/storage.js — Offline IndexedDB + localStorage Persistence Layer */
// --- OFFLINE STORAGE ---
const Store = (() => {
  const DB_NAME = "OvpooCompanionDB";
  const DB_VER = 1;
  let db = null;

  function lsGet(k, fb) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch (_) { return fb; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} }

  function openDB() {
    return new Promise(resolve => {
      if (!window.indexedDB) return resolve(null);
      try {
        const req = indexedDB.open(DB_NAME, DB_VER);
        req.onupgradeneeded = e => {
          const d = e.target.result;
          if (!d.objectStoreNames.contains("library")) d.createObjectStore("library", { keyPath: "id" });
          if (!d.objectStoreNames.contains("chips")) d.createObjectStore("chips", { keyPath: "id" });
        };
        req.onsuccess = e => { db = e.target.result; resolve(db); };
        req.onerror = () => resolve(null);
      } catch (_) { resolve(null); }
    });
  }

  async function getAll(storeName, lsKey) {
    if (db) {
      return new Promise(resolve => {
        try {
          const req = db.transaction(storeName, "readonly").objectStore(storeName).getAll();
          req.onsuccess = () => resolve(req.result || []);
          req.onerror = () => resolve(lsGet(lsKey, []));
        } catch (_) { resolve(lsGet(lsKey, [])); }
      });
    }
    return lsGet(lsKey, []);
  }

  async function putItem(storeName, lsKey, item) {
    const arr = lsGet(lsKey, []).filter(x => x.id !== item.id);
    arr.unshift(item);
    lsSet(lsKey, arr);
    if (db) {
      try { db.transaction(storeName, "readwrite").objectStore(storeName).put(item); } catch (_) {}
    }
  }

  async function deleteItem(storeName, lsKey, id) {
    const arr = lsGet(lsKey, []).filter(x => x.id !== id);
    lsSet(lsKey, arr);
    if (db) {
      try { db.transaction(storeName, "readwrite").objectStore(storeName).delete(id); } catch (_) {}
    }
  }

  return { openDB, getAll, putItem, deleteItem, lsGet, lsSet };
})();

window.AvEsLuTion = window.AvEsLuTion || {};
window.AvEsLuTion.Store = Store;
