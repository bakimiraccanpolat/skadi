// Portalın içinde görünen ayrıntılı veriler. İlan sayıları her açılışta data/postings.js'ten hesaplanır.
// Elle yazılan her rakamın kaynağı SRC içindedir; kaynaksız rakam eklemeyin.
const SRC = {
  tuik: ["TÜİK Yükseköğretim İstihdam Göstergeleri 2025", ALO],
  dunya: ["TÜİK 2025, Dünya Gazetesi", DUNYA],
  eko: ["TÜİK 2025, Ekonomist", EKO],
  bilisimIlan: ["Yüksek Seçim Kurulu sözleşmeli bilişim personeli ilanı, 2026", "https://gazetememur.com/kpss/yuksek-secim-kurulu-baskanligi-6-sozlesmeli-bilisim-personeli-alacak,zQRTAuult0-gTloP-SSyKg"],
  bilisimAym: ["Anayasa Mahkemesi sözleşmeli bilişim personeli ilanı, 2026", "https://anayasa.gov.tr/tr/duyurular/sozlesmeli-bilisim-personeli-alim-ilani"],
  bilisimCsgb: ["Çalışma ve Sosyal Güvenlik Bakanlığı sözleşmeli bilişim personeli ilanı, 2026", "https://www.iskur.gov.tr/medya/t5xpti0q/%C3%A7al%C4%B1%C5%9Fma-ve-sosyal-guevenlik-bakanl%C4%B1%C4%9F%C4%B1-soezle%C5%9Fmeli-bili%C5%9Fim-personeli-al%C4%B1m-ilan%C4%B1-29032026.pdf"],
  memurAA: ["Anadolu Ajansı, zamlı memur maaşları (Temmuz–Aralık 2026)", "https://www.aa.com.tr/tr/ekonomi/zamli-memur-maaslari-belli-oldu/3985004"],
  maas1: ["yazilimcimaaslari.org, Şubat 2026 (1.223 katılımcı)", "https://yazilimcimaaslari.org/"],
  maas2: ["getSalary 2026 raporu (4.571 yanıt)", "https://getsalary.dev/tr/report/2026"],
  aselsan: ["Haber7, ASELSAN 2026 personel alımı", "https://www.haber7.com/memur/haber/3612525-aselsan-2026-personel-alimi-kpss-sarti-yok"],
  tubitakAday: ["Habertürk, TÜBİTAK aday araştırmacı alımı", "https://www.haberturk.com/bilgi/foto/tubitak-170-personel-alimi-yapacak-tubitak-170-aday-arastirmaci-alimi-basvurulari-ne-zaman-basvuru-sartlari-neler-kadro-ve-brans-dagilimi-nasil-3895065"],
  bolum: ["Tercih Rehberim, TÜİK 2025 bölüm geneli (ikincil kaynak)", "https://tercihrehberim.com/universite/istanbul-teknik-universitesi/bilgisayar-muhendisligi-105510608"],
  emin: ["Youthall anketi, BirGün", FACTS.emin.u],
  ilo: ["ILO 2024", FACTS.ilo.u],
  burning: ["Burning Glass Institute ve Girls Who Code, 8 Aralık 2026", "https://www.burningglassinstitute.org/research/computer-science-still-matters"],
  stanford: ["Stanford Digital Economy Lab, Ağustos 2026", "https://digitaleconomy.stanford.edu/publication/canaries-in-the-coal-mine-six-facts-about-the-recent-employment-effects-of-artificial-intelligence/"],
  so: ["Stack Overflow Geliştirici Anketi 2026", "https://survey.stackoverflow.co/2026/ai"],
  octo: ["GitHub Octoverse, 28 Ekim 2026", "https://blog.github.com/news-insights/octoverse/octoverse-commits-pushes-reach-new-highs-in-2026-as-developers-build-with-agents/"],
  signalfire: ["SignalFire State of Talent 2026", "https://www.signalfire.com/blog/signalfire-state-of-talent-report-2026"],
  youthall: ["Youthall Gençlik Raporu 2025", "https://www.youthall.com/en/company/blog/detail/genclerin-beklenti-ve-yonelimleri-arastirma-raporu-2025-yayinda"],
  manpower: ["ManpowerGroup Global Talent Shortage 2026", "https://investor.manpowergroup.com/node/68796"],
  wef27: ["World Economic Forum, Future of Jobs Report 2027 (3 Aralık 2026)", "https://www.weforum.org/publications/the-future-of-jobs-report-2027"],
  wef: ["WEF Future of Jobs 2025", "https://digital-skills-jobs.europa.eu/en/latest/news/great-skills-reset-wefs-future-jobs-report-2025-catch-22-future-work"],
  deloitte: ["Deloitte Gen Z ve Millennial Anketi 2026", "https://www.deloitte.com/global/en/about/press-room/deloitte-2026-gen-z-and-millennial-survey.html"],
  bls: ["ABD BLS Meslek Görünümü 2025–35", "https://www.bls.gov/ooh/"],
  handshake: ["Handshake, Class of 2026: bilgisayar bilimi öğrencileri", "https://joinhandshake.com/blog/network-trends/class-of-2026-spotlight-computer-science/"],
  so25: ["Stack Overflow Geliştirici Anketi 2025 (49.000+ yanıt, 177 ülke)", "https://stackoverflow.co/company/press/archive/stack-overflow-2025-developer-survey/"],
  nyfed: ["New York Fed, yeni mezunların iş piyasası (2026 3. çeyrek)", "https://www.newyorkfed.org/research/college-labor-market"],
  tubitak2209: ["TÜBİTAK 2209-A Üniversite Öğrencileri Araştırma Projeleri, 2026 çağrısı", "https://tubitak.gov.tr/sites/default/files/2026-10/2209-A_2026_Yili_Cagri_Duyurusu.pdf"],
};
// "Herkes farklı şey söylüyor": yaygın iddialar ve her birinin yanında en güvenilir araştırmanın gösterdiği.
const CLAIMS = [
  { say: "“Yazılım bitti, yapay zekâ her şeyi ele geçirdi.”", tone: "neg", n: "%70", d: "ABD'de son sınıftaki bilgisayar bilimi öğrencilerinin %70'i kariyeri konusunda karamsar. Bütün son sınıflarda bu oran %61.", s: "handshake" },
  { say: "“Hayır, en hızlı büyüyen işler hâlâ teknolojide.”", tone: "pos", n: "+%38", d: "WEF'e göre yapay zekâ ve makine öğrenmesi uzmanları 2027–2032'de %38, güvenlik yönetimi uzmanları %44 büyüyecek.", s: "wef27" },
  { say: "“Yapay zekâ kodu yazıyor, geliştiriciye gerek kalmayacak.”", tone: "neg", n: "%46", d: "Geliştiricilerin %84'ü yapay zekâ araçlarını kullanıyor ya da kullanmayı planlıyor. Ama %46'sı araçların çıktısının doğruluğuna güvenmiyor; 2026 anketinde de yapay zekâya ancak doğrulayabildiğinde güvenenler %48. Kodu kontrol edecek insan yine gerekiyor.", s: "so25" },
  { say: "“Türkiye'de bilgisayar mühendisi işsiz kalıyor.”", tone: "pos", n: "%76,7", d: "TÜİK'e göre bilişim ve iletişim mezunlarının %76,7'si kayıtlı bir işte çalışıyor; bütün lisans mezunlarında bu oran %73,9. İlk işi bulma süresi de daha kısa: 11,4 ay, ortalama 14,2 ay.", s: "eko" },
];
const VERDICT = "İki taraf da kısmen haklı. Kapı kapanmadı, şekil değiştirdi: Giriş seviyesi zorlaştı, yapay zekâ, güvenlik ve veri tarafı büyüyor, Türkiye'de bilişim mezunları ortalamanın üstünde. Bu yüzden asıl soru “bitti mi?” değil, “hangi alan ve hangi beceri?” sorusu. Skadi bunu yanıtlamak için var.";
const voicesHtml = (all = true) => `<div class="claims">${CLAIMS.map(v => `<article class="claim ${v.tone}"><p class="v-say">${v.say}</p><p class="v-n">${v.n}</p><p class="v-d">${v.d}</p>${all ? `<p class="src">Kaynak: ${out(...SRC[v.s])}</p>` : ""}</article>`).join("")}</div><div class="verdict"><b>Peki hangisi doğru?</b><p>${VERDICT}</p></div>`;

const tr = (n, d = 1) => n.toLocaleString("tr", { maximumFractionDigits: d });
const out = (t, u) => `<a href="${link(u)}" target="_blank" rel="noopener">${t}</a>`;
const from = (...k) => `<p class="src">Kaynak: ${k.map(x => out(...SRC[x])).join("; ")}</p>`;
const own = () => `<p class="src">Kaynak: ${DATA.meta.companies} şirketten topladığımız ${tr(pool("dunya").length, 0)} dünya ilanı, ${DATA.meta.updated.split("-").reverse().join(".")}. Teknoloji şirketleri ağırlıkta, bütün iş piyasasını göstermez.</p>`;
const share = (ps, s) => pct(ps.filter(p => p.skills.includes(s)).length, ps.length);
const hasAI = ps => pct(ps.filter(p => p.skills.some(s => DATA.skills[s] === "Yapay zekâ")).length, ps.length);
const CORE = ["web", "guvenlik", "ai", "veri", "devops"];

/* ---------- grafikler ---------- */
const fig = (title, html, source = "") => `<figure class="fig"><figcaption>${title}</figcaption>${html}${source}</figure>`;
const P = v => "%" + tr(v);
// rows: [ad, değer, öne çıkar?]
const hbars = (rows, show = P, max = 100) => `<ul class="hb">${rows.map(([n, v, hot]) => `<li${hot ? ' class="hot"' : ""} title="${n}: ${show(v)}"><span>${n}</span><i><u style="width:${100 * v / max}%"></u></i><b>${show(v)}</b></li>`).join("")}</ul>`;
// rows: [ad, önceki, sonraki]
const pairs = (rows, names, show = P, max = 100) => `<p class="legend"><span><i class="k1"></i>${names[0]}</span><span><i class="k2"></i>${names[1]}</span></p><ul class="hb two">${rows.map(([n, a, b]) => `<li title="${n}. ${names[0]}: ${show(a)}, ${names[1]}: ${show(b)}"><span>${n}</span><i><u class="k1" style="width:${100 * a / max}%"></u></i><b>${show(a)}</b><i><u class="k2" style="width:${100 * b / max}%"></u></i><b>${show(b)}</b></li>`).join("")}</ul>`;
const crowd = (n, label) => `<div class="crowd" role="img" aria-label="${label}">${Array.from({ length: 100 }, (_, i) => `<i${i < n ? ' class="on"' : ""} style="--i:${i}"></i>`).join("")}</div>`;
const trend = (pts, lo, hi, label) => {
  const X = i => 46 + i * (548 / (pts.length - 1)), Y = v => 200 - (v - lo) / (hi - lo) * 160;
  return `<svg class="trend" viewBox="0 0 640 244" role="img" aria-label="${label}">${[lo, (lo + hi) / 2, hi].map(v => `<path class="grid" d="M46 ${Y(v)}H610"/><text x="0" y="${Y(v) + 6}">${P(v)}</text>`).join("")}
    <path class="run" pathLength="1" d="M${pts.map((p, i) => `${X(i)} ${Y(p[1])}`).join("L")}"/>${pts.map(([n, v], i) => `<g><title>${n}: ${P(v)}</title><circle cx="${X(i)}" cy="${Y(v)}" r="7"/><text class="val" x="${X(i)}" y="${Y(v) - 18}">${P(v)}</text><text class="mid" x="${X(i)}" y="236">${n}</text></g>`).join("")}</svg>`;
};
// Pasta (halka) grafik: en çok 6 dilim, sabit renk sırası, dilimler arasında ince boşluk, yanında ad ve yüzde.
const PIE = ["#338ced", "#e76624", "#00a888", "#d28e05", "#e24d8b", "#9887ef"];
const donut = (rows, unit, mid) => { const tot = rows.reduce((t, x) => t + x[1], 0) || 1, R = 70, C = 2 * Math.PI * R; let at = 0;
  const arcs = rows.map(([n, v], i) => { const len = C * v / tot, gap = rows.length > 1 ? Math.min(3, len / 3) : 0;
    const el = `<circle r="${R}" cx="90" cy="90" fill="none" stroke="${PIE[i % PIE.length]}" stroke-width="30" stroke-dasharray="${Math.max(0, len - gap)} ${C}" stroke-dashoffset="${-at}"><title>${n}: ${unit === "%" ? "%" + tr(v) : tr(v, 0) + " " + unit} (%${tr(100 * v / tot, unit === "%" ? 1 : 0)})</title></circle>`; at += len; return el; }).join("");
  return `<div class="pie"><svg viewBox="0 0 180 180" role="img" aria-label="${rows.map(([n, v]) => `${n} yüzde ${Math.round(100 * v / tot)}`).join(", ")}"><g transform="rotate(-90 90 90)">${arcs}</g><text x="90" y="86" class="pie-t">${mid ? mid[0] : tr(tot, 0)}</text><text x="90" y="106" class="pie-u">${mid ? mid[1] : unit}</text></svg>
    <ul class="pie-l">${rows.map(([n, v], i) => `<li><i style="background:${PIE[i % PIE.length]}"></i><span>${n}</span><b>%${tr(100 * v / tot, unit === "%" ? 1 : 0)}</b></li>`).join("")}</ul></div>`; };
// Açıklama üstte, çizginin üzerinde; sayı altında.
const cap = t => String(t).replace(/^\s*\S/, c => c.toLocaleUpperCase("tr"));
const tiles = list => `<dl class="tiles">${list.map(([n, t]) => `<div><dt>${cap(t)}</dt><dd>${n}</dd></div>`).join("")}</dl>`;
// Yüzdelik halka: [ad, yüzde] satırları, ortada ilk dilim.
const share100 = (rows, mid) => donut(rows, "%", mid || ["%" + tr(rows[0][1]), rows[0][0].toLocaleLowerCase("tr")]);
// 11 alan 6 renkle çizilince dilimler karışıyordu: ilk 5 alan ayrı, kalanı "Diğer".
const fieldsPie = (list, unit = "ilan") => { const r = Object.keys(FIELDS).map(f => [FIELDS[f].name, list.filter(p => p.field === f).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
  const rest = r.slice(5).reduce((t, x) => t + x[1], 0); return donut(rest ? [...r.slice(0, 5), [`Diğer (${r.length - 5} alan)`, rest]] : r, unit); };
const matrix = (skills, fields) => `<div class="scroll" tabindex="0" role="region" aria-label="Alan ve beceri tablosu"><table class="heat"><thead><tr><th scope="col">Beceri</th>${fields.map(f => `<th scope="col">${FIELDS[f].name}</th>`).join("")}</tr></thead><tbody>${skills.map(s => `<tr><th scope="row">${esc(s)}</th>${fields.map(f => { const v = share(pool("dunya", f), s); return `<td style="--v:${v}%"${v > 55 ? ' class="dark"' : ""}>%${v}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div>`;
// "wide": açıklama üstte geniş, grafikler altta alt alta.
const part = (id, title, words, figs, wide) => `<section class="part${wide ? " wide" : ""}" id="d-${id}"><div class="words"><h2>${title}</h2>${words}</div><div class="figs">${figs}</div></section>`;

/* ---------- alan seçici ---------- */
const fieldView = f => { const ps = pool("dunya", f), j = ps.filter(p => p.junior), J = FIELDS[f];
  return `<p>${ps.length} ilan. ${j.length} tanesinin başlığında staj veya yeni mezun yazıyor.</p>${hbars(topSkills(ps).slice(0, 8).map(([s]) => [esc(s), share(ps, s)]))}
    <p><b>Bir saat dene:</b> ${J.trial}</p><p>Sonunda kendine sor: ${J.like}</p>${j.length ? `<p><b>Bu alandan bir ilan:</b> ${out(esc(j[0].title), j[0].url)} <span class="firm">${esc(j[0].company)}</span></p>` : ""}`; };
const fieldPick = f => `<div class="pick" role="group" aria-label="Alan seç">${CORE.map(k => `<button type="button" data-f="${k}" aria-pressed="${k === f}">${FIELDS[k].name}</button>`).join("")}</div><div class="fview" aria-live="polite">${fieldView(f)}</div>`;

const when = d => new Date(d + "T12:00").toLocaleDateString("tr", { day: "numeric", month: "long", year: "numeric" });

const DETAILS = {
  is: () => { const ps = pool("dunya"), j = ps.filter(p => p.junior), n = hasAI(ps), jp = Math.round(1000 * j.length / ps.length) / 10, N = x => tr(x, 0), firms = [...new Map(j.filter(p => !/government|clearance|federal|phd/i.test(p.title)).map(p => [p.company, p])).values()].slice(0, 6);
    const two = (a, b) => `<div class="pies2"><div><h4>${a[0]}</h4>${a[1]}</div><div><h4>${b[0]}</h4>${b[1]}</div></div>`;
    return tiles([["%80,8", "Bilgisayar mühendisliği mezunlarında kayıtlı istihdam (bölüm geneli)*"], ["11,2 ay", "Bilgisayar mühendisliğinde ilk işi bulma süresi (ortalama)*"], ["%73,9", "Bütün lisans mezunlarının kayıtlı istihdam oranı"], ["14,2 ay", "Bütün lisans mezunlarının ilk işi bulma süresi (ortalama)"]]) + `<p class="src">* Bölüm düzeyindeki iki rakamı TÜİK verisinden Tercih Rehberim aktarıyor; haber kaynaklarında yalnızca alan düzeyi (bilişim ve iletişim: %76,7, 11,4 ay) var.</p>` + from("tuik", "bolum")
    + `<section class="brief" aria-labelledby="d-kisaca"><h2 id="d-kisaca">Kısaca</h2><ul>
      <li><b>İş bulma ihtimalin ortalamanın üstünde.</b> 100 bilgisayar mühendisliği mezunundan yaklaşık 81'i kayıtlı bir işte; bütün lisans mezunlarında bu sayı 74.</li>
      <li><b>Bekleme daha kısa.</b> İlk iş ortalama 11,2 ayda geliyor; bütün lisans mezunlarında 14,2 ay.</li>
      <li><b>Alan uyumu yarı yarıya.</b> Ücretli çalışan bilişim mezunlarının %56,1'i alanıyla uyumlu bir işte.</li>
      <li><b>Dünya genelinde iş artıyor, beceriler değişiyor.</b> WEF'e göre 2032'ye kadar net 89 milyon yeni iş doğacak; temel becerilerin %40'ı değişecek.</li>
      <li><b>Yeni başlayana açık ilan var.</b> Topladığımız ${N(ps.length)} dünya ilanının ${N(j.length)} tanesi staj veya yeni mezun ilanı.</li></ul></section>`
    + part("sans", "İş bulabilecek miyim?", `<p>Bilgisayar mühendisliği mezunlarının kayıtlı istihdam oranı <b>%80,8</b>. Bu, bütün lisans mezunlarının ortalamasından (%73,9) yaklaşık <b>7 puan</b> yüksek.</p>
      <p>Genel tabloda küçük bir gerileme var: Lisans mezunlarının oranı 2023'te %75,6 iken 2025'te %73,9'a düştü. Yani iş bulmanın zorlaştığı hissi yalnızca senin kafanda değil.</p>
      <ul class="bul"><li><b>Kayıtlı istihdam</b> sigortalı çalışmayı sayar.</li><li>Kayıtlı istihdamda görünmeyenlerin hepsi işsiz değildir: yüksek lisans yapanlar, askerdekiler ve yurt dışında çalışanlar da bu grupta olabilir.</li></ul>`,
      fig("100 mezundan kaçı kayıtlı bir işte?", two(["Bilgisayar mühendisliği*", share100([["Kayıtlı bir işte", 80.8], ["Kayıtlı istihdamda görünmüyor", 19.2]], ["%80,8", "kayıtlı işte"])], ["Bütün lisans mezunları", share100([["Kayıtlı bir işte", 73.9], ["Kayıtlı istihdamda görünmüyor", 26.1]], ["%73,9", "kayıtlı işte"])]), from("tuik", "bolum"))
      + fig("Kayıtlı istihdam oranı, lisans mezunları, 2025", hbars([["Sağlık ve refah", 84.5], ["Mühendislik, imalat, inşaat", 82.1], ["Bilgisayar mühendisliği", 80.8, 1], ["Bilişim ve iletişim", 76.7], ["Eğitim", 75.4], ["İş, yönetim, hukuk", 74.1], ["Bütün lisans mezunları", 73.9]]), from("tuik", "bolum"))
      + fig("Lisans mezunlarında dört yıllık değişim", trend([["2022", 75.1], ["2023", 75.6], ["2024", 75], ["2025", 73.9]], 72, 78, "2022 yüzde 75,1; 2023 yüzde 75,6; 2024 yüzde 75; 2025 yüzde 73,9"), `<p class="src">Dikey eksen %72'den başlıyor, değişim görünsün diye.</p>` + from("dunya", "tuik")))
    + part("sure", "Ne kadar beklerim?", `<p>Bilgisayar mühendisliğinde ilk iş ortalama <b>11,2 ayda</b> geliyor. Bütün lisans mezunlarında bu süre <b>14,2 ay</b>; yani yaklaşık 3 ay daha kısa.</p>
      <ul class="bul"><li>Bu bir ortalama: Kimisi mezun olmadan buluyor, kimisi bir yılı geçiyor.</li><li>Askerlik ya da yüksek lisans nedeniyle iş aramaya geç başlayanlar ortalamayı uzatıyor olabilir.</li><li>İlk üç ayda iş bulamamak geride kaldığın anlamına gelmiyor.</li></ul>
      <p>TÜİK'in kazanç gruplarında bilgisayar mühendisliği <b>“çok yüksek”</b> grubunda.</p>`,
      fig("Mezuniyetten ilk işe kadar geçen süre", hbars([["Sağlık ve refah", 9], ["Bilgisayar mühendisliği", 11.2, 1], ["Bilişim ve iletişim", 11.4], ["Mühendislik, imalat, inşaat", 11.6], ["Eğitim", 12.9], ["Hizmetler", 13.4], ["Bütün lisans mezunları", 14.2], ["İş, yönetim, hukuk", 18.3]], v => tr(v) + " ay", 18.3), from("tuik", "dunya", "bolum")))
    + part("uyum", "Kendi alanımda mı çalışırım?", `<p>Ücretli çalışan lisans mezunlarının <b>%56,7</b>'si eğitimine uygun bir işte. Bilişim mezunlarında bu oran <b>%56,1</b>, yani neredeyse aynı.</p>
      <ul class="bul"><li>Alanında kalmak garanti değil.</li><li>Ama bölümün seni tek bir mesleğe de kilitlemiyor: Yazılım becerisi finanstan sağlığa her sektörde iş görüyor.</li><li>En uyumlu alan <b>%80,4</b> ile sağlık ve refah.</li></ul>`,
      fig("Ücretli çalışan mezunların kaçı kendi alanında?", two(["Bilişim mezunları", share100([["Alanıyla uyumlu işte", 56.1], ["Başka bir alanda", 43.9]], ["%56,1", "kendi alanında"])], ["Bütün lisans mezunları", share100([["Alanıyla uyumlu işte", 56.7], ["Başka bir alanda", 43.3]], ["%56,7", "kendi alanında"])]), from("eko", "tuik")))
    + part("kamu", "Özel sektör mü, kamu mu?", `<p>Bilgisayar mühendisliği mezunu için dört ana yol var. Giriş şekilleri, kime açık oldukları, kazançları ve iş güvenceleri birbirinden çok farklı:</p>
      <ul class="bul"><li><b>Özel sektör</b> (yazılım şirketleri, bankalar, girişimler): KPSS yok; CV, teknik mülakat ve projelerinle girersin. Yeni mezuna en açık yol bu.</li>
      <li><b>Kamu şirketleri ve araştırma kurumları</b> (ASELSAN, HAVELSAN, TÜBİTAK…): Kendi sınav ve mülakatlarıyla alım yaparlar; ASELSAN'ın 2026 alımında KPSS şartı yoktu. Staj ve öğrenci programları en iyi kapıdır.</li>
      <li><b>Kamuda memur mühendis</b>: KPSS (P3) puanıyla atanırsın. İş güvencesi en yüksek yol; maaş derece ve kademeyle belirlenir.</li>
      <li><b>Kamuda sözleşmeli bilişim personeli</b>: Kurumun kendi sınavıyla alınır, ücreti yüksektir ama <b>deneyim ister</b>. İlanlarda genellikle en az 3 yıl, üst kademelerde en az 5 yıl mesleki tecrübe aranıyor.</li></ul>
      <p><b>Önemli ipucu:</b> Bu yollar birbirine kapalı değil. Özel sektörde 3–5 yıl deneyim kazanan biri, kamuda sözleşmeli bilişim kadrolarına başvurabilecek hâle gelir. İlk yılların asıl işi deneyim biriktirmek.</p>
      <p class="src">Kamu ücretleri ilanlarda <b>brüt</b>, özel sektör anketleri <b>net</b> verildiği için rakamları doğrudan karşılaştırmıyoruz. Rakamlar 2026 ikinci yarısı içindir; her yıl güncellenir.</p>`,
      fig("Dört yol, yan yana", `<div class="scroll" tabindex="0" role="region" aria-label="Özel sektör ve kamu karşılaştırması"><table class="stbl kamu-t"><thead><tr><th scope="col">Yol</th><th scope="col">Nasıl girilir?</th><th scope="col">Yeni mezuna açık mı?</th><th scope="col">Kazanç (aylık)</th><th scope="col">Artısı</th><th scope="col">Eksisi</th></tr></thead><tbody>
        <tr><th scope="row">Özel sektör</th><td>CV, teknik mülakat, proje</td><td>Evet, en açık yol</td><td>Yeni başlayan (0–2 yıl) yazılımcı: <b>60.000–65.500 TL net</b> medyan; kıdemli: 137.500–172.500 TL net</td><td>Hızlı yükselme, yeni teknoloji, uzaktan çalışma imkânı</td><td>İş güvencesi daha az, tempo yüksek olabilir</td></tr>
        <tr><th scope="row">Kamu şirketi / araştırma</th><td>Kurumun kendi sınavı ve mülakatı</td><td>Evet; staj ve öğrenci programları kapı açar</td><td>Kuruma göre değişir; resmî tablo yok</td><td>Büyük ölçekli projeler, savunma ve araştırma deneyimi</td><td>Alım dönemleri sınırlı, rekabet yüksek</td></tr>
        <tr><th scope="row">Memur mühendis</th><td>KPSS (P3) puanıyla atama</td><td>Evet</td><td>Mühendis kadrosu, en üst derece (1/4): <b>109.185 TL net</b>; yeni başlayanda daha düşük. En düşük memur maaşı: 70.224 TL net</td><td>En yüksek iş güvencesi, düzenli mesai, emeklilik</td><td>Maaş toplu artar, il ve kurum seçimi puana bağlı</td></tr>
        <tr><th scope="row">Sözleşmeli bilişim</th><td>Kurumun yazılı/sözlü sınavı</td><td>Genellikle hayır: en az 3–5 yıl deneyim</td><td>Tavanın 2, 3 ya da 4 katı: <b>153.747 / 230.621 / 307.494 TL brüt</b></td><td>Kamuda en yüksek bilişim ücreti</td><td>Sözleşme ücreti dışında ek ödeme yok; deneyim şartı</td></tr>
      </tbody></table></div>`, from("maas1", "maas2", "aselsan", "memurAA", "bilisimIlan", "bilisimAym", "bilisimCsgb"))
      + fig("Kamuda sözleşmeli bilişim personeli ücreti (Temmuz–Aralık 2026, brüt, aylık)", hbars([["Tavan ücret", 76874], ["Tavanın 2 katı (en az 3 yıl deneyim)", 153747], ["Tavanın 3 katı (en az 5 yıl deneyim)", 230621, 1], ["Tavanın 4 katı (üst uzmanlık)", 307494, 1]], v => tr(v, 0) + " TL", 307494), `<p class="src">Tavan 76.873,55 TL; katlar tavandan hesaplanmıştır. Kurum tavanın altında da sözleşme yapabilir. Deneyim şartları ilana göre değişir.</p>` + from("bilisimIlan", "bilisimAym", "bilisimCsgb"))
      + fig("Öğrenciyken açılan kapılar", `<ul class="bul"><li><b>Staj programları:</b> Savunma sanayii ve büyük teknoloji şirketlerinin yaz staj programları (ör. ASELSAN'ın staj programı) mezuniyet sonrası alımlara en kısa yoldur.</li><li><b>TÜBİTAK aday araştırmacı:</b> Lisans 3. ve 4. sınıf öğrencileri için araştırma merkezlerinde yarı zamanlı çalışma programı.</li><li><b>Özel sektör stajı:</b> Ürün şirketlerinde yapılan staj, yeni mezun ilanlarında en çok aranan deneyimdir.</li></ul>`, from("tubitakAday", "aselsan")), true)
    + part("geri", "Herkes benden ileride mi?", `<p>Öğrencilerin <b>%46,6</b>'sı mezun olduktan sonraki altı ay içinde iş bulacağından emin değil. İş bulabileceğine inananlar <b>%41,8</b>'de kaldı ve bir önceki yıla göre düştü.</p>
      <ul class="bul"><li>Yanında oturan da aynı şeyi düşünüyor olabilir, yalnızca söylemiyordur.</li><li>İnsanlar başardıklarını paylaşır, reddedildikleri başvuruyu paylaşmaz.</li></ul>`,
      fig("6 ay içinde iş bulacağına inanıyor musun?", share100([["Emin değil", 46.6], ["İnanıyor", 41.8], ["Bulamayacağını düşünüyor", 11.6]], ["%58,2", "emin değil ya da umutsuz"]), `<p class="src">Ankete 197 üniversiteden 3.600 genç katıldı; bu soruyu 2.763 üniversite öğrencisi yanıtladı.</p>` + from("youthall", "emin")))
    + part("yz", "Yapay zekâ işimi alacak mı?", `<p>Dürüst cevap: Yapay zekâ işleri hem yaratıyor hem ortadan kaldırıyor; toplamda iş azalmıyor, ama işler değişiyor.</p>
      <ul class="bul"><li>Dünya Ekonomik Forumu'nun <b>Future of Jobs 2027</b> raporuna göre 2032'ye kadar <b>217 milyon</b> iş doğacak, <b>128 milyonu</b> yer değiştirecek. Net kazanç <b>89 milyon</b> iş, bugünkü istihdamın yaklaşık %6'sı.</li>
      <li>Yapay zekâ tek başına en çok işi yaratan ve ortadan kaldıran eğilim: yaklaşık <b>19 milyon</b> iş yaratıp <b>18 milyonunu</b> ortadan kaldıracak. Net etkisi hafif artı yönde.</li>
      <li>Temel becerilerin ortalama <b>%40'ı</b> 2032'ye kadar değişecek. Her 100 çalışandan <b>64'ü</b> eğitime ihtiyaç duyacak; 2025 raporunda bu sayı 59'du.</li>
      <li>İşverenlerin %59'u işleri yeniden tasarlamayı, %50'si çalışanlarını küçülen rollerden büyüyen rollere kaydırmayı planlıyor.</li></ul>
      <p>Topladığımız ilanların <b>%${n}</b> kadarında en az bir yapay zekâ becerisi geçiyor. İlanlar yazılımcıyı bırakmıyor, yanına yapay zekâ araçlarını kullanabilmeyi ekliyor.</p><p class="src">WEF rakamları 55 ekonomide 1.500'den fazla işverenin beklentisidir; gerçekleşmiş işe alım değildir.</p>${from("wef27")}`,
      fig("2032'ye kadar dünyada işler (milyon)", hbars([["Doğacak iş", 217, 1], ["Yer değiştirecek iş", 128], ["Net yeni iş", 89, 1]], v => tr(v, 0) + " milyon", 217), from("wef27"))
      + fig("Yapay zekânın etkisi, 2032'ye kadar (milyon iş)", hbars([["Yapay zekânın yaratacağı iş", 19, 1], ["Yapay zekânın ortadan kaldıracağı iş", 18]], v => tr(v, 0) + " milyon", 20), from("wef27"))
      + fig("100 çalışandan kaçı eğitime ihtiyaç duyacak?", pairs([["Eğitime ihtiyaç duyacak çalışan", 59, 64], ["Değişecek temel beceri payı", 39, 40]], ["WEF 2025 raporu (2030)", "WEF 2027 raporu (2032)"], P, 80), `<p class="src">2025 raporu 2030'u, 2027 raporu 2032'yi hedefler.</p>` + from("wef27", "wef"))
      + fig("Topladığımız ilanlarda yapay zekâ becerisi", share100([["En az bir yapay zekâ becerisi istiyor", n], ["Yapay zekâ becerisi istemiyor", 100 - n]], ["%" + n, "yapay zekâ istiyor"]), own()))
    + part("yurtdisi", "Yurt dışında şansım var mı?", `<p>Topladığımız ${N(ps.length)} dünya ilanının <b>${N(j.length)}</b> tanesinin (%${tr(jp)}) başlığında staj veya yeni mezun yazıyor. Yani yeni başlayana açık kapı var, ama ilanların çoğu deneyim istiyor.</p>
      <ul class="bul"><li>Staj ve yeni mezun ilanlarının çoğu Full-Stack ve yapay zekâ alanında.</li><li>Vize ve dil koşullarını ölçmedik. Bazı ilanlar yalnızca o ülkede çalışma izni olanları alıyor; başvurmadan önce mutlaka bak.</li></ul>`,
      fig("Dünya ilanlarının kaçı yeni başlayana açık?", share100([["Staj veya yeni mezun", jp], ["Deneyim isteyen ya da belirtmeyen", Math.round(10 * (100 - jp)) / 10]], ["%" + tr(jp), "yeni başlayana"]), own())
      + fig(`Staj ve yeni mezun ilanları hangi alanlarda? (${N(j.length)} ilan)`, fieldsPie(j), own())
      + fig("Gerçek ilanlardan örnekler", `<ul class="jobs">${firms.map(p => `<li>${out(esc(p.title), p.url)} <span>${firm(p.company)}</span></li>`).join("")}</ul>`)); },

  yol: () => { const ps = pool("dunya"), j = ps.filter(p => p.junior), top = topSkills(ps), one = top[0][0], w = ps.filter(p => p.skills.includes(one)), least = Math.min(...CORE.map(f => share(pool("dunya", f), "Python")));
    const langs = Object.keys(DATA.skills).filter(s => DATA.skills[s] === "Diller").map(s => [s, ps.filter(p => p.skills.includes(s)).length]).sort((a, b) => b[1] - a[1]);
    const langPie = donut([...langs.slice(0, 5), ["Diğer diller", langs.slice(5).reduce((t, x) => t + x[1], 0)]].filter(x => x[1]), "anılma");
    // Her alanda en az bu kadar istenen beceriler: alan seçmeden öğrenilebilecek ortak temel.
    const common = Object.keys(DATA.skills).map(s => [s, Math.min(...CORE.map(f => share(pool("dunya", f), s)))]).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const voices = ["Prof. Geoffrey Hinton", "Andrew Ng", "Jensen Huang"].map(n => POSTS.find(p => p.who === n)).filter(Boolean);
    const jtop = topSkills(j).slice(0, 6).map(x => x[0]);
    return tiles([[ps.length, "incelediğimiz dünya ilanı"], ["%" + share(ps, one), `${esc(one)} isteyen ilanlar`], [j.length, "staj veya yeni mezun ilanı"], ["%" + share(j, one), `staj ve yeni mezun ilanlarında ${esc(one)}`]]) + own()
    + part("alan", "Yazılım mı, siber güvenlik mi, yapay zekâ mı?", `<p>Önce ortak noktaya bak: Python, beş alanın hepsinde ilanların en az <b>%${least}</b> kadarında geçiyor. Onunla başlarsan hiçbir kapıyı kapatmış olmazsın.</p><p>Sonra alanına göre ayrışıyor: Güvenlikte bulut ve olay müdahalesi, veride SQL ve istatistik, altyapıda Kubernetes öne çıkıyor.</p><p>Pasta grafik, ilanların hangi alanlarda yoğunlaştığını gösteriyor. Büyük dilim daha çok ilan demek, daha kolay iş demek değil; o alanda rekabet de daha fazla olabilir.</p>`,
      fig("Topladığımız ilanlar hangi alanlarda?", fieldsPie(ps), own())
      + fig("Hangi beceri hangi alanda ne kadar isteniyor?", matrix(["Python", "SQL", "Go", "Java", "TypeScript", "AWS", "Kubernetes", "Makine öğrenmesi", "LLM", "Linux"].filter(s => s in DATA.skills), CORE), `<p class="src">Renk açıldıkça daha çok isteniyor.</p>` + own())
      + fig("Bir alan seç, içine bak", fieldPick("web"), `<p class="src">30'dan az ilanı olan alanlarda (${Object.keys(FIELDS).filter(f => pool("dunya", f).length < 30).map(f => FIELDS[f].name).join(", ") || "yok"}) oranlar kaba bir fikir verir.</p>`))
    + part("ders", "Üniversitede öğrendiklerim yeterli mi?", `<p>Derslerde gördüğün programlama ve veritabanı, ilanlarda gerçekten karşına çıkıyor. Temel boşa gitmiyor.</p><p>Eksik kalan kısım çoğunlukla derste az görülenler: bulut, konteyner, sürekli teslim. Hepsini bilmen beklenmiyor, bir projende birini denemen yeter.</p><p>Alanında ileri gelen isimler de benzer şeyi söylüyor: Diploma kod yazmaktan fazlasını öğretiyor, ama derste kalmayıp araçlarla da çalışmak gerekiyor. Özetleri yanda, asılları bağlantılarda.</p>`,
      fig("Bütün ilanlar ile staj ve yeni mezun ilanları", pairs(["Python", "Java", "SQL", "C++", "Git", "Linux", "AWS", "Kubernetes", "Docker", "CI/CD"].filter(s => s in DATA.skills).map(s => [s, share(ps, s), share(j, s)]), ["Bütün ilanlar", "Staj ve yeni mezun"]), own())
      + (voices.length ? fig("Alanında ileri gelenler ne diyor?", `<div class="posts one">${voices.map(postCard).join("")}</div>`) : ""))
    + part("teknoloji", "Hangi teknolojiyi öğrenmeye başlamalıyım?", `<p>İlanlarda en çok geçen <b>${esc(one)}</b>. GitHub'da ise en çok kullanılan dil <b>TypeScript</b>, ikinci Python, üçüncü JavaScript.</p><p>Bu yüzden iki makul başlangıç var: Veri ve yapay zekâya yakınsan Python, ekranda bir şey görmek istiyorsan JavaScript ve ardından TypeScript. Oyun ve sistem tarafı ilgini çekiyorsa C++ ya da C#. Bir tanesini seç, küçük bir proje bitirecek kadar kal.</p>`,
      fig("İlanlarda programlama dillerinin payı", langPie, `<p class="src">Bir ilan birden çok dil isteyebilir; pay, bütün dil anılmalarının toplamına göre.</p>` + own())
      + fig("İlanlarda en çok geçen 12 beceri", hbars(top.slice(0, 12).map(([s], i) => [esc(s), share(ps, s), !i])), own())
      + fig(`${esc(one)} isteyen ilanlar yanında ne istiyor?`, hbars(topSkills(w).filter(x => x[0] !== one).slice(0, 6).map(([s]) => [esc(s), share(w, s)])), own())
      + fig("GitHub'da bir yılda eklenen aylık katkıcı (eylül 2025 – eylül 2026)", hbars([["TypeScript", 3.62, 1], ["Python", 3.23], ["JavaScript", 1.82]], v => tr(v, 2) + " milyon", 3.62), from("octo")))
    + part("kararsiz", "Hangi alanı seçeceğim konusunda kararsızım, ne yapmalıyım?", `<p>Kararsız olmak çok yaygın ve bir eksiklik değil. Alan seçmek bir kerelik bir karar da değil; çoğu kişi denedikçe netleşir.</p><p>İyi haber: Bazı beceriler bütün alanlarda isteniyor. Bunlarla ilerlersen hangi alanı seçersen seç boşa gitmez. Yandaki grafik, beş alanın her birinde en az ne kadar istendiklerini gösteriyor.</p><p>Merakını tanımak için <a href="#ilgi">Nelere ilgin var?</a> testini çözebilirsin. Sırası ve zamanı sana kalmış; aşağıdakiler yalnızca yol gösteren fikirler.</p>`,
      fig("Her alanda istenen ortak temel", hbars(common.map(([s, v], i) => [esc(s), v, !i])), `<p class="src">Her beceri için beş alandan en düşük pay. Yani bu beceri her alanda en az bu kadar ilanda geçiyor.</p>` + own())
      + fig("Yol gösteren fikirler", `<ul class="path"><li><b>Dene</b>Merak ettiğin iki alana birer saat ayır, hangisinde zamanın daha hızlı geçtiğine bak.</li><li><b>Bitir</b>Küçük bir projeyi sonuna kadar götür, GitHub'a koy.</li><li><b>Sor</b>O alanda çalışan birine ne yaptığını sor; ilanlardan çok şey anlatır.</li><li><b>Derinleş</b>Hoşuna giden şeyde biraz daha ileri git, gerisi zamanla netleşir.</li></ul>`))
    + part("proje", "Kendi projemi geliştirmeli miyim?", `<p>Evet, ve bunun için her şeyi bilmen gerekmiyor. Ders notun bilgini gösterir; projen o bilgiyle bir şey yapabildiğini gösterir. Staj ve yeni mezun ilanlarının istediği becerilerin çoğu küçük bir projeyle gösterilebilir.</p><p>Topladığımız staj ve yeni mezun ilanlarının <b>%${share(j, "Git")}</b> kadarı Git istiyor: Projeni GitHub'a koymak bu şartı zaten karşılar.</p><p>Nereden başlayacağın ne kadar bildiğine bağlı. Aşağıdaki fikirler üç seviyeye ayrıldı.</p>`,
      fig("Seviyene göre proje fikirleri", `<div class="proj">${[
        ["Hiç bilmiyorum", "Bir hafta sonunda bitecek kadar küçük başla.", [["Kendi tanıtım sayfan", "HTML ve CSS ile tek sayfalık bir site yap, GitHub Pages'te ücretsiz yayınla."], ["Python ile küçük bir oyun", "Sayı tahmin oyunu ya da bilgi yarışması: değişken, döngü ve koşulu bir arada öğretir."], ["Kendi bütçe tablon", "Harcamalarını bir CSV dosyasına yaz, Python ile aylık toplamı çıkar."]]],
        ["Biraz biliyorum", "Bir derste öğrendiğini gerçek bir soruna uygula.", [["Ders notu paylaşım uygulaması", "Giriş, liste, arama: bir web uygulamasının bütün parçalarını tek projede görürsün."], ["Kendi verini analiz et", "Spotify geçmişin, sınav sonuçların ya da açık bir veri seti: Pandas ile grafiğe dök."], ["Bir mobil uygulama", "Flutter ya da React Native ile yapılacaklar listesi; mağazaya koymak zorunda değilsin."]]],
        ["İyi biliyorum", "Başkalarının da kullandığı bir şey yap.", [["Açık kaynağa katkı", "Kullandığın bir kütüphanede “good first issue” etiketli bir hatayı düzelt."], ["Yarışma ve hackathon", "Kaggle, CTF ya da bir hackathon: süre sınırı projeyi bitirmeyi öğretir."], ["Kendi ürünün", "Çevrendeki bir sorunu çözen küçük bir uygulama: Skadi de böyle başladı."]]],
      ].map(([h, s, xs]) => `<section><h3>${h}</h3><p>${s}</p><ul>${xs.map(([t, d]) => `<li><b>${t}</b>${d}</li>`).join("")}</ul></section>`).join("")}</div>`)
      + fig("Öğrenciyken projeni büyütebileceğin yerler", `<ul class="path"><li><b>TÜBİTAK 2209-A</b>Lisans öğrencilerinin araştırma projelerine destek; bir danışman hocayla başvurulur.</li><li><b>TEKNOFEST</b>Yapay zekâ, siber güvenlik, robotik gibi kategorilerde takım yarışmaları.</li><li><b>Google Summer of Code</b>Açık kaynak projelerde yaz boyunca ücretli çalışma.</li><li><b>GitHub Student Developer Pack</b>Öğrencilere ücretsiz geliştirici araçları ve bulut kredisi.</li><li><b>Hackathonlar</b>Bir hafta sonunda takım kurup çalışan bir ürün çıkarmak; bu site de bir hackathon projesi.</li></ul>`, `<p class="src">Kaynak: ${out(...SRC.tubitak2209)}; ${out("TEKNOFEST", "https://www.teknofest.org")}; ${out("Google Summer of Code", "https://summerofcode.withgoogle.com")}; ${out("GitHub Education", "https://education.github.com/pack")}</p>`)
      + fig("Staj ve yeni mezun ilanlarında projeyle gösterilebilecek beceriler", hbars(["Git", "SQL", "Python", "JavaScript", "Docker", "Linux"].filter(s => s in DATA.skills).map((s, i) => [esc(s), share(j, s), !i])), own()), true)
    + part("staj", "Staj ve yeni mezun ilanları ne istiyor?", `<p>Topladığımız ${ps.length} ilanın <b>${j.length}</b> tanesinin başlığında staj ya da yeni mezun yazıyor. Bu ilanlar her şeyi bilmeni beklemiyor; en sık istedikleri becerilerin ne işe yaradığını bilmek, neye öncelik vereceğini seçmeni kolaylaştırır.</p>
      <dl class="why">${jtop.map(s => `<div><dt>${esc(s)} <span>%${share(j, s)}</span></dt><dd>${SKILL_INFO[s] || ""}</dd></div>`).join("")}</dl>`,
      fig(`Staj ve yeni mezun ilanları hangi alanlarda? (${j.length} ilan)`, fieldsPie(j), own())
      + fig("Staj ve yeni mezun ilanlarının istedikleri, bütün ilanlarla karşılaştırmalı", pairs(topSkills(j).slice(0, 10).map(([s]) => [esc(s), share(j, s), share(ps, s)]), ["Staj ve yeni mezun", "Bütün ilanlar"]), own())); },

  gundem: () => {
    const G = window.SKADI_GUNDEM || null;
    const liveN = G ? G.items.length : 0;
    const upd = G && G.updated ? when(G.updated) : when(NEWS_DATE);
    // Sıra: önce büyük resim (araştırmalar), sonra rakamlar, uzman görüşleri; haberler en altta.
    return tiles([
      ["89 milyon", "WEF'e göre 2032'ye kadar dünyada net yeni iş"],
      ["%40", "2032'ye kadar değişecek temel beceri payı (WEF)"],
      [liveN || NEWS.length, liveN ? "her sabah toplanan haber" : "öne çıkan gelişme"],
      [upd, "son güncelleme"],
    ])
    + `<p class="src">Türkçe özetler bize ait, aslı her kartın altındaki bağlantıda. Ayrıntılı rapor listesi için <a href="#arastirma">Araştırma raporları</a> sayfasına bak.</p>`
    + part("kime", "Herkes farklı şey söylüyor, hangisi doğru?", `<p>Bir haber “yazılım bitti” diyor, bir başkası “en çok aranan meslek” diyor. İkisi de bir yerden doğru olabilir; sorun, tek bir rakamın bütün resmi anlatıyormuş gibi sunulması.</p><p>Burada sık duyulan dört iddiayı, her birinin yanına konunun en kapsamlı araştırmasını koyarak yan yana getirdik.</p>`,
      voicesHtml(), true)
    + part("arastirma", "Araştırmalar ne diyor?",
      `<p>Dünya Ekonomik Forumu'nun <b>Future of Jobs 2027</b> raporu, 55 ekonomide 1.500'den fazla işverene soruyor. Sonuç: İşler azalmıyor, değişiyor.</p>
       <ul class="bul"><li>2032'ye kadar <b>217 milyon</b> iş doğacak, <b>128 milyonu</b> yer değiştirecek; net <b>89 milyon</b> yeni iş.</li><li>Yapay zekâ yaklaşık <b>19 milyon</b> iş yaratıp <b>18 milyonunu</b> ortadan kaldıracak.</li><li>Temel becerilerin <b>%40'ı</b> değişecek; her 100 çalışandan <b>64'ü</b> eğitime ihtiyaç duyacak.</li></ul>
       <p>Türkiye'de ise bilişim mezunları ilk işi lisans ortalamasından daha çabuk buluyor; yine de öğrencilerin yarısına yakını mezuniyetten sonraki 6 ayda iş bulabileceğinden emin değil.</p>`,
      fig("2032'ye kadar dünyada işler (milyon)", hbars([["Doğacak iş", 217, 1], ["Yer değiştirecek iş", 128], ["Net yeni iş", 89, 1]], v => tr(v, 0) + " milyon", 217), from("wef27"))
      + fig("Gelecek on yıla bakış", hbars([
          ["Değişecek temel beceri payı, 2032 (WEF)", 40, 1],
          ["Eğitime ihtiyaç duyacak çalışan, 100 kişide (WEF)", 64, 1],
          ["Aradığı yeteneği bulamayan işveren, 41 ülke (2026)", 72],
          ["Kariyer tavsiyesini yapay zekâdan alan Z kuşağı (2026)", 72],
        ], P, 80), from("wef27", "manpower", "deloitte"))
      + fig("Bütün araştırmalar bir arada", studyTable(), `<p class="src">Her bağlantı ilgili kurumun raporu ya da o raporu aktaran doğruladığımız haberdir.</p>`), true)
    + part("rakam", "Yazılımcılar yapay zekâyı nasıl kullanıyor?", `<p>GitHub'a göre geliştiriciler eylülde çekme isteklerinin <b>%40'tan fazlasını</b> bir ajanla başlattı. Mart ayında bu oran %17'ydi.</p><p>Kullanım yüksek, güven ise koşullu: Stack Overflow anketine katılanların <b>%48'i</b> yapay zekâya, cevabı kolayca doğrulayabildiğinde güveniyor.</p><p class="src">Stack Overflow anketi gönüllü katılıma dayanır, bütün yazılımcıları temsil etmeyebilir.</p>`,
      fig("Bir ajanla başlatılan çekme istekleri, 2026", hbars([["Mart", 17], ["Eylül", 40, 1]], v => v === 40 ? "%40+" : P(v), 50), from("octo"))
      + fig("Yapay zekâyla günde geçirilen süre", hbars([["4 saatten fazla", 30.9, 1], ["2-4 saat", 24.1], ["1-2 saat", 25.3], ["Her gün, 1 saatten az", 12.2], ["Her gün değil", 7], ["Hiç", .5]], P, 35), from("so"))
      + fig("En çok hangi işte kullanıyorlar?", hbars([["Bildiği alanda kod üretme", 69.3, 1], ["Hata ayıklama, düzenleme", 63.8], ["Teknik soruya cevap", 59.4], ["Test yazma", 58.1], ["Bilmediği alanda kod üretme", 56]]), from("so")))
    + part("paylasim", "Uzmanlar ne diyor?",
      `<p>Aynı tabloya bakan liderler ve akademisyenler farklı sonuçlar çıkarıyor: kimisi uyarıyor, kimisi fırsat görüyor, kimisi nasıl öğrenmek gerektiğini anlatıyor. Özetler bize ait, her kartın altında aslının bağlantısı var.</p>`,
      `<div class="pick" role="group" aria-label="Sesleri süz">${POST_FILTERS.map(([k, t], i) => `<button type="button" data-pf="${k}" aria-pressed="${!i}">${t}</button>`).join("")}</div>
       <div class="posts" id="post-list" aria-live="polite">${renderPosts("all")}</div>`, true)
    + part("haber", "Son haberler",
      `<p>Son ayların öne çıkan gelişmeleri ve her sabah otomatik toplanan haberler.</p>`,
      `<ol class="news">${NEWS.map(n => `<li><time datetime="${n.d}">${when(n.d)}</time><h3>${n.t}</h3><p>${n.x}</p><p class="why"><b>Neden önemli?</b> ${n.w}</p><p class="src">Kaynak: ${out(n.s, n.u)}</p></li>`).join("")}</ol>`
      + liveFeedBox(G), true);
  }
};
const STANCE = { uyari: "Uyarı", firsat: "Fırsat", yontem: "Nasıl öğrenmeli?" };
const POST_FILTERS = [["all", "Hepsi"], ["arastirma", "Araştırmacı görüşleri"], ["roportaj", "Röportaj & açıklama"], ["x", "X paylaşımları"], ["uyari", "Uyaranlar"], ["firsat", "Fırsat görenler"], ["tr", "Türkiye"]];
function studyTable() {
  return `<div class="scroll" tabindex="0" role="region" aria-label="Araştırma özeti tablosu"><table class="stbl"><thead><tr><th scope="col">Dönem</th><th scope="col">Araştırma</th><th scope="col">Kapsam</th><th scope="col">Temel bulgu</th></tr></thead><tbody>
    ${STUDIES.map(s => `<tr><td><span class="stag">${s.era}</span><small>${s.y}</small></td><th scope="row">${out(s.org, s.u)}</th><td>${s.scope}</td><td>${s.find}</td></tr>`).join("")}
  </tbody></table></div>`;
}
function renderPosts(f) {
  const list = combinedVoices().filter(p => f === "all" || p.kind === f || p.stance === f || (f === "tr" && p.tr));
  return list.length ? list.map(postCard).join("") : `<p class="src">Bu süzgeçte kayıt yok.</p>`;
}
const initials = n => n.replace(/^(Prof\.|Dr\.)\s*/, "").split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join("");
function postCard(p) {
  const x = p.kind === "x", tag = x ? "X paylaşımı" : (STANCE[p.stance] || "Röportaj");
  return `<article class="post${x ? " is-x" : ""}"><div class="phead"><span class="pav" aria-hidden="true">${initials(p.who)}</span><div><b>${p.who}</b><span>${p.role}</span></div>${x ? `<a class="pnet" href="${link(p.u)}" target="_blank" rel="noopener" aria-label="Paylaşımı X'te aç">${X_ICON}</a>` : ""}</div>
    <p class="pgist">${p.gist}</p>
    <div class="pfoot"><span class="ptag ${x ? "xpost" : p.stance}">${tag}</span><time datetime="${p.d}">${when(p.d)}</time><span>${p.where} · ${out(p.src || "Kaynağı aç", p.u)}</span></div></article>`;
}
const FEED_FILTERS = [["all", "Hepsi"], ["lider", "Lider açıklamaları"], ["tr", "Türkiye"], ["dunya", "Dünya haberleri"], ["hn", "Geliştirici tartışmaları"]];
const FEED_TAG = { lider: "Lider sesi", tr: "Türkiye", dunya: "Haber", hn: "Hacker News" };
function renderFeed(f) {
  const G = window.SKADI_GUNDEM;
  if (!G || !G.items || !G.items.length) return `<p class="src">Günlük akış henüz toplanmadı. <code>python collector/gundem.py</code> ile güncellenir.</p>`;
  const list = G.items.filter(feedOK).filter(x => f === "all" || x.cat === f).slice(0, 12);
  return list.length ? `<ul class="feed">${list.map(x => `<li><span class="ptag ${esc(x.cat)}">${esc(FEED_TAG[x.cat] || x.cat)}</span><div>${out(esc(x.t), x.u)}<small>${esc(x.s)} · ${when(x.d)}${x.pts ? ` · ${x.pts} puan` : ""}</small></div></li>`).join("")}</ul>` : `<p class="src">Bu kategoride son 14 günde kayıt yok.</p>`;
}
function liveFeedBox(G) {
  const sub = G && G.updated ? `Otomatik günlük akış · son tarama ${when(G.updated)}` : "Otomatik günlük akış";
  return fig(sub,
    `<div class="pick" role="group" aria-label="Akışı süz">${FEED_FILTERS.map(([k, t], i) => `<button type="button" data-ff="${k}" aria-pressed="${!i}">${t}</button>`).join("")}</div>
     <div id="feed-list" aria-live="polite">${renderFeed("all")}</div>`,
    `<p class="src">Google Haberler (TR ve dünya) ile Hacker News'tan her sabah otomatik taranır. Başlıklar özgün kaynaklarındandır; Skadi içeriği değiştirmez.</p>`);
}

// Dış gömme yok: paylaşımlar özet ve bağlantıyla gösterilir, site çevrimdışı da tam açılır.
function wakeEmbeds() {}
function detailClick(e) {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.f) { const g = b.closest(".fig"); g.querySelectorAll("[data-f]").forEach(x => x.setAttribute("aria-pressed", x === b)); g.querySelector(".fview").innerHTML = fieldView(b.dataset.f); }
  if (b.dataset.pf) { const g = b.closest(".pick"); g.querySelectorAll("[data-pf]").forEach(x => x.setAttribute("aria-pressed", x === b)); document.getElementById("post-list").innerHTML = renderPosts(b.dataset.pf); }
  if (b.dataset.ff) { const g = b.closest(".pick"); g.querySelectorAll("[data-ff]").forEach(x => x.setAttribute("aria-pressed", x === b)); document.getElementById("feed-list").innerHTML = renderFeed(b.dataset.ff); }
  if (b.dataset.to) document.getElementById("d-" + b.dataset.to).scrollIntoView({ behavior: document.documentElement.dataset.motion === "off" ? "auto" : "smooth" });
}

/* ---------- bölüm portalı ---------- */
// Portal kimliği "bolum-<id>". Rakamların hepsi ilan verisinden, BLS'den ya da DEPT_INFO'daki kaynaklardan gelir.
const LEVEL_NAMES = [["staj", "Staj"], ["giriş", "Giriş seviyesi"], ["belirtilmemiş", "Seviye yazmıyor"], ["kıdemli", "Kıdemli ve yönetici"]];
function deptPortal(d) {
  const info = DEPT_INFO[d.id] || {}, OZ = window.SKADI_OZET;
  // Bu bölüme özgü meslekler, bölümden geçiş sırasıyla; her biri için "neden" ve canlı ilan verisi.
  const outlook = k => typeof WEF27 !== "undefined" && WEF27[k] ? `Dünya beklentisi <b>${WEF27[k][0] > 0 ? "+%" : "−%"}${Math.abs(WEF27[k][0])}</b> (WEF)` : `ABD büyüme <b>+%${ROLES[k].bls.g}</b>`;
  const roles = (info.roles || []).filter(([k]) => ROLES[k]).map(([k, why], i) => { const r = ROLES[k], ps = pool("dunya", k), jr = ps.filter(p => p.junior).length;
    return `<li class="dr"><a href="#m-${k}"><b>${i + 1}. ${r.t}</b><span>${r.e}</span></a><p class="dr-d"><b>Neden bu bölümden?</b> ${why}</p><p class="dr-m"><span><b>${nf(ps.length)}</b> dünya ilanı</span><span>${ps.length < SMALL ? "yeni mezun payı: az veri" : `<b>%${pct(jr, ps.length)}</b> staj / yeni mezun`}</span><span>${outlook(k)}</span><span>Türkiye'de <b>${pool("tr", k).length}</b> ilan</span></p></li>`; }).join("");
  const A = OZ && OZ.all;
  const levels = A ? hbars(LEVEL_NAMES.map(([k, t]) => [t, pct(A.seviye[k] || 0, OZ.n), k === "giriş" || k === "staj"])) : "";
  const years = A && A.deneyim.n ? hbars(Object.entries(A.deneyim.dagilim).map(([y, n]) => [y === "10" ? "10 yıl ve üstü" : `en az ${y} yıl`, pct(n, A.deneyim.n)])) : "";
  const arch = A ? `<p class="src">Kaynak: ${OZ.companies} şirketin bugün açık ${nf(OZ.n)} teknik ilanı, ${day(OZ.updated)}. Seviye başlıktan, deneyim ilanda yazan yıldan okunur.</p>` : "";
  const path = info.path ? `<ol class="dr-steps">${info.path.map(([t, x]) => `<li><b>${t}</b><p>${x}</p></li>`).join("")}</ol>` : "";
  const learn = info.learn ? `<ul class="dr-learn">${info.learn.map(x => `<li>${x}</li>`).join("")}</ul>` : "";
  const body = () => `${d.id === "bm" ? tiles([["%80,8", "Kayıtlı istihdam oranı (bölüm geneli)*"], ["11,2 ay", "İlk işi bulma süresi (ortalama)*"], ["%73,9", "Bütün lisans mezunlarında kayıtlı istihdam"], ["14,2 ay", "Bütün lisans mezunlarında ilk iş süresi"]]) + `<p class="src">* TÜİK 2025 bölüm genelini Tercih Rehberim aktarıyor (ikincil kaynak).</p>` + from("bolum") : ""}
    ${part("bolum", "Bu bölümde ne öğrenirsin?", `<p>${info.about || d.d}</p>${info.fits ? `<p><b>Kimler için uygun?</b> ${info.fits}</p>` : ""}`,
      fig("Başlıca dersler ve konular", learn, `<p class="src">Türkiye'deki lisans programlarında yaygın dersler; okula göre değişebilir.</p>`))}
    ${part("kim", "Hangi mesleklere yöneliyor?", `<p>${d.t} derslerinin en doğrudan hazırladığı teknik meslekler. Bu eşleştirme ders içeriğine göre ekibimizin değerlendirmesidir, ölçülmüş bir mezun dağılımı değildir. Her birinin yanında bu bölümün sana o meslekte neden avantaj sağladığı yazıyor.</p><p>Sayılar topladığımız açık ilanlardan, büyüme beklentisi Dünya Ekonomik Forumu'ndan (yoksa ABD BLS'den). Bir mesleğin adına dokunursan ayrıntılı sayfası açılır.</p>${info.diff ? `<p><b>Benzer bölümlerden farkı:</b> ${info.diff}</p>` : ""}`,
      roles ? fig("Bu bölümden açılan meslekler", `<ul class="dr-roles">${roles}</ul>`, own()) : "", true)}
    ${part("yol", "Nasıl ilerlersin?", `<p>Aşağıda sınıf sınıf önerilen adımlar ve bugünkü ilanların hangi seviyeyi aradığı var. Bu bir takvim değil; herkes kendi hızında ilerler.</p>`,
      (path ? fig("Sınıf sınıf yol haritası", path) : "") + (A ? `<div class="fig-row">${fig("Bugünkü ilanlar hangi seviyeyi arıyor?", levels, arch)}${years ? fig("Deneyim yılı yazan ilanlarda istenen en az deneyim", years, arch) : ""}</div>` : ""), true)}`;
  return { tab: "Bölümler", q: `${d.t} mezunları ne yapıyor?`, punch: d.d, parts: [["bolum", "Bu bölümde ne öğrenirsin?"], ["kim", "Hangi mesleklere yöneliyor?"], ["yol", "Nasıl ilerlersin?"]], body };
}
// Portalın açabildiği her şey: üç soru ve bölümler.
function portalInfo(id) {
  const Q = QUESTIONS.find(x => x.id === id); if (Q) return { ...Q, body: () => DETAILS[id]() };
  const d = DEPTS.find(x => "bolum-" + x.id === id); return d ? deptPortal(d) : null;
}
