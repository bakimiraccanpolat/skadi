// Piyasa nabzı (ana sayfa) ve "Açık veri" sayfası. Kaynak: data/ozet.js (collector/arsiv.py yazar).
// Grafik kuralları Beceri Sihirbazı ile aynı: tek seri lacivert, değer metin renginde, her çubukta ipucu.
const OZ = window.SKADI_OZET || null;
const COUNTRY_TR = {
  TR: "Türkiye", US: "ABD", GB: "Birleşik Krallık", DE: "Almanya", NL: "Hollanda", IE: "İrlanda", FR: "Fransa", CA: "Kanada",
  IN: "Hindistan", ES: "İspanya", PL: "Polonya", SG: "Singapur", JP: "Japonya", KR: "Güney Kore", AU: "Avustralya", BR: "Brezilya",
  SE: "İsveç", CH: "İsviçre", IL: "İsrail", PT: "Portekiz", IT: "İtalya", BE: "Belçika", AT: "Avusturya", DK: "Danimarka",
  FI: "Finlandiya", NO: "Norveç", CZ: "Çekya", RO: "Romanya", UA: "Ukrayna", BG: "Bulgaristan", HU: "Macaristan", GR: "Yunanistan",
  AE: "BAE", TW: "Tayvan", HK: "Hong Kong", MX: "Meksika", AR: "Arjantin", CO: "Kolombiya", CL: "Şili", NZ: "Yeni Zelanda",
  ZA: "Güney Afrika", EE: "Estonya", LT: "Litvanya", LV: "Letonya", HR: "Hırvatistan", RS: "Sırbistan", CY: "Kıbrıs",
  LU: "Lüksemburg", CN: "Çin", MY: "Malezya", ID: "Endonezya", VN: "Vietnam", PH: "Filipinler", TH: "Tayland", "?": "Konumu belirsiz",
};
const LEVELS = [["staj", "Staj"], ["giriş", "Giriş seviyesi"], ["belirtilmemiş", "Seviye yazmıyor"], ["kıdemli", "Kıdemli ve yönetici"]];
const MODES = [["uzaktan", "Uzaktan"], ["hibrit", "Hibrit"], ["belirtilmemiş", "Yazmıyor"]];
const DEGREES = [["lisans", "Lisans"], ["yüksek lisans", "Yüksek lisans"], ["doktora", "Doktora"], ["belirtilmemiş", "Derece yazmıyor"]];
const fname = f => (FIELDS[f] && FIELDS[f].name) || f;
const nf = v => Number(v).toLocaleString("tr");
const day = d => d.split("-").reverse().join(".");
const longDay = d => { const [y, m, g] = d.split("-"); return `${+g} ${["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"][m - 1]} ${y}`; };
const usdK = v => v == null ? "–" : "$" + Math.round(v / 1000) + " bin";

function vbars(rows, total, unit = "ilan") {
  const max = Math.max(1, ...rows.map(r => r[1]));
  return `<ol class="ix-bars">${rows.map(([label, n]) => `<li><span class="ix-l">${label}</span><span class="ix-b" tabindex="0" data-tip="${esc(`${label}: ${nf(n)} ${unit}${total ? ` (%${pct(n, total)})` : ""}`)}"><u style="width:${Math.max(100 * n / max, .5)}%"></u></span><b>${total ? "%" + pct(n, total) : nf(n)}</b></li>`).join("")}</ol>`;
}
const vcard = (h, sub, body, cls = "") => `<article class="ix-card ${cls}"><div class="ix-head"><h2>${h}</h2>${sub ? `<p>${sub}</p>` : ""}</div>${body}</article>`;
const vstat = (label, val, small = "") => `<div><span>${label}</span><b>${val}</b>${small ? `<small>${small}</small>` : ""}</div>`;

/* ---------- en çok istenen beceriler: gruplar ve açılan açıklama ---------- */
// Özet dosyası en sık 20 beceriyi taşır. Bütün becerilerin sayısı aynı günün arşivinden (data/arsiv/<gün>.csv.gz) okunur;
// arşiv okunamazsa ilk 20 ile devam edilir.
const SK = { group: "Hepsi", open: "", counts: null, full: false, tried: false };
const SK_GROUPS = ["Hepsi", "Diller", "Veri", "Yapay zekâ", "Web ve mobil", "Altyapı", "Güvenlik"];
const skGroup = s => (window.PUSULA_DATA && PUSULA_DATA.skills[s]) || "";
function skRows() {
  if (!OZ) return "";
  const counts = SK.counts || OZ.skills, max = OZ.n;
  const list = counts.filter(([s]) => SK.group === "Hepsi" || skGroup(s) === SK.group).slice(0, SK.group === "Hepsi" ? 12 : 16);
  const missing = SK.group !== "Hepsi" && !SK.full;
  const rows = list.map(([s, n], i) => { const id = "sk-i-" + i, on = SK.open === s;
    return `<li class="${on ? "on" : ""}"><button type="button" class="sk-row" data-skr="${esc(s)}" aria-expanded="${on}" aria-controls="${id}"><span class="sk-n">${esc(s)}</span><i><u style="width:${Math.max(100 * n / max, .6)}%"></u></i><b>%${pct(n, max)}</b><span class="sk-chev" aria-hidden="true">+</span></button>
      <div class="sk-info" id="${id}"${on ? "" : " hidden"}><p>${SKILL_INFO[s] || "Bu beceri için açıklama henüz eklenmedi."}</p><p class="note">Bugünkü ${nf(max)} ilanın ${nf(n)} tanesinde geçiyor.${skGroup(s) ? ` Grup: ${skGroup(s)}.` : ""} <a href="#endeks">Alanlara göre dağılımı Beceri Sihirbazı'nda →</a></p></div></li>`; }).join("");
  return `<ol class="sk-list">${rows}</ol>${SK.group === "Diller" ? `<p class="note">C dili şu an ayrı bir beceri olarak sayılmıyor; C++ ve C# ayrı sayılıyor.</p>` : ""}${missing ? `<p class="note">${SK.tried ? "Bu gruptaki bütün beceriler yüklenemedi, şimdilik en sık 20 beceri içinden gösteriliyor." : "Bu gruptaki bütün beceriler yükleniyor…"}</p>` : ""}`;
}
const skPaint = () => { const el = document.getElementById("sk-body"); if (el) el.innerHTML = skRows(); };
// Arşivi bir kez okur: tırnaklı alanları da doğru ayıran küçük bir CSV okuyucusu.
async function skLoad() {
  if (SK.tried || !OZ || !("DecompressionStream" in window)) { SK.tried = true; return; }
  SK.tried = true;
  try {
    const r = await fetch(`data/arsiv/${OZ.updated}.csv.gz`); if (!r.ok) throw 0;
    const text = await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).text();
    const c = {}; let row = [], f = "", q = false, col = -1, header = true;
    const end = () => { row.push(f); f = ""; };
    const done = () => { end(); if (header) { col = row.indexOf("beceriler"); header = false; } else if (col >= 0 && row[col]) row[col].split("; ").forEach(k => { if (k) c[k] = (c[k] || 0) + 1; }); row = []; };
    for (let i = 0; i < text.length; i++) { const ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch; }
      else if (ch === '"') q = true; else if (ch === ",") end(); else if (ch === "\n") done(); else if (ch !== "\r") f += ch; }
    if (f || row.length) done();
    if (col < 0) throw 0;
    SK.counts = Object.entries(c).sort((a, b) => b[1] - a[1]); SK.full = true;
  } catch { /* arşiv yoksa ilk 20 ile devam */ }
  skPaint();
}
document.addEventListener("skadi:render", () => {
  const sec = document.getElementById("s-nabiz"); if (!sec || SK.tried) return;
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); skLoad(); } }, { rootMargin: "300px" }); io.observe(sec);
});
document.addEventListener("click", e => {
  const t = e.target.closest("[data-skg]");
  if (t) { SK.group = t.dataset.skg; SK.open = ""; t.parentNode.querySelectorAll("[data-skg]").forEach(b => b.setAttribute("aria-pressed", b === t)); skPaint(); if (SK.group !== "Hepsi") skLoad(); return; }
  const r = e.target.closest("[data-skr]");
  if (r) { SK.open = SK.open === r.dataset.skr ? "" : r.dataset.skr; skPaint(); document.querySelector(`[data-skr="${CSS.escape(r.dataset.skr)}"]`)?.focus({ preventScroll: true }); }
});

function nabiz() {
  if (!OZ) return "";
  const A = OZ.all, entry = (A.seviye["staj"] || 0) + (A.seviye["giriş"] || 0), remote = A.calisma["uzaktan"] || 0;
  // Toplam ülke sayısı yalnızca özet dosyası "countryCount" taşıyorsa gösterilir. "countries" en sık konumların listesidir,
  // uzunluğu toplamı vermez.
  const ulke = Number.isFinite(OZ.countryCount) ? `, ${nf(OZ.countryCount)} ülke` : "";
  return `<section class="sec" id="s-nabiz" aria-labelledby="h-nabiz"><div class="sechead"><p class="eyebrow">Piyasa nabzı · ${day(OZ.updated)}</p><h2 id="h-nabiz">Bugün ilanlarda ne var?</h2>
      <p class="lead">${nf(OZ.n)} teknik ilan, ${OZ.companies} şirket${ulke}. Her sabah şirketlerin kendi ilan sayfalarından yeniden toplanıyor.</p></div>
    <div class="ix-stats nb-stats">${vstat("Açık teknik ilan", nf(OZ.n), `${OZ.regions.tr || 0} tanesi Türkiye'de`)}${vstat("Staj ve giriş seviyesi", "%" + pct(entry, OZ.n), "başlığında yazanlar")}
      ${vstat("Uzaktan çalışma", "%" + pct(remote, OZ.n), "konumunda ya da metninde yazanlar")}${vstat("İstenen deneyim, medyan", A.deneyim.medyan == null ? "–" : `${String(A.deneyim.medyan).replace(".", ",")} yıl`, `yıl yazan ${nf(A.deneyim.n)} ilanda`)}</div>
    <div class="ix-grid">${vcard("En çok istenen beceriler", `Bugünkü ${nf(OZ.n)} ilanın yüzde kaçında geçiyor. Bir beceriye dokun, nerede ve ne için kullanıldığını gör.`,
      `<div class="sk-tabs" role="group" aria-label="Beceri grubu">${SK_GROUPS.map(g => `<button type="button" data-skg="${g}" aria-pressed="${g === SK.group}">${g}</button>`).join("")}</div>
       <div id="sk-body" aria-live="polite">${skRows()}</div>
       <p class="nb-more"><a href="#endeks">Beceri Sihirbazı →</a> <a href="#veri">Araştırmacılar için açık veri →</a></p>`, "wide")}</div></section>`;
}

/* Kaynak arşivi: açık veri setleri + araştırma kütüphanesi + sitede rakamı kullanılan her kaynak, tek tabloda. */
const KA_TUR = { veri: "Veri seti", istatistik: "Resmî istatistik", anket: "Anket", rapor: "Araştırma raporu", sozluk: "Sınıflandırma", site: "Sitede kullanılan" };
function kaynakRows() {
  const rows = [], seen = new Set(), add = r => { const k = (r.url || "").replace(/[#?].*$/, "").replace(/\/$/, ""); if (!k || seen.has(k)) return; seen.add(k); rows.push(r); };
  (window.SKADI_KAYNAK || []).forEach(add);
  ((window.SKADI_RESEARCH || {}).reports || []).forEach(r => add({ ad: r.title, kurum: r.org, tur: "rapor", bolge: r.region || "", ne: r.method ? `${r.method}${r.scope ? ". " + r.scope : ""}` : "", erisim: "Rapor", url: r.url, lib: true }));
  if (typeof SRC === "object") Object.values(SRC).forEach(([t, u]) => add({ ad: t, kurum: "", tur: "site", bolge: "", ne: "Sitede bir rakamın kaynağı olarak kullanılıyor.", erisim: "Web", url: u }));
  return rows;
}
function kaynakArsiv() {
  const rows = kaynakRows(), n = t => rows.filter(r => r.tur === t).length;
  return `<section class="ka" id="ka" aria-labelledby="ka-h"><h2 id="ka-h">Kaynak arşivi: ${rows.length - n("site")} veri kaynağı ve rapor, ayrıca sitede kullanılan ${n("site")} atıf</h2>
    <p class="lead-s">Bilgisayar mühendisliği ve yazılım iş piyasası üzerine bulduğumuz resmî istatistikler, açık veri setleri, geniş anketler ve araştırma raporları. Her satırda kaynağın ne ölçtüğü, hangi bölgeyi kapsadığı ve nasıl indirileceği var. Araştırmacılar, öğrenciler ve akademisyenler için.</p>
    <div class="ka-bar"><input class="ka-q" type="search" placeholder="Kaynak ara: TÜİK, yapay zekâ, Avrupa…" aria-label="Kaynak ara">
      <div class="chips" role="group" aria-label="Türe göre süz"><button type="button" data-ka="" aria-pressed="true">Hepsi (${rows.length})</button>${Object.entries(KA_TUR).filter(([k]) => n(k)).map(([k, t]) => `<button type="button" data-ka="${k}" aria-pressed="false">${t} (${n(k)})</button>`).join("")}</div></div>
    <div class="lb-wrap"><table class="lb vt ka-t"><thead><tr><th scope="col">Kaynak</th><th scope="col">Tür</th><th scope="col">Kapsam</th><th scope="col">Ne ölçüyor?</th><th scope="col">Erişim</th></tr></thead><tbody>
    ${rows.map(r => `<tr data-tur="${r.tur}" data-q="${esc((r.ad + " " + r.kurum + " " + r.bolge + " " + r.ne).toLocaleLowerCase("tr"))}"><th scope="row"><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.ad)}</a>${r.kurum ? `<small>${esc(r.kurum)}</small>` : ""}</th><td>${KA_TUR[r.tur] || ""}</td><td>${esc(r.bolge || "–")}</td><td>${esc(r.ne)}${r.lib ? ` <a href="#arastirma">Özeti</a>` : ""}</td><td>${esc(r.erisim || "")}</td></tr>`).join("")}</tbody></table></div>
    <p class="ka-none" hidden>Bu aramaya uyan kaynak yok.</p></section>`;
}
function korNokta() {
  return `<section class="kor" id="kor" aria-labelledby="kor-h"><h2 id="kor-h">Verimizin kör noktası ve onu nasıl kapatıyoruz</h2>
    <p>İkinci Dünya Savaşı'nda dönen uçakların kurşun izlerine bakılıp en çok delinen yerlerin güçlendirilmesi önerilmişti. İstatistikçi Abraham Wald tersini söyledi: Motorundan vurulan uçaklar zaten geri dönemiyordu. Görünmeyen veri, görünenden daha önemliydi.</p>
    <p>Açık ilanlar da yalnızca görünen kısım. Bazı işlere ilan açılmadan, tavsiye ya da staj üzerinden alım yapılır. Türkiye'deki teknik ilanların önemli bir kısmı da kazınmasına izin verilmeyen Kariyer.net ve LinkedIn gibi sitelerde; bu yüzden onları toplamıyoruz. Topladığımız Türkiye ilanı bu nedenle küçük bir örneklem. Skadi bu yüzden tek bir kaynağa yaslanmıyor:</p>
    <ol class="kor-l"><li><b>İlanlar ne istiyor?</b> Şirketlerin kendi ilan panolarından ve Workable'ın herkese açık aramasından topladığımız ilanlar: becerilerin göreli payı.</li>
      <li><b>Mezunlar gerçekte nerede?</b> TÜİK'in kayıtlı istihdam verisi: ilanı görünmeyen işler de burada sayılır.</li>
      <li><b>İşverenler ne bekliyor?</b> WEF ve ManpowerGroup işveren anketleri: gelecek beş yılın beklentisi.</li>
      <li><b>Çalışanlar ne yaşıyor?</b> Stack Overflow ve Handshake anketleri: araç kullanımı ve kaygı.</li></ol>
    <p>Bir sonuç bu kaynakların birden fazlasında aynı yönü gösteriyorsa ona güveniyoruz. Tek kaynağa dayanan rakamları sitede kaynağıyla birlikte, öyle olduğunu belirterek veriyoruz.</p></section>`;
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-ka]"); if (!b) return;
  document.querySelectorAll("[data-ka]").forEach(x => x.setAttribute("aria-pressed", x === b)); kaFilter();
});
document.addEventListener("input", e => { if (e.target.matches(".ka-q")) kaFilter(); });
function kaFilter() {
  const t = document.querySelector("[data-ka][aria-pressed=true]")?.dataset.ka || "", q = (document.querySelector(".ka-q")?.value || "").trim().toLocaleLowerCase("tr");
  let shown = 0;
  document.querySelectorAll(".ka-t tbody tr").forEach(r => { const on = (!t || r.dataset.tur === t) && (!q || r.dataset.q.includes(q)); r.hidden = !on; shown += on; });
  const none = document.querySelector(".ka-none"); if (none) none.hidden = shown > 0;
}
function veriView() {
  if (!OZ) return `<h1>Açık veri</h1><p class="lead">Özet dosyası henüz üretilmedi. <code>python collector/run.py</code> komutunu çalıştırın.</p>`;
  const A = OZ.all, F = Object.entries(OZ.fields).sort((a, b) => b[1].n - a[1].n);
  const lv = vbars(LEVELS.map(([k, t]) => [t, A.seviye[k] || 0]), OZ.n);
  const md = vbars(MODES.map(([k, t]) => [t, A.calisma[k] || 0]), OZ.n);
  const yrs = A.deneyim.n ? vbars(Object.entries(A.deneyim.dagilim).map(([y, n]) => [y === "10" ? "10 yıl ve üstü" : `en az ${y} yıl`, n]), A.deneyim.n) : `<p class="note">Deneyim yılı yazan ilan yok.</p>`;
  const dg = vbars(DEGREES.map(([k, t]) => [t, A.derece[k] || 0]), OZ.n);
  const withDeg = OZ.n - (A.derece["belirtilmemiş"] || 0);
  const ctry = vbars(OZ.countries.map(([c, n]) => [COUNTRY_TR[c] || c, n]), OZ.n);
  const wkN = (OZ.sourceMix && OZ.sourceMix.workable && OZ.sourceMix.workable.sirket) || 0;
  const top = Array.isArray(OZ.topCompanies) ? OZ.topCompanies : [];
  const sal = F.filter(([, p]) => p.ucret.n >= 5).map(([f, p]) => [fname(f), p.ucret]);
  const salCard = sal.length ? `<ol class="ix-bars">${sal.map(([t, u]) => { const max = Math.max(...sal.map(x => x[1].medyan)); return `<li><span class="ix-l">${t} <small>(${nf(u.n)} ilan)</small></span><span class="ix-b" tabindex="0" data-tip="${esc(`${t}: medyan ${usdK(u.medyan)}, ${u.n} ilan${u.p25 ? `, çeyrekler ${usdK(u.p25)}–${usdK(u.p75)}` : ""}`)}"><u style="width:${100 * u.medyan / max}%"></u></span><b>${usdK(u.medyan)}</b></li>`; }).join("")}</ol>
      <p class="note">Yıllık brüt aralığın ortası, yalnızca ABD konumlu ilanlar, dolar. Ücret yazmayı zorunlu kılan eyalet yasaları sayesinde ${nf(A.ucret.n)} ilanda ücret var. Bu şirketler piyasa ortalamasının üstünde öder; bütün ABD için genelleme değildir.</p>` : `<p class="note">Ücret yazan ilan sayısı alan başına 5'in altında.</p>`;
  const table = `<div class="lb-wrap"><table class="lb vt"><thead><tr><th scope="col">Alan</th><th scope="col" class="num">İlan</th><th scope="col" class="num">Staj + giriş</th><th scope="col" class="num">Uzaktan</th><th scope="col" class="num">Deneyim medyanı</th><th scope="col" class="num">Lisans anan</th><th scope="col" class="num">Dengi deneyim kabul</th><th scope="col" class="num">Ücret medyanı (n)</th></tr></thead><tbody>
    ${F.map(([f, p]) => `<tr><th scope="row">${fname(f)}</th><td class="num">${nf(p.n)}</td><td class="num">%${pct((p.seviye["staj"] || 0) + (p.seviye["giriş"] || 0), p.n)}</td><td class="num">%${pct(p.calisma["uzaktan"] || 0, p.n)}</td>
      <td class="num">${p.deneyim.medyan == null ? "–" : String(p.deneyim.medyan).replace(".", ",") + " yıl"}</td><td class="num">%${pct(p.derece["lisans"] || 0, p.n)}</td><td class="num">${p.n - (p.derece["belirtilmemiş"] || 0) ? "%" + pct(p.dengi, p.n - (p.derece["belirtilmemiş"] || 0)) : "–"}</td><td class="num">${p.ucret.n ? `${usdK(p.ucret.medyan)} (${p.ucret.n})` : "–"}</td></tr>`).join("")}</tbody></table></div>`;
  const aiCard = window.SKADI_AI && SKADI_AI.modelMeta ? (() => {
    const mm = SKADI_AI.modelMeta, miss = OZ.missingness || {};
    const rows = [
      ["Rastgele tahmin (11 alan)", Math.round((mm.randomAccuracy || 1 / 11) * 100)],
      ["Hep en kalabalık alanı söylemek", Math.round((mm.baselineAccuracy || 0) * 100)],
      ...(Array.isArray(mm.comparison) ? mm.comparison.map(c => [c.model.replace(/ \(.*\)$/, "") + " tek başına", Math.round(c.accuracy * 100)]) : []),
      ["Skadi modeli: doğru alan ilk sırada", Math.round((mm.accuracy || 0) * 100)],
      ["Skadi modeli: doğru alan ilk iki tahminde", Math.round((mm.top2Accuracy || 0) * 100)],
      ["Macro-F1 (" + Object.keys(FIELDS).length + " alan)", Math.round((mm.macroF1 || 0) * 100)],
      ["Konum doluluğu", Math.round((1 - (miss.ulke || 0)) * 100)],
      ["Deneyim yılı doluluğu", Math.round((1 - (miss.deneyim_yil || 0)) * 100)],
    ];
    return vcard("Çevrimdışı ML modeli ve veri doluluğu",
      `${mm.model || "Alan tahmin modeli"} (${nf(mm.n)} ilan, ${mm.companies} şirket · Brier ${String(mm.brier ?? "–").replace(".", ",")}, yalnız alan payıyla ${String(mm.brierBaseline ?? "–").replace(".", ",")}; düşük daha iyi)`,
      vbars(rows, 100, "puan") + `<p class="note">Model sıfır dış bağımlılıkla, şirket bazlı GroupKFold çapraz doğrulamayla eğitilir ve tarayıcıda çevrimdışı çalışır. Etiketler ilan başlığından kurallarla çıkarıldığı için doğruluk, bu kural etiketleriyle uyumu ölçer; gerçek mesleği değil. Hataların çoğu genel yazılım ile backend, DevOps ve yapay zekâ gibi zaten iç içe geçen alanlar arasında; bu yüzden site tek alan değil ilk üç alanı gösterir.</p>`);
  })() : "";
  const wilsonCard = Array.isArray(OZ.wilson95) && OZ.wilson95.length ? vcard(
    "Wilson %95 güven aralıkları (ilk 12 beceri)",
    `Tüm ${nf(OZ.n)} teknik ilanda nokta tahmini ve istatistiksel güven bandı`,
    `<div class="lb-wrap"><table class="lb vt"><thead><tr><th scope="col">Beceri</th><th scope="col" class="num">İlan</th><th scope="col" class="num">Pay</th><th scope="col" class="num">%95 GA</th></tr></thead><tbody>`
    + OZ.wilson95.slice(0, 12).map(([s, n, r, lo, hi]) =>
      `<tr><th scope="row">${esc(s)}</th><td class="num">${nf(n)}</td><td class="num">%${String(r).replace(".", ",")}</td><td class="num">[%${String(lo).replace(".", ",")} – %${String(hi).replace(".", ",")}]</td></tr>`).join("")
    + `</tbody></table></div>`
  ) : "";
  const srcCard = OZ.sourceMix ? vcard(
    "ATS kaynak dağılımı",
    "Örnekleme çerçevesi: şirket panosu kaynağına göre",
    `<div class="lb-wrap"><table class="lb vt"><thead><tr><th scope="col">Kaynak</th><th scope="col" class="num">Şirket</th><th scope="col" class="num">Teknik ilan</th><th scope="col" class="num">Pay</th></tr></thead><tbody>`
    + Object.entries(OZ.sourceMix).sort((a, b) => b[1].ilan - a[1].ilan).map(([k, v]) =>
      `<tr><th scope="row">${esc(k)}</th><td class="num">${nf(v.sirket)}</td><td class="num">${nf(v.ilan)}</td><td class="num">%${pct(v.ilan, OZ.n)}</td></tr>`).join("")
    + `</tbody></table></div>`
  ) : "";
  const sigCard = window.SKADI_AI && SKADI_AI.fieldSignatures ? vcard(
    "Alanlara göre imza becerileri (Log-Odds)",
    "Her uzmanlık alanını diğer alanlardan istatistiksel olarak en çok ayıran ilk 4 beceri",
    `<div class="lb-wrap"><table class="lb vt"><thead><tr><th scope="col">Alan</th><th scope="col">Ayırt edici beceriler (alanda geçme payı)</th></tr></thead><tbody>`
    + F.map(([f]) => {
      const sigs = (SKADI_AI.fieldSignatures[f] || []).slice(0, 4).map(x => `${esc(x.s)} (%${String(x.share).replace(".", ",")})`).join(", ");
      return `<tr><th scope="row">${fname(f)}</th><td>${sigs || "–"}</td></tr>`;
    }).join("")
    + `</tbody></table></div>`, "wide"
  ) : "";
  const files = [
    ["data/seri.csv", "Gün × bölge × alan × beceri sayıları. Zaman serisi analizi için.", "tarih, bolge, alan, beceri, ilan, toplam"],
    ["data/istatistik.csv", "Bölge × alan × beceri payları ve binom Wilson %95 güven aralıkları.", "tarih, bolge, alan, beceri, ilan, toplam, oran, ci95_alt, ci95_ust"],
    ["data/kayit.csv", "Görülen her ilanın ilk ve son görüldüğü gün. İlan ömrü ve kapanma analizi için.", "id, sirket, kaynak, baslik, bolge, alan, ilk_gorulme, son_gorulme"],
    [`data/arsiv/${OZ.updated}.csv.gz`, "O gün açık olan bütün teknik ilanlar ve çıkarılan olgular. Her gün için ayrı dosya.", "id, tarih, kaynak, sirket, baslik, konum, ulke, bolge, alan, seviye, calisma, deneyim_yil, derece, dengi_kabul, ucret_min, ucret_max, para, ilan_tarihi, beceriler, url"],
    ["data/postings.csv", "Sitenin eşleştirmede kullandığı örneklem (en az 3 beceri, şirket başına en çok 60).", "source, company, title, location, date, url, region, field, junior, senior, skills"],
    ["data/ai_analiz.json", "NPMI beceri birliktelik ağı, alan imza becerileri, öğrenme yolları ve alan tahmin modeli (Naive Bayes + lojistik regresyon).", "JSON (skillGraph, fieldSignatures, learningPaths, fieldModel, modelMeta)"],
    ["data/datapackage.json", "Frictionless Data Package standardında makinece okunabilir veri şeması.", "JSON Schema (tabular-data-package)"],
    ["data/extended/kanit.csv", "Genişletilmiş pilot 111 becerinin bölge, grup, alan ve şirket ağırlığına göre ham hesaplamaları.", "CSV"],
    ["data/extended/kaynak_durumu.csv", "Genişletilmiş pilot pano erişimi ve gözlem sayıları.", "CSV"],
    ["data/research.json", "Dış araştırmalar, yöntem, payda, ölçüm, sınır ve uzman görüşleri.", "JSON"],
    ["data/academic.json", "CS2023 bilgi alanlarıyla eşleştirilmiş beceriler ve özgün uygulama görevleri.", "JSON"],
    ["data/bls-skills.json", "BLS 2025–2035 istihdam projeksiyonu ve en yüksek üç beceri grubu.", "JSON"],
    ["data/onet-yetkinlik.csv", "O*NET 31.1 ABD meslek önem/düzey puanları ve örneklem bilgileri.", "CSV"],
    ["data/onet-yazilim.csv", "O*NET 31.1 yazılım örnekleri ve talep işaretleri.", "CSV"],
    ["data/RESEARCH.md", "Dış araştırma ve akademik referans yöntemi, lisans ve veri erişim sınırları.", "Markdown"],
    ["data/research-manifest.json", "Dış kanıt dosyalarının SHA-256 özetleri.", "JSON"],
    ["data/manifest.json", "Tüm veri dosyalarının SHA-256 doğrulama özetleri ve üretim üstverisi.", "JSON (sha256, bytes, generatedAtUtc, run)"],
    ["data/DATASHEET.md", "Akademik veri kartı (Gebru et al., 2021): kapsam, seçim yanlılığı ve sınırlar.", "Markdown"],
  ];
  return `<p class="said">Araştırmacılar için</p><h1 class="reveal">Açık veri</h1>
    <p class="lead">Skadi her sabah ${OZ.companies - wkN} şirketin herkese açık ilan sayfasındaki bütün teknik ilanları${wkN ? ` (Türkiye için ayrıca Workable aramasında çıkan ${wkN} işverenin ilanlarını)` : ""} toplar, becerilere ve olgulara ayırır, günü arşive ekler. İlan metni saklanmaz; yalnızca ilanda açıkça yazanlardan çıkarılan olgular ve ilanın bağlantısı saklanır.</p>
    <div class="ix-stats">${vstat("Arşivdeki gün", OZ.days.length, `${longDay(OZ.days[0])} tarihinden beri`)}${vstat("Bugün açık ilan", nf(OZ.n), `${OZ.companies} işveren`)}${vstat("Kayıttaki farklı ilan", nf(OZ.ever), "her gün büyür")}${OZ.days.length > 1 ? vstat("Dün kapanan / bugün yeni", `${nf(OZ.closed)} / ${nf(OZ.new)}`, "kayıttan") : ""}</div>
    <div class="ix-grid">${vcard("İlanların seviyesi", "Başlıkta yazana göre", lv)}${vcard("Çalışma biçimi", "Konumda ya da metinde açıkça yazana göre", md)}
      ${vcard("İstenen deneyim", `Yıl yazan ${nf(A.deneyim.n)} ilanda anılan en düşük yıl`, yrs)}${vcard("Anılan en düşük derece", `${nf(withDeg)} ilan derece anıyor; bunların %${pct(A.dengi, withDeg)} kadarı “veya dengi deneyim” de kabul ediyor`, dg)}
      ${vcard("Ücret, alanlara göre", "ABD, ücret aralığı yazan ilanlar", salCard)}${vcard("Ülkeler", "İlanın konumuna göre", ctry)}${aiCard}${srcCard}${wilsonCard}
      ${vcard("Alanlara göre özet", "Bütün sütunlar bugünkü ilanlardan", table, "wide")}${sigCard}</div>
    ${kaynakArsiv()}${korNokta()}
    <p class="rs-callout"><a href="#arastirma">Dış araştırma kütüphanesi</a> · <a href="#kanit">Genişletilmiş pilot</a> · <a href="#akademik">Akademik beceriler ve O*NET</a>. Dış araştırma kapsamları günlük ilan örneklemine dahil edilmez.</p><h2>Dosyalar</h2><p>CSV, sıkıştırılmış arşiv, JSON ve Markdown dosyaları doğrudan indirilebilir veya depodan geçmişiyle alınabilir.</p>
    <div class="lb-wrap"><table class="lb vt files"><thead><tr><th scope="col">Dosya</th><th scope="col">İçerik</th><th scope="col">Sütunlar</th></tr></thead><tbody>
      ${files.map(([f, d, c]) => `<tr><th scope="row"><a href="${f}" download>${f}</a></th><td>${d}</td><td><code>${c}</code></td></tr>`).join("")}</tbody></table></div>
    <h2>Yöntem ve sınırlar</h2>
    <ul class="limits"><li><b>Kaynak:</b> Lever, Greenhouse, Ashby, Recruitee ve SmartRecruiters'taki şirket panoları ile Workable'ın herkese açık iş araması (Türkiye konumlu ilanlar). Workable için arama sayfasının kullandığı herkese açık JSON uç noktası kullanılır (robots.txt arama sayfalarını kısıtlıyor; düşük hızda, günde bir kez istek atılır). Workable'ın yapay zekâ eğitimine izin vermemesi nedeniyle bu ilanlar ML modelini eğitmekte kullanılmaz. Kariyer.net, LinkedIn gibi kazımaya izin vermeyen sitelere istek yok.</li>
      <li><b>Çıkarım kural tabanlıdır.</b> Seviye başlıktan, çalışma biçimi konumdan, deneyim yılı “3+ years of experience” gibi kalıplardan, ücret “$120,000 – $160,000” gibi aralıklardan okunur. Yazmıyorsa “belirtilmemiş” kalır, tahmin edilmez.</li>
      ${top.length ? `<li><b>Tek şirket etkisi:</b> Arşivi en çok etkileyen işverenler: ${top.slice(0, 3).map(([c, n]) => `${esc(c)} %${pct(n, OZ.n)}`).join(", ")}. Seviye, ücret ve ülke dağılımları bu ağırlığı taşır. Eşleştirme ve öneriler şirket başına en çok 60 ilanla hesaplandığı için tek şirket öneriyi belirleyemez.</li>` : ""}
      <li><b>Alan sınıflandırması başlıktan yapılır.</b> Başlığında yalnızca “Engineer” yazan ilanlar “Full-Stack ve yazılım” alanına düşer; donanım başlıkları (PCB, RF, uçuş, üretim gibi) elenir ama bazıları kaçabilir.</li>
      <li><b>Kapsam:</b> Teknoloji şirketleri ağırlıkta, ABD şirketleri fazla. Türkiye ilanı ${OZ.regions.tr || 0}. Sonuçlar bütün iş piyasasını değil bu şirketleri temsil eder.</li>
      <li><b>İlan ömrü:</b> Kayıt ${day(OZ.days[0])} günü başladı. O gün açık olan ilanların gerçek açılış günü bilinmiyor; ilk görülme günü arşivin başlangıcıdır.</li>
      <li><b>Kişisel veri yok.</b> Başvuran ya da işe alan kişilere ait hiçbir bilgi toplanmaz.</li></ul>`;
}
