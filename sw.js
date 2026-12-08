// Keeps the game's files on the phone so it starts instantly next time (and works offline).
// The big tracker files rarely change: serve them from the cache. The game's own code may be
// updated: try the network first, fall back to the cache when offline.
const CACHE = "bunny-hop-v1";
const BIG = [
  "lib/vision_bundle.mjs",
  "lib/wasm/vision_wasm_internal.js",
  "lib/wasm/vision_wasm_internal.wasm",
  "lib/pose_landmarker_lite.task",
  "lib/genai.min.mjs",
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BIG)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;   // Gemini etc. go straight to the network
  if (url.pathname.includes("/lib/")) {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
      const copy = r.clone(); if (r.ok) caches.open(CACHE).then(c => c.put(e.request, copy)); return r;
    })));
  } else {
    e.respondWith(fetch(e.request).then(r => {
      const copy = r.clone(); if (r.ok) caches.open(CACHE).then(c => c.put(e.request, copy)); return r;
    }).catch(() => caches.match(e.request)));
  }
});
