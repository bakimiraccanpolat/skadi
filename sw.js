// Çevrimdışı çalışma: önce ağdan dener, ağ yoksa son kaydedilen kopyayı verir.
// Böylece veri hep güncel kalır, internet kesilse de site açılır.
const CACHE = "skadi-v8";
const SHELL = ["./", "index.html", "style.css", "theme.js", "map.js", "content.js", "scenes.js", "endeks.js", "veri.js", "app.js", "detail.js", "portal.js", "design.js", "data/postings.js", "data/ozet.js", "data/gundem.js", "icon.svg", "manifest.webmanifest"];

self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("index.html"))));
});
