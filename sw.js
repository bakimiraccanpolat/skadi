// Çevrimdışı çalışma: önce ağdan dener, ağ yoksa son kaydedilen kopyayı verir.
// Böylece veri hep güncel kalır, internet kesilse de site açılır.
const CACHE = "skadi-v80";
const SHELL = ["./", "index.html", "style.css", "uzay.css", "uzay.js", "SkadiAI/skadi-ai.css", "SkadiAI/skadi-chat.js", "SkadiAI/skadi-ai.svg", "SkadiAI/skadi-ai-mini.svg", "SkadiAI/skadi-ai-dusunuyor.svg", "SkadiAI/skadi-ai-mutlu.svg", "ufuk.webp", "is.webp", "yol.webp", "gundem.webp", "theme.js", "map.js", "content.js", "scenes.js", "endeks.js", "veri.js", "app.js", "detail.js", "portal.js", "design.js", "data/postings.js", "data/ozet.js", "data/gundem.js", "data/ai_analiz.js", "data/research.js", "data/academic.js", "extended.js", "research.js", "research.css", "icon.svg", "manifest.webmanifest", "tanitim.html", "tanitim.css"];

// Kurulumda yalnızca siteyi açmaya yetecek dosyalar indirilir. CSV, arşiv ve büyük veriler
// ziyaret edildikçe aşağıdaki fetch adımında önbelleğe alınır; ilk açılış böylece yavaşlamaz.
async function install() {
  const cache = await caches.open(CACHE);
  await Promise.allSettled(SHELL.map(file => cache.add(file)));
  await self.skipWaiting();
}
self.addEventListener("install", e => e.waitUntil(install()));
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('skadi-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const fallback = () => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === "navigate" && !u.pathname.includes("/data/") ? caches.match("index.html") : Response.error()));
  // Sunucu 5xx dönerse (ör. tünel bir an aksarsa) elde sağlam kopya varsa onu ver.
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }
    if (r.status >= 500) return fallback().then(c => (c && c.type !== "error") ? c : r);
    return r;
  }).catch(fallback));
});
