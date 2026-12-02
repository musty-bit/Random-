// Offline support: serve the app's own files from cache, refresh them in the background.
// Market data (Binance, Twelve Data) is never cached here – it always comes from the network.
const CACHE = "signalpilot-v6";
const CORE = ["./", "index.html", "styles.css", "manifest.webmanifest",
  "js/indicators.js", "js/data.js", "js/engine.js", "js/platforms.js", "js/chart.js", "js/desk.js", "js/app.js",
  "legal.html", "assets/icons/icon-192.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  // Never cache live data (our /api) or anything from other sites.
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.includes("/api/")) return;
  e.respondWith(caches.open(CACHE).then(async (cache) => {
    const cached = await cache.match(e.request);
    const fresh = fetch(e.request).then((res) => { if (res.ok) cache.put(e.request, res.clone()); return res; }).catch(() => cached);
    return cached || fresh;
  }));
});
