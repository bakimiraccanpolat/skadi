// Piyasa nabzı (ana sayfa) ve "Açık veri" sayfası. Kaynak: data/ozet.js (collector/arsiv.py yazar).
// Grafik kuralları Beceri Endeksi ile aynı: tek seri lacivert, değer metin renginde, her çubukta ipucu.
const OZ = window.SKADI_OZET || null;
const COUNTRY_TR = { TR: "Türkiye", US: "ABD", GB: "Birleşik Krallık", DE: "Almanya", NL: "Hollanda", IE: "İrlanda", FR: "Fransa", CA: "Kanada",
  IN: "Hindistan", ES: "İspanya", PL: "Polonya", SG: "Singapur", JP: "Japonya", AU: "Avustralya", BR: "Brezilya", "?": "Konumu belirsiz" };
const LEVELS = [["staj", "Staj"], ["giriş", "Giriş seviyesi"], ["belirtilmemiş", "Seviye yazmıyor"], ["kıdemli", "Kıdemli ve yönetici"]];
const MODES = [["uzaktan", "Uzaktan"], ["hibrit", "Hibrit"], ["belirtilmemiş", "Yazmıyor (çoğunlukla ofiste)"]];
const DEGREES = [["lisans", "Lisans"], ["yüksek lisans", "Yüksek lisans"], ["doktora", "Doktora"], ["belirtilmemiş", "Derece yazmıyor"]];
const fname = f => (FIELDS[f] && FIELDS[f].name) || f;
const nf = v => Number(v).toLocaleString("tr");
const day = d => d.split("-").reverse().join(".");
const usdK = v => v == null ? "–" : "$" + Math.round(v / 1000) + " bin";

function vbars(rows, total, unit = "ilan") {
  const max = Math.max(1, ...rows.map(r => r[1]));
  return `<ol class="ix-bars">${rows.map(([label, n]) => `<li><span class="ix-l">${label}</span><span class="ix-b" tabindex="0" data-tip="${esc(`${label}: ${nf(n)} ${unit}${total ? ` (%${pct(n, total)})` : ""}`)}"><u style="width:${Math.max(100 * n / max, .5)}%"></u></span><b>${total ? "%" + pct(n, total) : nf(n)}</b></li>`).join("")}</ol>`;
}
const vcard = (h, sub, body, cls = "") => `<article class="ix-card ${cls}"><div class="ix-head"><h2>${h}</h2>${sub ? `<p>${sub}</p>` : ""}</div>${body}</article>`;
const vstat = (label, val, small = "") => `<div><span>${label}</span><b>${val}</b>${small ? `<small>${small}</small>` : ""}</div>`;

function nabiz() {
  if (!OZ) return "";
  const A = OZ.all, entry = (A.seviye["staj"] || 0) + (A.seviye["giriş"] || 0), remote = A.calisma["uzaktan"] || 0;
  const skills = vbars(OZ.skills.slice(0, 8).map(([s, n]) => [esc(s), n]), OZ.n);
  const days = OZ.daily.length;
  const trend = days > 1
    ? vbars(OZ.daily.slice(-10).map(x => [day(x.d), x.n]), 0)
    : `<p class="note">Arşiv ${day(OZ.days[0])} günü başladı. Her sabah o günün bütün ilanları ekleniyor; günlük değişim ikinci günden itibaren burada görünür.</p>`;
  const movers = OZ.movers.length ? `<h3 class="nb-h">Payı en çok değişen beceriler</h3><ul class="movers">${OZ.movers.slice(0, 5).map(([s, d]) => `<li><span>${esc(s)}</span><b>${d > 0 ? "▲ +" : "▼ "}${String(d).replace(".", ",")} puan</b></li>`).join("")}</ul>` : "";
  return `<section class="sec" id="s-nabiz" aria-labelledby="h-nabiz"><div class="sechead"><p class="eyebrow">Piyasa nabzı · ${day(OZ.updated)}</p><h2 id="h-nabiz">Bugün ilanlarda ne var?</h2>
      <p class="lead">${nf(OZ.n)} teknik ilan, ${OZ.companies} şirket, ${OZ.countries.filter(c => c[0] !== "?").length} ülke. Her sabah şirketlerin kendi ilan sayfalarından yeniden toplanıyor.</p></div>
    <div class="ix-stats nb-stats">${vstat("Açık teknik ilan", nf(OZ.n), `${OZ.regions.tr || 0} tanesi Türkiye'de`)}${vstat("Staj ve giriş seviyesi", "%" + pct(entry, OZ.n), "başlığında yazanlar")}
      ${vstat("Uzaktan çalışma", "%" + pct(remote, OZ.n), "konumunda ya da metninde yazanlar")}${vstat("İstenen deneyim, medyan", A.deneyim.medyan == null ? "–" : `${String(A.deneyim.medyan).replace(".", ",")} yıl`, `yıl yazan ${nf(A.deneyim.n)} ilanda`)}</div>
    <div class="ix-grid">${vcard("En çok istenen 8 beceri", `Bugünkü ${nf(OZ.n)} ilanın yüzde kaçında geçiyor`, skills)}
      ${vcard("Arşiv", `${days} gün · şimdiye kadar ${nf(OZ.ever)} farklı ilan izlendi`, trend + movers + `<p class="nb-more"><a href="#veri">Araştırmacılar için açık veri →</a> <a href="#endeks">Beceri Endeksi →</a></p>`)}</div></section>`;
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
  const sal = F.filter(([, p]) => p.ucret.n >= 5).map(([f, p]) => [fname(f), p.ucret]);
  const salCard = sal.length ? `<ol class="ix-bars">${sal.map(([t, u]) => { const max = Math.max(...sal.map(x => x[1].medyan)); return `<li><span class="ix-l">${t}</span><span class="ix-b" tabindex="0" data-tip="${esc(`${t}: medyan ${usdK(u.medyan)}, ${u.n} ilan${u.p25 ? `, çeyrekler ${usdK(u.p25)}–${usdK(u.p75)}` : ""}`)}"><u style="width:${100 * u.medyan / max}%"></u></span><b>${usdK(u.medyan)}</b></li>`; }).join("")}</ol>
      <p class="note">Yıllık brüt aralığın ortası, yalnızca ABD konumlu ilanlar, dolar. Ücret yazmayı zorunlu kılan eyalet yasaları sayesinde ${nf(A.ucret.n)} ilanda ücret var. Bu şirketler piyasa ortalamasının üstünde öder; bütün ABD için genelleme değildir.</p>` : `<p class="note">Ücret yazan ilan sayısı alan başına 5'in altında.</p>`;
  const table = `<div class="lb-wrap"><table class="lb vt"><thead><tr><th scope="col">Alan</th><th scope="col" class="num">İlan</th><th scope="col" class="num">Staj + giriş</th><th scope="col" class="num">Uzaktan</th><th scope="col" class="num">Deneyim medyanı</th><th scope="col" class="num">Lisans anan</th><th scope="col" class="num">Dengi deneyim kabul</th><th scope="col" class="num">Ücret medyanı (n)</th></tr></thead><tbody>
    ${F.map(([f, p]) => `<tr><th scope="row">${fname(f)}</th><td class="num">${nf(p.n)}</td><td class="num">%${pct((p.seviye["staj"] || 0) + (p.seviye["giriş"] || 0), p.n)}</td><td class="num">%${pct(p.calisma["uzaktan"] || 0, p.n)}</td>
      <td class="num">${p.deneyim.medyan == null ? "–" : String(p.deneyim.medyan).replace(".", ",") + " yıl"}</td><td class="num">%${pct(p.derece["lisans"] || 0, p.n)}</td><td class="num">${p.n - (p.derece["belirtilmemiş"] || 0) ? "%" + pct(p.dengi, p.n - (p.derece["belirtilmemiş"] || 0)) : "–"}</td><td class="num">${p.ucret.n ? `${usdK(p.ucret.medyan)} (${p.ucret.n})` : "–"}</td></tr>`).join("")}</tbody></table></div>`;
  const files = [
    ["data/seri.csv", "Gün × bölge × alan × beceri sayıları. Zaman serisi analizi için.", "tarih, bolge, alan, beceri, ilan, toplam"],
    ["data/kayit.csv", "Görülen her ilanın ilk ve son görüldüğü gün. İlan ömrü ve kapanma analizi için.", "id, sirket, kaynak, baslik, bolge, alan, ilk_gorulme, son_gorulme"],
    [`data/arsiv/${OZ.updated}.csv.gz`, "O gün açık olan bütün teknik ilanlar ve çıkarılan olgular. Her gün için ayrı dosya.", "id, tarih, kaynak, sirket, baslik, konum, ulke, bolge, alan, seviye, calisma, deneyim_yil, derece, dengi_kabul, ucret_min, ucret_max, para, ilan_tarihi, beceriler, url"],
    ["data/postings.csv", "Sitenin eşleştirmede kullandığı örneklem (en az 3 beceri, şirket başına en çok 60).", "source, company, title, location, date, url, region, field, junior, senior, skills"],
  ];
  return `<p class="said">Araştırmacılar için</p><h1>Açık veri</h1>
    <p class="lead">Skadi her sabah ${OZ.companies} şirketin herkese açık ilan sayfasındaki bütün teknik ilanları toplar, becerilere ve olgulara ayırır, günü arşive ekler. İlan metni saklanmaz; yalnızca ilanda açıkça yazanlardan çıkarılan olgular ve ilanın bağlantısı saklanır.</p>
    <div class="ix-stats">${vstat("Arşivdeki gün", OZ.days.length, `${day(OZ.days[0])}'den beri`)}${vstat("Bugün açık ilan", nf(OZ.n), `${OZ.companies} şirket`)}${vstat("Kayıttaki farklı ilan", nf(OZ.ever), "her gün büyür")}${vstat("Dün kapanan / bugün yeni", OZ.days.length > 1 ? `${nf(OZ.closed)} / ${nf(OZ.new)}` : "–", OZ.days.length > 1 ? "kayıttan" : "ikinci günden itibaren")}</div>
    <div class="ix-grid">${vcard("İlanların seviyesi", "Başlıkta yazana göre", lv)}${vcard("Çalışma biçimi", "Konumda ya da metinde açıkça yazana göre", md)}
      ${vcard("İstenen deneyim", `Yıl yazan ${nf(A.deneyim.n)} ilanda anılan en düşük yıl`, yrs)}${vcard("Anılan en düşük derece", `${nf(withDeg)} ilan derece anıyor; bunların %${pct(A.dengi, withDeg)} kadarı “veya dengi deneyim” de kabul ediyor`, dg)}
      ${vcard("Ücret, alanlara göre", "ABD, ücret aralığı yazan ilanlar", salCard)}${vcard("Ülkeler", "İlanın konumuna göre", ctry)}
      ${vcard("Alanlara göre özet", "Bütün sütunlar bugünkü ilanlardan", table, "wide")}</div>
    <h2>Dosyalar</h2><p>Hepsi UTF-8 CSV. Doğrudan indirilebilir ya da repodan geçmişiyle birlikte alınabilir.</p>
    <div class="lb-wrap"><table class="lb vt files"><thead><tr><th scope="col">Dosya</th><th scope="col">İçerik</th><th scope="col">Sütunlar</th></tr></thead><tbody>
      ${files.map(([f, d, c]) => `<tr><th scope="row"><a href="${f}" download>${f}</a></th><td>${d}</td><td><code>${c}</code></td></tr>`).join("")}</tbody></table></div>
    <h2>Yöntem ve sınırlar</h2>
    <ul class="limits"><li><b>Kaynak:</b> Lever, Greenhouse, Ashby ve Recruitee'deki şirket panoları. Kazıma yok, ilan sitelerine istek yok.</li>
      <li><b>Çıkarım kural tabanlıdır.</b> Seviye başlıktan, çalışma biçimi konumdan, deneyim yılı “3+ years of experience” gibi kalıplardan, ücret “$120,000 – $160,000” gibi aralıklardan okunur. Yazmıyorsa “belirtilmemiş” kalır, tahmin edilmez.</li>
      <li><b>Kapsam:</b> Teknoloji şirketleri ağırlıkta, ABD şirketleri fazla. Türkiye ilanı ${OZ.regions.tr || 0}. Sonuçlar bütün iş piyasasını değil bu şirketleri temsil eder.</li>
      <li><b>İlan ömrü:</b> Kayıt ${day(OZ.days[0])} günü başladı. O gün açık olan ilanların gerçek açılış günü bilinmiyor; ilk görülme günü arşivin başlangıcıdır.</li>
      <li><b>Kişisel veri yok.</b> Başvuran ya da işe alan kişilere ait hiçbir bilgi toplanmaz.</li></ul>`;
}
