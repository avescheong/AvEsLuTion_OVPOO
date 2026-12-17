const CACHE = "aveslution-ovpoo-modular-v1.2.1";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/01-tokens.css",
  "./css/02-hyperframe.css",
  "./css/03-workbench.css",
  "./css/04-theme-light.css",
  "./css/05-responsive.css",
  "./js/core/module-registry.js",
  "./js/core/ovpoo-engine.js",
  "./js/core/storage.js",
  "./js/modules/hyperframe-stage.js",
  "./js/modules/theme-controller.js",
  "./js/modules/diff-visualizer.js",
  "./js/modules/example-plugin.js",
  "./js/app.js",
  "./assets/logo.svg",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/kf1.webp",
  "./assets/kf2.webp",
  "./assets/kf3.webp",
  "./assets/kf4.webp",
  "./assets/kf1_p.webp",
  "./assets/kf2_p.webp",
  "./assets/kf3_p.webp",
  "./assets/kf4_p.webp"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).catch(() => caches.match("./index.html"))));
});
