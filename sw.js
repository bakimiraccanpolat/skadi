// Çevrimdışı çalışma: önce ağdan dener, ağ yoksa son kaydedilen kopyayı verir.
// Böylece veri hep güncel kalır, internet kesilse de site açılır.
const CACHE = "skadi-v43";
const SHELL = ["./", "index.html", "style.css", "uzay.css", "uzay.js", "SkadiAI/skadi-ai.css", "SkadiAI/skadi-chat.js", "SkadiAI/skadi-ai.svg", "SkadiAI/skadi-ai-mini.svg", "SkadiAI/skadi-ai-dusunuyor.svg", "SkadiAI/skadi-ai-mutlu.svg", "ufuk.webp", "is.webp", "yol.webp", "gundem.webp", "theme.js", "map.js", "content.js", "scenes.js", "endeks.js", "veri.js", "app.js", "detail.js", "portal.js", "design.js", "data/postings.js", "data/ozet.js", "data/gundem.js", "data/ai_analiz.js", "data/research.js", "data/academic.js", "data/onet.js", "data/extended.js", "extended.js", "research.js", "research.css", "icon.svg", "manifest.webmanifest"];

// Açık veri indirmelerini de ilk bağlantıda hazırla. Eksik bir arşiv kurulumun önüne geçmesin.
async function install() {
  const cache = await caches.open(CACHE);
  await cache.addAll(SHELL);
  const summary = await cache.match("data/ozet.js");
  const date = (await summary.text()).match(/"updated"\s*:\s*"(\d{4}-\d{2}-\d{2})"/)?.[1];
  const files = ["data/seri.csv", "data/kayit.csv", "data/postings.csv", "data/istatistik.csv", "data/ai_analiz.json", "data/datapackage.json", "data/manifest.json", "data/DATASHEET.md", "data/research.json", "data/academic.json", "data/research-manifest.json", "data/onet-yetkinlik.csv", "data/onet-yazilim.csv", "data/bls-skills.json", "data/RESEARCH.md", "data/extended/kanit.csv", "data/extended/kaynak_durumu.csv", "data/extended/postings.csv", "data/extended/2026-12-19.csv.gz", "data/extended/source-manifest.json", "data/extended/source-kanit.js", "data/extended/DATASHEET.md"];
  if (date) files.push(`data/arsiv/${date}.csv.gz`);
  await Promise.allSettled(files.map(file => cache.add(file)));
  await self.skipWaiting();
}
self.addEventListener("install", e => e.waitUntil(install()));
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('skadi-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === "navigate" && !u.pathname.includes("/data/") ? caches.match("index.html") : Response.error()))));
});
