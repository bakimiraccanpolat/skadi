// Portalın içinde görünen ayrıntılı veriler. İlan sayıları her açılışta data/postings.js'ten hesaplanır.
// Elle yazılan her rakamın kaynağı SRC içindedir; kaynaksız rakam eklemeyin.
const SRC = {
  tuik: ["TÜİK Yükseköğretim İstihdam Göstergeleri 2025", ALO],
  dunya: ["TÜİK 2025, Dünya Gazetesi", DUNYA],
  bolum: ["TÜİK 2025, Tercih Rehberim'in aktardığı bölüm geneli", "https://tercihrehberim.com/universite/istanbul-teknik-universitesi/bilgisayar-muhendisligi-105510608"],
  emin: ["Youthall anketi, BirGün", FACTS.emin.u],
  ilo: ["ILO 2024", FACTS.ilo.u],
  burning: ["Burning Glass Institute ve Girls Who Code, Fortune, 8 Aralık 2026", "https://fortune.com/2026/12/08/young-workers-ai-entry-level-software-jobs-bar-going-up-burning-glass-girls-who-code/"],
  stanford: ["Stanford araştırması, AI Weekly, 25 Ağustos 2026", "https://aiweekly.co/alerts/stanfords-brynjolfsson-study-entry-level-employment-in-ai-exposed-jobs-now-19"],
  so: ["Stack Overflow Geliştirici Anketi 2026", "https://survey.stackoverflow.co/2026/ai"],
  octo: ["GitHub Octoverse, 28 Ekim 2026", "https://blog.github.com/news-insights/octoverse/octoverse-commits-pushes-reach-new-highs-in-2026-as-developers-build-with-agents/"],
  otaku: ["Otaku Mantra, 17 Aralık 2026", "https://otakumantra.com/why-the-viral-ai-anime-trend-is-concerning/"],
};
const tr = (n, d = 1) => n.toLocaleString("tr", { maximumFractionDigits: d });
const out = (t, u) => `<a href="${link(u)}" target="_blank" rel="noopener">${t}</a>`;
const from = (...k) => `<p class="src">Kaynak: ${k.map(x => out(...SRC[x])).join("; ")}</p>`;
const own = () => `<p class="src">Kaynak: ${DATA.meta.companies} şirketten topladığımız ${pool("dunya").length} dünya ilanı, ${DATA.meta.updated.split("-").reverse().join(".")}. Teknoloji şirketleri ağırlıkta, bütün iş piyasasını göstermez.</p>`;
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
const tiles = list => `<dl class="tiles">${list.map(([n, t]) => `<div><dd>${n}</dd><dt>${t}</dt></div>`).join("")}</dl>`;
const matrix = (skills, fields) => `<div class="scroll" tabindex="0" role="region" aria-label="Alan ve beceri tablosu"><table class="heat"><thead><tr><th scope="col">Beceri</th>${fields.map(f => `<th scope="col">${FIELDS[f].name}</th>`).join("")}</tr></thead><tbody>${skills.map(s => `<tr><th scope="row">${esc(s)}</th>${fields.map(f => { const v = share(pool("dunya", f), s); return `<td style="--v:${v}%"${v > 55 ? ' class="dark"' : ""}>%${v}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div>`;
const part = (id, title, words, figs) => `<section class="part" id="d-${id}"><div class="words"><h2>${title}</h2>${words}</div><div class="figs">${figs}</div></section>`;

/* ---------- alan seçici ---------- */
const fieldView = f => { const ps = pool("dunya", f), j = ps.filter(p => p.junior), J = FIELDS[f];
  return `<p>${ps.length} ilan. ${j.length} tanesinin başlığında staj veya yeni mezun yazıyor.</p>${hbars(topSkills(ps).slice(0, 8).map(([s]) => [esc(s), share(ps, s)]))}
    <p><b>Bir saat dene:</b> ${J.trial}</p><p>Sonunda kendine sor: ${J.like}</p>${j.length ? `<p><b>Bu alandan bir ilan:</b> ${out(esc(j[0].title), j[0].url)} <span class="firm">${esc(j[0].company)}</span></p>` : ""}`; };
const fieldPick = f => `<div class="pick" role="group" aria-label="Alan seç">${CORE.map(k => `<button type="button" data-f="${k}" aria-pressed="${k === f}">${FIELDS[k].name}</button>`).join("")}</div><div class="fview" aria-live="polite">${fieldView(f)}</div>`;

const juniors = () => { const l = Object.keys(FIELDS).map(f => [FIELDS[f].name, pool("dunya", f).filter(p => p.junior).length]).sort((a, b) => b[1] - a[1]); return hbars(l, v => v, l[0][1]); };
const when = d => new Date(d + "T12:00").toLocaleDateString("tr", { day: "numeric", month: "long", year: "numeric" });

const DETAILS = {
  is: () => { const ps = pool("dunya"), j = ps.filter(p => p.junior), n = hasAI(ps), firms = [...new Map(j.filter(p => !/government|clearance|federal|phd/i.test(p.title)).map(p => [p.company, p])).values()].slice(0, 6);
    return tiles([["%80,8", "bilgisayar mühendisliği mezunlarının kayıtlı istihdam oranı"], ["11,2 ay", "bilgisayar mühendisliğinde ilk işi bulma süresi, ortalama"], ["%73,9", "bütün lisans mezunlarının kayıtlı istihdam oranı"], ["14,2 ay", "bütün lisans mezunlarında ilk işi bulma süresi"]]) + from("tuik", "bolum")
    + part("sans", "İş bulabilecek miyim?", `<p>Bilgisayar mühendisliği mezunlarının kayıtlı istihdam oranı, lisans ortalamasından yaklaşık 7 puan yüksek.</p><p>Genel tabloda ise küçük bir gerileme var: Lisans mezunlarının oranı 2023'ten bu yana düşüyor. Yani iş bulmanın zorlaştığı hissi yalnızca senin kafanda değil.</p><p class="src">Kayıtlı istihdam, sigortalı çalışmayı sayar. Yurt dışında çalışanlar ve yüksek lisans yapanlar farklı görünebilir.</p>`,
      fig("Kayıtlı istihdam oranı, lisans mezunları, 2025", hbars([["Sağlık ve refah", 84.5], ["Mühendislik, imalat, inşaat", 82.1], ["Bilgisayar mühendisliği", 80.8, 1], ["Bilişim ve iletişim", 76.7], ["Eğitim", 75.4], ["İş, yönetim, hukuk", 74.1], ["Bütün lisans mezunları", 73.9]]), from("tuik", "bolum"))
      + fig("Lisans mezunlarında dört yıllık değişim", trend([["2022", 75.1], ["2023", 75.6], ["2024", 75], ["2025", 73.9]], 72, 78, "2022 yüzde 75,1; 2023 yüzde 75,6; 2024 yüzde 75; 2025 yüzde 73,9"), `<p class="src">Dikey eksen %72'den başlıyor, değişim görünsün diye.</p>` + from("dunya", "tuik")))
    + part("sure", "Ne kadar beklerim?", `<p>Bilgisayar mühendisliğinde ortalama <b>11,2 ay</b>. İlk üç ayda iş bulamamak geride kaldığın anlamına gelmiyor.</p><p>Bu bir ortalama: Kimisi mezun olmadan buluyor, kimisi bir yılı geçiyor. Askerlik ya da yüksek lisans gibi nedenlerle iş aramaya geç başlayanlar da süreyi uzatıyor olabilir.</p><p>TÜİK'in kazanç gruplarında bilgisayar mühendisliği <b>“çok yüksek”</b> grubunda.</p>`,
      fig("Mezuniyetten ilk işe kadar geçen süre", hbars([["Sağlık ve refah", 9], ["Bilgisayar mühendisliği", 11.2, 1], ["Bilişim ve iletişim", 11.4], ["Mühendislik, imalat, inşaat", 11.6], ["Eğitim", 12.9], ["Hizmetler", 13.4], ["Bütün lisans mezunları", 14.2], ["İş, yönetim, hukuk", 18.3]], v => tr(v) + " ay", 18.3), from("tuik", "dunya", "bolum")))
    + part("uyum", "Kendi alanımda mı çalışırım?", `<p>Ücretli çalışan lisans mezunlarının yarısından biraz fazlası eğitimine uygun bir işte. Diğerleri başka bir yola geçmiş.</p><p>Bunu iki türlü okuyabilirsin: Alanında kalmak garanti değil, ama bölümün seni tek bir mesleğe de kilitlemiyor.</p>`,
      fig("Ücretli çalışan 100 mezundan 57'si kendi alanında", crowd(57, "100 kişiden 57'si dolu"), `<p>Oran <b>%56,7</b>. En uyumlu alan <b>%80,4</b> ile sağlık ve refah.</p>` + from("tuik")))
    + part("geri", "Herkes benden ileride mi?", `<p>Öğrencilerin neredeyse yarısı altı ay içinde iş bulacağından emin değil. Yanında oturan da aynı şeyi düşünüyor olabilir, yalnızca söylemiyordur.</p><p>İnsanlar başardıklarını paylaşır, reddedildikleri başvuruyu paylaşmaz.</p>`,
      fig("6 ayda iş bulacağından emin olmayan öğrenciler", crowd(47, "100 öğrenciden 47'si dolu"), `<p>Oran <b>%46,6</b>.</p>` + from("emin")))
    + part("yz", "Yapay zekâ işimi elimden alacak mı?", `<p>Dürüst cevap: Giriş kapısı daralıyor, ama meslek bitmiyor.</p><p>ABD'de yazılımcı ilanları içinde en çok iki yıl deneyim isteyenlerin payı dört yılda düştü, on yıl ve üstü isteyenlerin payı arttı. Aynı rapora göre toplam yazılımcı istihdamı 2023'ten beri büyümeye devam ediyor.</p><p>Giriş seviyesi ilanlarda problem çözme ve iletişim gibi becerilerin geçişi <b>%18 arttı</b>, belirli araç adlarının geçişi <b>%11 azaldı</b>. Araç ezberlemek yerine problem çözdüğünü göstermek daha değerli hâle geliyor.</p><p>Stanford'un araştırmasında ise yapay zekâdan en çok etkilenen mesleklerde 22-25 yaş istihdamı, daha az etkilenen mesleklerdeki yaşıtlarının <b>%19</b> gerisinde. Önceki sürümde bu fark %13'tü.</p><p class="src">Bunlar ABD verisi. Türkiye için aynı ölçümü bulamadık.</p>${from("burning", "stanford")}`,
      fig("ABD'deki yazılımcı ilanlarında istenen deneyim", pairs([["En çok 2 yıl deneyim", 19.3, 14.1], ["10 yıl ve üstü deneyim", 10.7, 15.9]], ["2022 başı", "2026 başı"], P, 20), from("burning"))
      + fig("En az bir yapay zekâ becerisi isteyen ilanlar", hbars([["Bütün ilanlar", n, 1], ...Object.keys(FIELDS).map(f => [FIELDS[f].name, pool("dunya", f)]).filter(x => x[1].length >= SMALL).map(([a, b]) => [a, hasAI(b)]).sort((a, b) => b[1] - a[1])]), own()))
    + part("yurtdisi", "Yurt dışında şansım var mı?", `<p>Topladığımız ${ps.length} dünya ilanının <b>${j.length}</b> tanesinin başlığında staj veya yeni mezun yazıyor. Yani yeni başlayana açık kapı var.</p><p>Vize ve dil koşullarını ölçmedik. Bazı ilanlar yalnızca o ülkede çalışma izni olanları alıyor, başvurmadan önce mutlaka bak.</p>`,
      fig("Staj ve yeni mezun ilanlarının alanlara dağılımı", juniors(), own())
      + fig("Gerçek ilanlardan örnekler", `<ul class="jobs">${firms.map(p => `<li>${out(esc(p.title), p.url)} <span>${esc(p.company)}</span></li>`).join("")}</ul>`)); },

  yol: () => { const ps = pool("dunya"), j = ps.filter(p => p.junior), top = topSkills(ps), one = top[0][0], w = ps.filter(p => p.skills.includes(one)), least = Math.min(...CORE.map(f => share(pool("dunya", f), "Python")));
    return tiles([[ps.length, "incelediğimiz dünya ilanı"], ["%" + share(ps, one), `${esc(one)} isteyen ilanlar`], [j.length, "staj veya yeni mezun ilanı"], ["%" + share(j, one), `staj ve yeni mezun ilanlarında ${esc(one)}`]]) + own()
    + part("alan", "Yazılım mı, siber güvenlik mi, yapay zekâ mı?", `<p>Önce ortak noktaya bak: Python, beş alanın hepsinde ilanların en az <b>%${least}</b> kadarında geçiyor. Onunla başlarsan hiçbir kapıyı kapatmış olmazsın.</p><p>Sonra alanına göre ayrışıyor: Güvenlikte bulut ve olay müdahalesi, veride SQL ve istatistik, altyapıda Kubernetes öne çıkıyor.</p>`,
      fig("Hangi beceri hangi alanda ne kadar isteniyor?", matrix(["Python", "SQL", "Go", "Java", "TypeScript", "AWS", "Kubernetes", "Makine öğrenmesi", "LLM", "Linux"].filter(s => s in DATA.skills), CORE), `<p class="src">Renk açıldıkça daha çok isteniyor.</p>` + own())
      + fig("Bir alan seç, içine bak", fieldPick("web"), `<p class="src">Siber güvenlik, veri ve altyapıda ilan sayısı az, oranlar kaba bir fikir verir.</p>`))
    + part("ders", "Üniversitede öğrendiklerim yeterli mi?", `<p>Derslerde gördüğün programlama ve veritabanı, ilanlarda gerçekten karşına çıkıyor. Temel boşa gitmiyor.</p><p>Eksik kalan kısım çoğunlukla derste az görülenler: bulut, konteyner, sürekli teslim. Hepsini bilmen beklenmiyor, bir projende birini denemen yeter.</p>`,
      fig("Bütün ilanlar ile staj ve yeni mezun ilanları", pairs(["Python", "Java", "SQL", "C++", "Git", "Linux", "AWS", "Kubernetes", "Docker", "CI/CD"].filter(s => s in DATA.skills).map(s => [s, share(ps, s), share(j, s)]), ["Bütün ilanlar", "Staj ve yeni mezun"]), own()))
    + part("teknoloji", "Hangi teknolojiyi öğrenmeye başlamalıyım?", `<p>İlanlarda en çok geçen <b>${esc(one)}</b>. GitHub'da ise en çok kullanılan dil <b>TypeScript</b>, ikinci Python, üçüncü JavaScript.</p><p>Bu yüzden iki makul başlangıç var: Veri ve yapay zekâya yakınsan Python, ekranda bir şey görmek istiyorsan JavaScript ve ardından TypeScript. Bir tanesini seç, küçük bir proje bitirecek kadar kal.</p>`,
      fig("İlanlarda en çok geçen 12 beceri", hbars(top.slice(0, 12).map(([s], i) => [esc(s), share(ps, s), !i])), own())
      + fig(`${esc(one)} isteyen ilanlar yanında ne istiyor?`, hbars(topSkills(w).filter(x => x[0] !== one).slice(0, 6).map(([s]) => [esc(s), share(w, s)])), own())
      + fig("GitHub'da bir yılda eklenen aylık geliştirici", hbars([["TypeScript", 3.62, 1], ["Python", 3.23], ["JavaScript", 1.82]], v => tr(v, 2) + " milyon", 3.62), from("octo")))
    + part("sinif", "İkinci sınıftaysam ne yapmalıyım?", `<p>Geç kalmadın. Denemek için en rahat zaman bu, çünkü yanlış seçmenin bedeli çok küçük.</p><p>Yanda dört basamak var. Bu bizim önerimiz, kesin bir kural değil.</p>`,
      fig("Dört basamak", `<ol class="path"><li><b>Bu hafta</b>Merak ettiğin bir konuyu bir saat dene.</li><li><b>Bu dönem</b>Küçük bir proje bitir, GitHub'a koy.</li><li><b>Yazın</b>Staj ara ya da bir topluluğun projesine katıl.</li><li><b>Üçüncü sınıfta</b>Sevdiğin şeyde biraz derinleş.</li></ol>`)
      + fig(`Staj ve yeni mezun ilanlarının istedikleri (${j.length} ilan)`, hbars(topSkills(j).slice(0, 8).map(([s], i) => [esc(s), share(j, s), !i])), own())); },

  gundem: () => `<p class="src">Son güncelleme: ${when(NEWS_DATE)}. Paylaşımlar X'ten, videolar YouTube'dan yüklenir.</p>`
    + part("haber", "Son gelişmeler", `<p>Yazılım ve yapay zekâ tarafında son üç ayın öne çıkanları. Her birinin kaynağı altında.</p>`,
      `<ol class="news">${NEWS.map(n => `<li><time datetime="${n.d}">${when(n.d)}</time><h3>${n.t}</h3><p>${n.x}</p><p class="why"><b>Neden önemli?</b> ${n.w}</p><p class="src">Kaynak: ${out(n.s, n.u)}</p></li>`).join("")}</ol>`)
    + part("rakam", "Yazılımcılar yapay zekâyı nasıl kullanıyor?", `<p>GitHub'a göre geliştiriciler eylülde çekme isteklerinin <b>%40'tan fazlasını</b> bir ajanla başlattı. Mart ayında bu oran %17'ydi.</p><p>Kullanım yüksek, güven ise koşullu: Stack Overflow anketine katılanların <b>%48'i</b> yapay zekâya, cevabı kolayca doğrulayabildiğinde güveniyor.</p><p class="src">Stack Overflow anketi gönüllü katılıma dayanır, bütün yazılımcıları temsil etmeyebilir.</p>`,
      fig("Bir ajanla başlatılan çekme istekleri, 2026", hbars([["Mart", 17], ["Eylül", 40, 1]], v => v === 40 ? "%40+" : P(v), 50), from("octo"))
      + fig("Yapay zekâyla günde geçirilen süre", hbars([["4 saatten fazla", 30.9, 1], ["2-4 saat", 24.1], ["1-2 saat", 25.3], ["Her gün, 1 saatten az", 12.2], ["Her gün değil", 7], ["Hiç", .5]], P, 35), from("so"))
      + fig("En çok hangi işte kullanıyorlar?", hbars([["Bildiği alanda kod üretme", 69.3, 1], ["Hata ayıklama, düzenleme", 63.8], ["Teknik soruya cevap", 59.4], ["Test yazma", 58.1], ["Bilmediği alanda kod üretme", 56]]), from("so"))
      + fig("GitHub'daki geliştirici sayısı, eylül 2026", hbars([["ABD", 38.3], ["Hindistan", 32], ["Çin", 12.4], ["Brezilya", 10.2], ["Japonya", 7.15], ["Birleşik Krallık", 6.47], ["Endonezya", 6.34], ["Almanya", 6.3], ["Rusya", 5.07], ["Fransa", 4.75]], v => tr(v, 2) + " milyon", 38.3), `<p class="src">Raporun ilk on listesi. Türkiye bu listede yok.</p>` + from("octo")))
    + part("paylasim", "Alanın içinden sesler", `<p>Bunlar paylaşımların kendisi, ekran görüntüsü değil. Üstlerindeki Türkçe özetler bize ait.</p>`,
      `<div class="posts">${POSTS.map(postCard).join("")}</div>`)
    + part("anime", "Yapay zekâyla anime dövüşleri", `<p>Aralık ayında sosyal medya, yapay zekâyla yapılmış anime sahneleriyle doldu. <b>Higgsfield</b> bu sahnelerin üretildiği platform, arkasındaki model ise <b>Kling 4.5</b>.</p><p>Model tek seferde 45 saniyeye kadar, birden çok plandan oluşan sahne üretebiliyor. Higgsfield da gerçekçi görüntülerde ve uzun tek çekimlerde hâlâ zayıf olduğunu yazıyor.</p><p><b>Tartışmalı tarafı da var.</b> Otaku Mantra'nın incelemesine göre örneklerin birçoğu var olan animelerin karakterlerini kullanıyor ve bazı hesaplar modeli birbirine çok benzeyen cümlelerle tanıtıyor. Emeğin kime ait olduğu sorusu açık.</p>${from("otaku")}<p class="src">Videolar sahiplerine aittir. Eğitim ve tanıtım içerirler, reklam bağlantıları olabilir.</p>`,
      `<div class="clips">${CLIPS.map(c => `<figure class="clip"><button type="button" data-yt="${c.yt}" aria-label="Oynat: ${c.t}"><img src="https://i.ytimg.com/vi/${c.yt}/hqdefault.jpg" alt="" loading="lazy"><i aria-hidden="true"></i></button><figcaption>${c.t}<span>${out(c.by + ", YouTube", "https://www.youtube.com/watch?v=" + c.yt)}</span></figcaption></figure>`).join("")}</div><div class="posts">${ANIME_POSTS.map(postCard).join("")}</div>`),
};
function postCard(p) { return `<article class="post"><p><b>${p.who}</b> <span>${p.role}</span></p><p>${p.gist}</p><div class="tweet" data-tweet="${p.id}"><p>${out("Paylaşımı X'te aç", `https://x.com/${p.at}/status/${p.id}`)}</p></div></article>`; }

/* ---------- gömülü içerik: yalnızca görünmeye yaklaşınca yüklenir ---------- */
let xLib;
const loadX = () => xLib ||= new Promise((ok, no) => { const s = document.createElement("script"); s.src = "https://platform.twitter.com/widgets.js"; s.async = true; s.onload = () => window.twttr ? twttr.ready(ok) : no(); s.onerror = no; document.head.append(s); });
function wakeEmbeds(box) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; const el = e.target; io.unobserve(el);
    // Yüklenmezse bağlantı yerinde kalır.
    loadX().then(t => { const spot = document.createElement("div"); el.append(spot); return t.widgets.createTweet(el.dataset.tweet, spot, { theme: "dark", dnt: true, lang: "tr", align: "center" }); }).then(ok => { if (ok) el.firstElementChild.remove(); }).catch(() => { xLib = null; });
  }), { root: box, rootMargin: "500px" });
  box.querySelectorAll("[data-tweet]").forEach(el => io.observe(el));
}
function detailClick(e) {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.f) { const g = b.closest(".fig"); g.querySelectorAll("[data-f]").forEach(x => x.setAttribute("aria-pressed", x === b)); g.querySelector(".fview").innerHTML = fieldView(b.dataset.f); }
  if (b.dataset.yt) { const f = document.createElement("iframe"); f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0`; f.title = b.getAttribute("aria-label").replace("Oynat: ", ""); f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.referrerPolicy = "strict-origin-when-cross-origin"; f.was = b; document.querySelectorAll(".clip iframe").forEach(x => x.replaceWith(x.was)); b.replaceWith(f); f.focus(); }
  if (b.dataset.to) document.getElementById("d-" + b.dataset.to).scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
}
