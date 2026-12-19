const DATA = window.PUSULA_DATA || null;
const SMALL = 30;        // bundan az ilanda yüzde göstermiyoruz
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const link = u => /^https:\/\//.test(u) ? esc(u) : "#";

/* ---------- hesap ---------- */
const pool = (region, field) => DATA.items.filter(p => p.region === region && (!field || p.field === field));
// Bir ilanın istediği becerilerden kaçını biliyorsun; "yakınlık" bunun bütün ilanlardaki ortalamasıdır.
const known = (p, have) => p.skills.filter(s => have.has(s)).length;
const closeness = (ps, have) => ps.length ? 100 * ps.reduce((t, p) => t + known(p, have) / p.skills.length, 0) / ps.length : 0;
const pct = (a, b) => b ? Math.round(100 * a / b) : 0;

function topSkills(ps) {
  const c = {};
  ps.forEach(p => p.skills.forEach(s => c[s] = (c[s] || 0) + 1));
  return Object.entries(c).sort((a, b) => b[1] - a[1]);
}

// Her eksik becerinin yakınlığa katkısı (puan), büyükten küçüğe. Katkılar birbirinden bağımsız
// toplandığı için ilk k beceri, k becerilik bütün seçenekler arasında kesin en iyisidir.
function gains(ps, have) {
  const g = {};
  ps.forEach(p => p.skills.forEach(s => { if (!have.has(s)) g[s] = (g[s] || 0) + 100 / p.skills.length / ps.length; }));
  return Object.entries(g).sort((a, b) => b[1] - a[1]);
}

// Yolları yakınlığa göre sıralar; ilanı az olan alanlar sona kalır.
const rank = have => Object.keys(FIELDS).map(f => { const ps = pool("dunya", f); return { f, n: ps.length, r: Math.round(closeness(ps, have)) }; })
  .sort((a, b) => (b.n >= SMALL) - (a.n >= SMALL) || b.r - a.r);

/* ---------- durum: yalnızca bu cihazda ---------- */
const blank = { worry: null, before: null, after: null, trial: null, skills: [], field: null, region: "dunya" };
let state = { ...blank };
try { state = { ...blank, ...JSON.parse(localStorage.getItem("pusula") || "{}") }; } catch { /* bozuk kayıt */ }
const save = () => { try { localStorage.setItem("pusula", JSON.stringify(state)); } catch { /* gizli mod */ } };

/* ---------- parçalar ---------- */
const steps = n => `<ol class="steps" aria-label="İlerleme">${["Kaygın", "Bir bakış", "Küçük bir adım"].map((t, i) =>
  `<li class="${i < n ? "done" : i === n ? "now" : ""}"${i === n ? ' aria-current="step"' : ""}>${t}</li>`).join("")}</ol>`;
const scale = (key, label) => `<fieldset class="scale"><legend>${label}</legend><div>${Array.from({ length: 10 }, (_, i) =>
  `<button type="button" data-scale="${key}" data-v="${i + 1}" aria-pressed="${state[key] === i + 1}">${i + 1}</button>`).join("")}</div><p><span>Hiç bilmiyorum</span><span>Çok net</span></p></fieldset>`;
const fact = k => { const f = FACTS[k]; return `<p class="fact"><b>${f.n}</b> ${f.t}. <a href="${f.u}" target="_blank" rel="noopener">${f.s}</a></p>`; };

/* ---------- açılır pencere ---------- */
const pop = $("#pop");
function popup(title, body) { $("#pop-t").textContent = title; $("#pop-b").innerHTML = body; if (!pop.open) pop.showModal(); pop.scrollTop = 0; }
pop.addEventListener("click", e => {
  const r = pop.getBoundingClientRect(), out = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  if (e.target.closest(".x") || (e.target === pop && out)) pop.close();
});
function skillPopup(s) {
  const have = new Set(state.skills), f = state.field || rank(have)[0].f, ps = pool("dunya", f), hit = ps.filter(p => p.skills.includes(s));
  const gain = (gains(ps, have).find(x => x[0] === s) || [0, 0])[1];
  popup(s, `<p>${FIELDS[f].name} alanındaki ${ps.length} ilanın <b>${hit.length}</b> tanesinde geçiyor.</p>
    <p>${have.has(s) ? "Bunu zaten biliyorsun." : `Öğrenirsen bu alana yakınlığın yaklaşık <b>${gain.toLocaleString("tr", { maximumFractionDigits: 1 })} puan</b> artar.`}</p>
    <h3>İsteyen ilanlardan örnekler</h3><ul class="jobs">${hit.slice().sort((a, b) => b.junior - a.junior).slice(0, 4).map(p => `<li><a href="${link(p.url)}" target="_blank" rel="noopener">${esc(p.title)}</a> <span>${esc(p.company)}</span></li>`).join("")}</ul>`);
}
const POPS = {
  yuzde: ["Bu yüzde ne demek?", "<p>O alandaki her ilanın istediği becerilerden kaçını bildiğine bakıp ortalamasını alıyoruz.</p><p>İşe alınma ihtimalin <b>değil</b>. İlanlar çoğu zaman birbirinin yerine geçen becerileri birlikte sayar: “Python, Java veya Go” gibi. Bu yüzden kimseden %100 beklenmez.</p>"],
};

const voice = k => { if (!SHOW_SPEAKERS) return ""; const v = VOICES[k]; return `<div class="voice"><img src="${commons(PHOTOS[k].file, 500)}" alt="${PHOTOS[k].alt}" loading="lazy"><div><p>${v.gist}</p><p class="by"><b>${v.who}</b>Görüşünün özeti. <a href="${v.url}" target="_blank" rel="noopener">${v.src}</a></p></div></div>`; };
const worryBody = w => `<p class="said">“${w.say}”</p><h1>${w.ask}</h1><p class="lead">${w.answer}</p>
    ${(w.voices || []).map(voice).join("")}
    <div class="facts">${w.facts.map(fact).join("")}</div>`;

// Sorulardaki sayılar her açılışta toplanan ilanlardan hesaplanır.
const share = (ps, s) => pct(ps.filter(p => p.skills.includes(s)).length, ps.length);
const meter = (name, n) => `<li><span>${name}</span><i><u style="width:${n}%"></u></i><b>%${n}</b></li>`;
const CORE = ["web", "guvenlik", "ai", "veri", "devops"];
const card = (title, html, cls = "") => `<section class="dcard ${cls}"><h2>${title}</h2>${html}</section>`;
const src = k => `<p class="src">Kaynak: <a href="${FACTS[k].u}" target="_blank" rel="noopener">${FACTS[k].s}</a></p>`;
const crowd = (n, label) => `<div class="crowd" role="img" aria-label="${label}">${Array.from({ length: 100 }, (_, i) => `<i${i < n ? ' class="on"' : ""} style="--i:${i}"></i>`).join("")}</div>`;
const big = k => `<p class="big"><b>${FACTS[k].n}</b> ${FACTS[k].t}</p>`;
const meters = list => `<ul class="meters">${list.join("")}</ul>`;
const count = (name, n, max) => `<li><span>${name}</span><i><u style="width:${pct(n, max)}%"></u></i><b>${n}</b></li>`;
const origin = () => `<p class="src">Kaynak: ${DATA.meta.companies} şirketten topladığımız ${pool("dunya").length} dünya ilanı, ${DATA.meta.updated.split("-").reverse().join(".")}. Teknoloji şirketleri ağırlıkta, bütün iş piyasasını göstermez.</p>`;
const juniorByField = () => { const l = Object.keys(FIELDS).map(f => [FIELDS[f].name, pool("dunya", f).filter(p => p.junior).length]).sort((a, b) => b[1] - a[1]); return meters(l.map(([n, c]) => count(n, c, l[0][1]))); };
const withAI = ps => pct(ps.filter(p => p.skills.some(s => DATA.skills[s] === "Yapay zekâ")).length, ps.length);

// Portalın içinde görünen ayrıntılar. Her sorunun kendi verisi var.
const DETAILS = {
  is: () => `<div class="deck">${card("100 mezundan 74'ü kayıtlı bir işte", crowd(74, "100 kişiden 74'ü dolu") + big("istihdam") + src("istihdam"))}
    ${card("İlk iş ortalama bir yıldan uzun sürüyor", `<div class="months" role="img" aria-label="14,2 ay">${Array.from({ length: 15 }, (_, i) => `<i style="--i:${i * 5};--f:${i < 14 ? 1 : .2}"><em>${i + 1}</em></i>`).join("")}</div>` + big("sure") + src("sure"))}
    ${card("Herkes kendi alanında çalışmıyor", crowd(57, "100 kişiden 57'si dolu") + big("uyum") + src("uyum"))}
    ${card("Staj ve yeni mezun ilanları nerede?", juniorByField() + origin())}</div>`,
  alan: () => `<div class="deck">${CORE.map(f => { const ps = pool("dunya", f); return card(FIELDS[f].name, `<p>${ps.length} ilan, ${ps.filter(p => p.junior).length} tanesi staj veya yeni mezun.</p>${meters(topSkills(ps).slice(0, 5).map(([s]) => meter(esc(s), share(ps, s))))}<p class="try"><b>Bir saat dene:</b> ${FIELDS[f].trial}</p>`); }).join("")}
    ${card("Beşinin ortak zemini: Python", `<p>Hangi alanı seçersen seç, ilanların en az %${Math.min(...CORE.map(f => share(pool("dunya", f), "Python")))} kadarında karşına çıkıyor.</p>${meters(CORE.map(f => meter(FIELDS[f].name, share(pool("dunya", f), "Python"))))}${origin()}`, "hi")}</div>`,
  ders: () => { const ps = pool("dunya"), j = ps.filter(p => p.junior); return `<div class="deck">${card("Derste gördüklerin ilanlarda da var", meters([["Programlama (Python)", "Python"], ["Veritabanı (SQL)", "SQL"], ["İşletim sistemi (Linux)", "Linux"], ["Sürüm kontrolü (Git)", "Git"]].map(([n, s]) => meter(n, share(ps, s)))) + `<p class="src">Ders içerikleri üniversiteye göre değişir.</p>`)}
    ${card(`Staj ve yeni mezun ilanları en çok ne istiyor?`, `<p>Başlığında staj veya yeni mezun yazan ${j.length} ilan:</p>` + meters(topSkills(j).slice(0, 6).map(([s]) => meter(esc(s), share(j, s)))))}
    ${card("Derslerin yanında karşına çıkabilecekler", meters(["Kubernetes", "AWS", "Docker", "CI/CD"].map(s => meter(s, share(ps, s)))) + `<p>Hepsini bilmen beklenmiyor. Bir projende birini denemen yeter.</p>${origin()}`)}</div>`; },
  geri: () => `<div class="deck">${card("Emin olmayan tek kişi sen değilsin", crowd(47, "100 öğrenciden 47'si dolu") + big("emin") + src("emin"), "wide")}
    ${card("Bu kaygı yalnızca burada değil", `<div class="trio" role="img" aria-label="3 gençten 2'si"><i class="on"></i><i class="on"></i><i></i></div>` + big("ilo") + src("ilo"))}</div>`,
  yz: () => { const ps = pool("dunya"), n = withAI(ps); return `<div class="deck">${card("İlanların yarısından fazlasında yapay zekâ becerisi geçmiyor", crowd(n, `100 ilandan ${n} tanesi dolu`) + `<p class="big"><b>%${n}</b> en az bir yapay zekâ becerisi isteyen ilanlar</p>${origin()}`)}
    ${card("Hangi alanda ne kadar geçiyor?", meters(Object.keys(FIELDS).map(f => [FIELDS[f].name, pool("dunya", f)]).filter(x => x[1].length >= SMALL).map(([a, b]) => [a, withAI(b)]).sort((a, b) => b[1] - a[1]).map(x => meter(...x))) + `<p>Yani yalnızca yapay zekâ alanında değil, diğer alanlarda da soruluyor. Biraz tanımak işine yarar.</p>`)}
    ${card("Endişelenen çok", `<div class="trio" role="img" aria-label="3 gençten 2'si"><i class="on"></i><i class="on"></i><i></i></div>` + big("ilo") + src("ilo"))}</div>${(QUESTIONS.find(q => q.id === "yz").voices || []).map(voice).join("")}`; },
  teknoloji: () => { const ps = pool("dunya"), top = topSkills(ps), one = top[0][0], w = ps.filter(p => p.skills.includes(one)); return `<div class="deck">${card("İlanlarda en çok geçenler", meters(top.slice(0, 8).map(([s]) => meter(esc(s), share(ps, s)))) + origin(), "wide")}
    ${card(`${esc(one)} yanında ne isteniyor?`, meters(topSkills(w).slice(1, 6).map(([s]) => meter(esc(s), share(w, s)))))}
    ${card("Tek bir yerden başla", `<p>${FIELDS.web.trial}</p><p class="src">En çok geçen, senin için en doğrusu demek değil.</p>`, "hi")}</div>`; },
  sinif: () => { const j = pool("dunya").filter(p => p.junior); return `<div class="deck">${card("Önündeki dört basamak", QUESTIONS.find(q => q.id === "sinif").more, "wide")}
    ${card("Staj ilanları en çok bunları istiyor", `<p>Staj veya yeni mezun yazan ${j.length} ilana göre. Birini seçmen yeter.</p>` + meters(topSkills(j).slice(0, 5).map(([s]) => meter(esc(s), share(j, s)))) + origin())}
    ${card("Bu hafta bir saatin varsa", `<ul class="road">${["web", "guvenlik", "ai"].map(f => `<li><b>${FIELDS[f].name}:</b> ${FIELDS[f].trial}</li>`).join("")}</ul>`, "hi")}</div>`; },
  yurtdisi: () => { const ps = pool("dunya"), j = ps.filter(p => p.junior), firms = [...new Map(j.filter(p => !/government|clearance|federal/i.test(p.title)).map(p => [p.company, p])).values()].slice(0, 6); return `<div class="deck">${card("Yeni başlayana açık ilanlar", crowd(pct(j.length, ps.length), `100 ilandan ${pct(j.length, ps.length)} tanesi dolu`) + `<p class="big"><b>${j.length}</b> ilanın başlığında staj veya yeni mezun yazıyor, toplam ${ps.length} ilandan</p>${origin()}`)}
    ${card("Hangi alanlarda?", juniorByField() + `<p>Vize ve dil koşullarını ölçmedik. Başvurmadan önce ilanda mutlaka bak.</p>`)}
    ${card("Gerçek ilanlardan örnekler", `<ul class="jobs">${firms.map(p => `<li><a href="${link(p.url)}" target="_blank" rel="noopener">${esc(p.title)}</a> <span>${esc(p.company)}</span></li>`).join("")}</ul>`)}</div>`; },
};
const others = (title, items, now) => `<section class="extra"><h2>${title}</h2><ul class="more">${items.filter(x => x[1] !== now).map(([l, v]) => `<li><a href="#${v}">${l}</a></li>`).join("")}</ul></section>`;

const views = {
  ana() {
    const scene = (k, n) => { const v = VOICES[k], p = PHOTOS[k];
      return `<article class="slide${n ? "" : " on"}" data-slide="${k}" style="--bg:var(--s${n + 1})"${n ? " inert" : ""}>
        <figure><blockquote><h2 data-t="${k}-soz">“${v.quote}”</h2></blockquote>
        <figcaption><b data-t="${k}-ad">${v.who}</b><p data-t="${k}-unvan">${v.role}</p><p data-t="${k}-yer">${v.where}. <a href="${v.url}" target="_blank" rel="noopener">${v.src}</a></p></figcaption></figure>
        <div class="pic"><img src="${commons(p.file, 1280)}" alt="${p.alt}" style="object-position:${p.at}" loading="lazy"><small><a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(p.file)}" target="_blank" rel="noopener">${p.by}, 2024 Nobel konferansı</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.tr" target="_blank" rel="noopener">CC BY-SA 4.0</a></small></div></article>`; };
    const slides = `<section class="slides" aria-roledescription="kayan sahneler" aria-label="Geleceği konuşanlar">${["acemoglu", "hinton"].map(scene).join("")}
      <div class="ctrl" data-noedit><button type="button" data-pause aria-label="Geçişi durdur">❚❚</button><button type="button" data-next aria-label="Sonraki sahne">→</button></div></section>`;
    const panel = (q, i) => `<section class="panel${i % 2 ? " flip" : ""}" id="s-${q.id}" data-enter="${q.id}" aria-labelledby="h-${q.id}"><div class="ptab"><b>${i + 1}</b><h2 id="h-${q.id}" data-t="s-${q.id}-soru">${q.q}</h2></div>
      <div class="pbody"><div class="art">${SCENES[q.id]}</div><div class="txt"><p class="punch" data-t="s-${q.id}-vurgu">${q.punch}</p><p data-t="s-${q.id}-metin">${q.text}</p>
      <a class="enter" href="#v-${q.id}" data-enter="${q.id}">İçeri gir</a></div></div></section>`;
    return `<section class="hero"><div class="htext"><h1 data-t="acilis">${HERO.title}</h1><p data-t="acilis-alt">${HERO.sub}</p></div></section>
      <nav class="strip" aria-label="Sorular">${QUESTIONS.map(q => `<a href="#s-${q.id}">${q.tab}</a>`).join("")}</nav>
      ${QUESTIONS.map((q, i) => panel(q, i) + (q.id === "yz" && SHOW_SPEAKERS ? slides : "")).join("")}`;
  },  kaygi() {
    return `${steps(0)}<h1>Seni en çok ne kaygılandırıyor?</h1>
    <p class="lead">Sana en yakın cümleyi seç. Birlikte biraz daha yakından bakalım.</p>
    <div class="worries">${WORRIES.map(w => `<button type="button" data-worry="${w.id}" aria-pressed="${state.worry === w.id}"><span class="say">${w.say}</span><span class="ask">${w.ask}</span></button>`).join("")}</div>
    ${scale("before", "Bir sonraki adımını ne kadar net görüyorsun?")}
    <button class="go" data-go="bakis" ${state.worry && state.before ? "" : "disabled"}>Devam et</button>`;
  },
  bakis() {
    return `${steps(1)}${worryBody(WORRIES.find(x => x.id === state.worry))}
    <button class="go" data-go="dene">Küçük bir adım at</button>`;
  },  dene() {
    const F = FIELDS[state.trial];
    return `${steps(2)}<h1>Bir saatliğine neyi merak edersin?</h1><p class="lead">Seçtiğin şey bir kariyer kararı değil. Yalnızca bir saat.</p>
    <div class="trials">${Object.entries(FIELDS).map(([k, x]) => `<button type="button" data-trial="${k}" aria-pressed="${state.trial === k}">${x.wonder}</button>`).join("")}</div>
    ${F ? `<section class="card"><p>${F.trial}</p><p class="q">Sonunda kendine sor: ${F.like}</p></section>
    ${scale("after", "Şimdi bir sonraki adımını ne kadar net görüyorsun?")}<p class="delta" aria-live="polite">${delta()}</p>` : ""}
    <section class="extra"><h2>Meraklısına</h2><p>Bildiklerinin hangi alanlara yakın olduğunu gerçek iş ilanlarıyla karşılaştırabilirsin. Zorunlu değil.</p><button class="plain" data-go="beceri">Karşılaştırmayı aç</button></section>
    <p class="note">Kaygın uykunu, derslerini veya günlük hayatını etkiliyorsa bunu tek başına taşımak zorunda değilsin. Üniversitenin psikolojik danışma birimine başvurabilirsin.</p>`;
  },
  beceri() {
    const groups = {};
    Object.entries(DATA.skills).forEach(([s, g]) => (groups[g] ||= []).push(s));
    return `<p class="said">Meraklısına</p><h1>Neleri biliyorsun?</h1>
    <p class="lead">Derste görüp küçük bir şey yapabildiğin her şeyi say. Hiçbirini bilmiyorsan boş geçebilirsin.</p>
    ${Object.entries(groups).map(([g, ss]) => `<section class="group"><h2>${g}</h2><div class="chips">${ss.map(s =>
      `<button type="button" data-skill="${esc(s)}" aria-pressed="${state.skills.includes(s)}">${esc(s)}</button>`).join("")}</div></section>`).join("")}
    <div class="dock"><span id="count">${state.skills.length} beceri seçili</span><button class="go" data-go="sonuc">Sonucu gör</button></div>`;
  },
  sonuc() {
    const w = WORRIES.find(x => x.id === state.worry), have = new Set(state.skills);
    const ranked = rank(have);
    const field = state.field || ranked[0].f, ps = pool(state.region, field);
    const small = ps.length < SMALL, tops = topSkills(ps).slice(0, 8);
    const ai = w.id === "yz" ? (() => { const all = pool("dunya"); const n = all.filter(p => p.skills.some(s => DATA.skills[s] === "Yapay zekâ")).length;
      return `<p class="fact"><b>%${pct(n, all.length)}</b> topladığımız ${all.length} dünya ilanından en az bir yapay zekâ becerisi geçenler. Kalan ilanlarda geçmiyor.</p>`; })() : "";
    return `<p class="said">Meraklısına</p><h1>Bildiklerin nereye yakın?</h1>${ai}    <h2>Bildiklerinle yollara yakınlığın</h2><p class="note">Yüzde, o alandaki ilanların istediği becerilerden ortalama ne kadarını bildiğin. İşe alınma ihtimalin değil. <button type="button" class="link" data-pop="yuzde">Bu yüzde ne demek?</button></p>
    <div class="paths">${ranked.map(x => `<button type="button" data-field="${x.f}" aria-pressed="${x.f === field}"><span>${FIELDS[x.f].name}</span><i><u style="width:${x.n < SMALL ? 0 : x.r}%"></u></i><b>${x.n < SMALL ? "az veri" : "%" + x.r}</b></button>`).join("")}</div>
    <section class="detail"><div class="row"><h2>${FIELDS[field].name}</h2><div class="seg" role="group" aria-label="İlan seti">
      ${[["dunya", "Dünya"], ["tr", "Türkiye"]].map(([r, t]) => `<button type="button" data-region="${r}" aria-pressed="${state.region === r}">${t}</button>`).join("")}</div></div>
    ${!ps.length ? `<p>Bu alanda Türkiye'den ilan bulamadık.</p>` : small
      ? `<p>Yalnızca ${ps.length} ilan var. Yüzde vermek yanıltıcı olur, bu yüzden ilanların kendisini gösteriyoruz.</p>
         <ul class="jobs">${ps.map(p => `<li><a href="${link(p.url)}" target="_blank" rel="noopener">${esc(p.title)}</a> <span>${esc(p.company)}, istenen ${p.skills.length} beceriden ${known(p, have)} tanesini biliyorsun</span></li>`).join("")}</ul>`
      : `<p>${ps.length} ilanın istediği becerilerin ortalama <b>%${Math.round(closeness(ps, have))}</b> kadarını biliyorsun. ${ps.filter(p => p.junior).length} tanesinin başlığında staj veya yeni mezun yazıyor.</p>
         <h3>En çok istenenler</h3><p class="note">Ayrıntısını görmek için bir beceriye dokun.</p><ul class="bars">${tops.map(([s, n]) => `<li class="${have.has(s) ? "have" : ""}"><button type="button" data-info="${esc(s)}"><span>${esc(s)}${have.has(s) ? " ✓" : ""}</span><i><u style="width:${pct(n, ps.length)}%"></u></i><b>%${pct(n, ps.length)}</b></button></li>`).join("")}</ul>`}
    </section><button class="go" data-go="adim">Adımımı göster</button>`;
  },
  adim() {
    const have = new Set(state.skills);
    const field = state.field || rank(have)[0].f;
    const ps = pool("dunya", field), now = closeness(ps, have), g = gains(ps, have), F = FIELDS[field], r = Math.round;
    const first = g.length ? g[0][0] : null, after = k => r(now + g.slice(0, k).reduce((t, x) => t + x[1], 0));
    const trial = !state.skills.length;
    const learn = first ? `<p>${esc(first)}, ${F.name.toLocaleLowerCase("tr")} ilanlarının %${pct(ps.filter(p => p.skills.includes(first)).length, ps.length)} kadarında isteniyor. Öğrenirsen bu alana yakınlığın %${r(now)} yerine <b>%${after(1)}</b> olur.</p>` : "<p>Bu alanda listemizdeki becerilerin hepsini biliyorsun. Sırada bunları gösteren bir proje var.</p>";
    return `<p class="said">Meraklısına</p><h1>${trial ? `Bir saat ${F.name.toLocaleLowerCase("tr")} dene` : first ? `Bu hafta ${esc(first)} ile başla` : "Bildiklerini bir projede göster"}</h1>
    <section class="card">${trial ? `<p>${F.trial}</p><p class="q">Sonunda kendine sor: ${F.like}</p>` : `${learn}<p>İlk saat için: ${F.trial}</p>`}</section>
    ${!trial && g.length > 2 ? `<p class="note">Bunu bitirince sırada ${esc(g[1][0])} ve ${esc(g[2][0])} var. Üçü birlikte yakınlığını %${after(3)} yapar. Şimdilik yalnızca ilkini düşün.</p>` : ""}
    ${scale("after", "Şimdi bir sonraki adımını ne kadar net görüyorsun?")}
    <p id="delta" class="delta" aria-live="polite">${delta()}</p>
    <p class="note">Kaygın uykunu, derslerini veya günlük hayatını etkiliyorsa bunu tek başına taşımak zorunda değilsin. Üniversitenin psikolojik danışma birimine başvurabilirsin.</p>
    <p><button class="plain" data-go="sonuc">Başka bir yola bak</button> <button class="plain" data-reset>Baştan başla</button></p>`;
  },
  nasil() {
    const m = DATA.meta, n = r => pool(r).length;
    return `<h1>Nasıl çalışır?</h1>
    <p class="lead">Önce kaygına kulak veririz, sonra bir saatlik küçük bir deneme öneririz. İstersen bildiklerini gerçek iş ilanlarıyla karşılaştırırsın. Aşağıdakiler o karşılaştırma için.</p>
    <div class="prose"><h2>Veri</h2><p>${m.companies} şirketten ${n("dunya")} dünya ve ${n("tr")} Türkiye ilanı. Son güncelleme: ${m.updated.split("-").reverse().join(".")}. İlanlar Lever, Greenhouse ve Ashby'nin herkese açık kaynaklarından geliyor.</p>
    <h2>Hesap</h2><p>Her ilan için istenen becerilerin kaçını bildiğine bakar, bütün ilanların ortalamasını alırız. Sana önerilen beceri, bu ortalamayı en çok artıran beceridir.</p>
    <h2>Neyi bilmiyoruz?</h2><ul><li>Bu ilanlar bütün iş piyasasını temsil etmez. Teknoloji şirketleri ağırlıktadır.</li><li>Dünya ilanları Türkiye'deki talebi birebir yansıtmaz.</li><li>Kıdemli ve yönetici ilanlarını dünya setinden çıkardık, çünkü burası öğrenciler için. Türkiye setinde ilan az olduğu için kıdemliler de duruyor.</li><li>Bir yıldan eski ilanları almadık.</li><li>${m.minSkills} beceriden az yazan ilanları çıkardık, dünya setinde şirket başına en çok ${m.cap} ilan aldık.</li><li>Beceriler otomatik bulunur, hata olabilir.</li></ul>
    <h2>Gizlilik</h2><p>Hesap yok. Seçimlerin yalnızca bu cihazda saklanır, bize gönderilmez.</p></div><button class="go" data-go="kaygi">Başla</button>`;
  },
};
for (const [k, p] of Object.entries(PAGES)) views[k] = () => `<p class="said">${p.group}</p><h1>${p.h}</h1><div class="prose">${p.body}</div>${p.facts ? `<div class="facts">${p.facts.map(fact).join("")}</div>` : ""}`;
if (SHOW_SPEAKERS) for (const [k, v] of Object.entries(VOICES)) views["kisi-" + k] = () => `<div class="person"><img src="${commons(PHOTOS[k].file, 1280)}" alt="${PHOTOS[k].alt}" style="object-position:${PHOTOS[k].at}"><div><p class="said">Konuşanlar</p><h1>${v.who}</h1><p class="lead">${v.role}</p></div></div>
  <blockquote class="quote">“${v.quote}”</blockquote><p class="by">${v.where}. <a href="${v.url}" target="_blank" rel="noopener">${v.src}</a></p>
  <h2>Görüşünün özeti</h2><p class="prose">${v.gist}</p>
  <p class="note">Fotoğraf: <a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(PHOTOS[k].file)}" target="_blank" rel="noopener">${PHOTOS[k].by}, 2024 Nobel konferansı</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.tr" target="_blank" rel="noopener">CC BY-SA 4.0</a>. Adı geçen kişilerin bu projeyle bağlantısı yoktur.</p>${others("Diğer konuşanlar", MENU[2].items, "kisi-" + k)}`;

/* ---------- üst menü ---------- */
const menu = (() => {
  const nav = $("#menu"), burger = $(".burger"), wide = matchMedia("(min-width:901px)");
  nav.innerHTML = MENU.map((m, i) => m.items
    ? `<div class="m"><button type="button" aria-expanded="false" aria-controls="sub-${i}" data-t="menu-${i}">${m.t}</button><div class="sub" id="sub-${i}">${m.items.map(([l, v]) => `<a href="#${v}">${l}</a>`).join("")}</div></div>`
    : `<div class="m"><a href="#${m.go}" data-t="menu-${i}">${m.t}</a></div>`).join("");
  const groups = [...nav.querySelectorAll(".m")];
  const open = g => groups.forEach(x => { x.classList.toggle("open", x === g); x.querySelector("button")?.setAttribute("aria-expanded", x === g); });
  const drawer = on => { nav.classList.toggle("show", on); burger.setAttribute("aria-expanded", on); burger.textContent = on ? "Kapat" : "Menü"; };
  const close = () => { open(null); drawer(false); };
  groups.forEach(g => {
    g.addEventListener("pointerenter", e => { if (e.pointerType === "mouse" && wide.matches) open(g); });
    g.addEventListener("pointerleave", e => { if (e.pointerType === "mouse" && wide.matches) open(null); });
    g.querySelector("button")?.addEventListener("click", e => open(e.pointerType === "mouse" && wide.matches || !g.classList.contains("open") ? g : null));
  });
  burger.addEventListener("click", () => drawer(!nav.classList.contains("show")));
  nav.addEventListener("click", e => {
    const a = e.target.closest("a"); if (!a) return;
    if (a.hash === "#ekip") { e.preventDefault(); $("#ekip").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); }
    close();
  });
  document.addEventListener("click", e => { if (!e.target.closest("header")) close(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") { const b = $(".m.open button"); close(); if (b && b.parentNode.contains(document.activeElement)) b.focus(); } });
  nav.addEventListener("focusout", e => { if (e.relatedTarget && !nav.contains(e.relatedTarget) && wide.matches) open(null); });
  return { mark: v => nav.querySelectorAll("a").forEach(a => { const on = a.hash === "#" + v; on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); a.closest(".m").classList.toggle("here", !!a.closest(".m").querySelector("[aria-current]")); }) };
})();

function delta() {
  if (!state.after) return "";
  const d = state.after - state.before;
  return d > 0 ? `Başta ${state.before} demiştin, şimdi ${state.after}. Bir soru kapandı.` : `Başta ${state.before} demiştin, şimdi ${state.after}. Henüz netleşmemesi normal. Başka bir yola bakabilirsin.`;
}

/* ---------- kayan sahneler: yeni sahne hep sağdan gelir ---------- */
const slider = (() => {
  let timer, stopped = matchMedia("(prefers-reduced-motion:reduce)").matches, editing = false, hover = false, busy = false;
  const all = () => [...document.querySelectorAll(".slide")];
  const plan = () => { clearTimeout(timer); if (all().length && !stopped && !editing && !hover && !document.hidden) timer = setTimeout(next, theme.wait * 1000); };
  function next() {
    const s = all(); if (s.length < 2 || busy) return;
    const i = s.findIndex(x => x.classList.contains("on")), a = s[i], b = s[(i + 1) % s.length];
    busy = true;
    const ms = matchMedia("(prefers-reduced-motion:reduce)").matches ? 0 : theme.slide, how = { duration: ms, easing: "cubic-bezier(.65,0,.2,1)", fill: "both" };
    a.inert = true; b.inert = false; b.classList.add("on");
    const moves = [a.animate({ transform: ["none", "translateX(-100%)"] }, how), b.animate({ transform: ["translateX(100%)", "none"] }, how)];
    // Bitişi saat değil animasyon belirler; yavaş bilgisayarda sahne boş kalmaz.
    Promise.allSettled(moves.map(m => m.finished)).then(() => { if (!a.isConnected) return; a.classList.remove("on"); moves.forEach(m => m.cancel()); busy = false; plan(); });
  }
  const icon = () => { const p = $("[data-pause]"); if (p) { p.textContent = stopped ? "▶" : "❚❚"; p.setAttribute("aria-label", stopped ? "Geçişi başlat" : "Geçişi durdur"); } };
  document.addEventListener("skadi:edit", e => { editing = e.detail; plan(); });
  document.addEventListener("visibilitychange", plan);
  $("#app").addEventListener("pointerover", e => { if (e.pointerType === "mouse") { const h = !!e.target.closest(".slide figure a"); if (h !== hover) { hover = h; plan(); } } });
  let x0 = null, y0 = 0;
  $("#app").addEventListener("touchstart", e => { x0 = e.target.closest(".slides") ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
  $("#app").addEventListener("touchend", e => { if (x0 !== null && !editing) { const dx = e.changedTouches[0].clientX - x0; if (dx < -50 && Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - y0)) next(); } x0 = null; });
  return { next, start: on => { busy = false; hover = false; icon(); on ? plan() : clearTimeout(timer); }, toggle: () => { stopped = !stopped; icon(); plan(); } };
})();

/* ---------- üst satırlar: aşağı inerken kaybolur, yukarı çıkınca döner ---------- */
const bars = (() => {
  let y0 = scrollY, lock = 0;
  const set = off => document.body.classList.toggle("bars-off", off);
  addEventListener("scroll", () => {
    const y = scrollY, d = y - y0;
    if (y < 60) { set(false); y0 = y; return; }
    if (Math.abs(d) < 6) return;
    y0 = y;
    if (Date.now() < lock) set(true);
    else if (!document.querySelector("#menu.show, .m.open")) set(d > 0);
  }, { passive: true });
  // Bir soruya atlarken yukarı doğru gidilse bile satırlar çizimin üstüne binmesin.
  return { jump: () => { lock = Date.now() + 1200; } };
})();

/* ---------- aşağı indikçe açılan sorular ---------- */
function startPanels() {
  const panels = [...document.querySelectorAll(".panel")], strip = $(".strip");
  // Yaklaşınca açılır; ekrandan çıkınca çizim durur, böylece bilgisayar yorulmaz.
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add("open"); e.target.classList.toggle("live", e.isIntersecting); }), { rootMargin: "0px 0px -22% 0px" });
  const here = new IntersectionObserver(es => es.forEach(e => {
    const a = strip.querySelector(`[href="#${e.target.id}"]`);
    if (!e.isIntersecting) { a.removeAttribute("aria-current"); return; }
    a.setAttribute("aria-current", "true"); strip.scrollTo({ left: a.offsetLeft - (strip.clientWidth - a.offsetWidth) / 2, behavior: "smooth" });
  }), { rootMargin: "-45% 0px -54% 0px" });
  panels.forEach(p => { io.observe(p); here.observe(p); });
}

/* ---------- yönlendirme ---------- */
function render(focus) {
  const app = $("#app");
  if (!DATA) { app.innerHTML = `<h1>İlan verisi henüz toplanmadı</h1><p class="lead">Proje klasöründe <code>python collector/run.py</code> komutunu çalıştırıp sayfayı yenile.</p>`; return; }
  let v = location.hash.slice(1);
  const deep = v.startsWith("v-") && QUESTIONS.some(q => "v-" + q.id === v) ? v.slice(2) : "", jump = deep ? "s-" + deep : v.startsWith("s-") ? v : "";
  if (!Object.hasOwn(views, v)) v = "ana";
  if (["bakis", "dene", "beceri", "sonuc", "adim"].includes(v) && !(state.worry && state.before)) v = "kaygi";
  if (pop.open) pop.close();
  document.body.dataset.view = v;
  app.innerHTML = views[v]();
  document.title = v === "ana" ? "Skadi" : `${$("#app h1").textContent} | Skadi`;
  slider.start(v === "ana"); menu.mark(v);
  document.dispatchEvent(new Event("skadi:render"));
  if (v === "ana") startPanels();
  if (jump && document.getElementById(jump)) { bars.jump(); document.getElementById(jump).scrollIntoView({ behavior: "instant" }); if (deep) portal.open(deep, true); return; }
  if (focus) { scrollTo(0, 0); app.focus({ preventScroll: true }); }
}
addEventListener("hashchange", () => {
  const h = location.hash.slice(1), home = document.body.dataset.view === "ana";
  if (home && h.startsWith("v-") && $(`#s-${CSS.escape(h.slice(2))}`)) { portal.open(h.slice(2)); return; }
  if (portal.id) { portal.close(); if (!h || h === "ana" || h.startsWith("s-")) return; }
  if (location.hash.startsWith("#s-")) bars.jump(); if (location.hash.startsWith("#s-") && document.getElementById(location.hash.slice(1))) return; render(true); });
$("#app").addEventListener("click", e => {
  const into = e.target.closest("[data-enter]"), other = e.target.closest("a,button");
  if (into && (!other || other === into) && !e.ctrlKey && !e.metaKey && !e.shiftKey && !String(getSelection())) { e.preventDefault(); portal.enter(into.dataset.enter); return; }
  const b = e.target.closest("button"); if (!b) return;
  const d = b.dataset;
  if (d.pop) { popup(...POPS[d.pop]); return; }
  if ("next" in d) { slider.next(); return; }
  if ("pause" in d) { slider.toggle(b); return; }
  if (d.info) { skillPopup(d.info); return; }
  if (d.go) { location.hash = d.go; return; }
  if ("reset" in d) { state = { ...blank }; save(); location.hash = "kaygi"; return; }
  if (d.skill) {
    const on = !state.skills.includes(d.skill);
    state.skills = on ? [...state.skills, d.skill] : state.skills.filter(s => s !== d.skill);
    state.field = null; save();
    b.setAttribute("aria-pressed", on); $("#count").textContent = `${state.skills.length} beceri seçili`; return;
  }
  let sel;
  if (d.worry) { state.worry = d.worry; sel = `[data-worry="${d.worry}"]`; }
  if (d.scale) { state[d.scale] = +d.v; sel = `[data-scale="${d.scale}"][data-v="${d.v}"]`; }
  if (d.trial) { state.trial = d.trial; sel = `[data-trial="${d.trial}"]`; }
  if (d.field) { state.field = d.field; sel = `[data-field="${d.field}"]`; }
  if (d.region) { state.region = d.region; sel = `[data-region="${d.region}"]`; }
  if (sel) { save(); render(); $(sel)?.focus({ preventScroll: true }); }
});
