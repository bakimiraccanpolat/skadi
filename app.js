const DATA = window.PUSULA_DATA || null;
const AI = window.SKADI_AI || null;
const SMALL = 30;        // bundan az ilanda yüzde göstermiyoruz
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const link = u => /^https?:\/\//i.test(u) ? esc(u.replace(/^http:/i, "https:")) : "#";

/* ---------- hesap ---------- */
const pool = (region, field) => DATA.items.filter(p => p.region === region && (!field || p.field === field));
// Bir ilanın istediği becerilerden kaçını biliyorsun; "yakınlık" bunun bütün ilanlardaki ortalamasıdır.
const known = (p, have) => p.skills.filter(s => have.has(s)).length;
const closeness = (ps, have) => ps.length ? 100 * ps.reduce((t, p) => t + known(p, have) / p.skills.length, 0) / ps.length : 0;
const COMPANY = { insiderone: "Insider", pinegames: "Pine Games", dreamgames: "Dream Games", getmidas: "Midas", appnation: "AppNation", biggergames: "Bigger Games", "fal-ai": "fal", obilet: "obilet", agavegames: "Agave Games", loopgames: "Loop Games" };
const firm = c => esc(COMPANY[c] || c.replace(/-/g, " ").replace(/(^| )./g, x => x.toLocaleUpperCase("tr")));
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
const blank = { dept: "bm", worry: null, trial: null, likes: [], skills: [], field: null, region: "dunya", clarity: {}, backup: null };
let state = { ...blank };
try { state = { ...blank, ...JSON.parse(localStorage.getItem("pusula") || "{}") }; } catch { /* bozuk kayıt */ }
// Eski ya da bozuk kayıtlar: artık var olmayan alan/bölge değerleri ekranı kırmasın.
if (!Array.isArray(state.skills)) state.skills = [];
if (!Array.isArray(state.likes)) state.likes = [];
if (!state.clarity || typeof state.clarity !== "object") state.clarity = {};
if (state.region !== "tr") state.region = "dunya";
// "in" prototip anahtarlarını da kabul eder ("constructor"); yalnızca kendi anahtarlar geçerli.
if (state.field && !Object.hasOwn(FIELDS, state.field)) state.field = null;
if (state.trial && !Object.hasOwn(FIELDS, state.trial)) state.trial = null;
state.skills = state.skills.filter(s => typeof s === "string");
const save = () => { try { localStorage.setItem("pusula", JSON.stringify(state)); } catch { /* gizli mod */ } };

/* ---------- parçalar ---------- */
const steps = n => `<ol class="steps" aria-label="İlerleme">${["Kaygın", "Bir bakış", "Küçük bir adım"].map((t, i) =>
  `<li class="${i < n ? "done" : i === n ? "now" : ""}"${i === n ? ' aria-current="step"' : ""}>${t}</li>`).join("")}</ol>`;
// Başta ve sonda "ne kadar netsin?" ölçeği (1–5). Yalnızca bu cihazda tutulur; ürünün başarı ölçütü budur.
const clarityScale = (which, q) => { const c = state.clarity || {}, v = c[which];
  return `<section class="clar" aria-labelledby="clar-${which}"><p id="clar-${which}" class="clar-q">${q}</p><div class="seg" role="group" aria-labelledby="clar-${which}">${[1, 2, 3, 4, 5].map(k =>
    `<button type="button" data-clar="${which}" data-v="${k}" aria-pressed="${v === k}" aria-label="${k} / 5">${k}</button>`).join("")}</div><p class="clar-ends"><span>Hiç net değilim</span><span>Çok netim</span></p></section>`; };
const fact = k => { const f = FACTS[k]; return `<p class="fact"><b>${f.n}</b> ${f.t}. <a href="${f.u}" target="_blank" rel="noopener">${f.s}</a></p>`; };

/* ---------- açılır pencere ---------- */
const pop = $("#pop");
function popup(title, body) { pop.classList.remove("guide-pop"); $("#pop-t").textContent = title; $("#pop-b").innerHTML = body; if (!pop.open) pop.showModal(); pop.scrollTop = 0; }
pop.addEventListener("click", e => {
  const r = pop.getBoundingClientRect(), out = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  if (e.target.closest(".x") || (e.target === pop && out)) pop.close();
});
// Çevrimdışı alan tahmini: çok sınıflı lojistik regresyon (window.SKADI_AI.fieldModel); eski veride Naive Bayes.
function predictFieldAI(have) {
  const fm = AI && AI.fieldModel;
  if (fm && fm.type === "ensemble" && have.size) {
    // Naive Bayes ve lojistik regresyon olasılıklarının ortalaması (collector/ai_engine.py ile aynı hesap)
    const soft = sc => { const mx = Math.max(...Object.values(sc)), ex = Object.fromEntries(Object.entries(sc).map(([f, v]) => [f, Math.exp(v - mx)])); const z = Object.values(ex).reduce((a, b) => a + b, 0) || 1; return Object.fromEntries(Object.entries(ex).map(([f, v]) => [f, v / z])); };
    const nb = fm.nb, lr = fm.lr, T = nb.temperature || 1;
    const a = soft(Object.fromEntries(Object.keys(nb.priors).map(f => [f, (nb.priors[f] + nb.vocab.reduce((t, s) => t + (have.has(s) ? nb.present[f][s] : nb.absent[f][s]), 0)) / T])));
    const b = soft(Object.fromEntries(Object.keys(lr.bias).map(f => [f, lr.bias[f] + lr.vocab.reduce((t, s) => t + (have.has(s) ? lr.weights[f][s] : 0), 0)])));
    const w = fm.w ?? .5;
    return Object.keys(a).map(f => ({ f, p: Math.round(100 * (w * a[f] + (1 - w) * b[f])) })).sort((x, y) => y.p - x.p);
  }
  const m = AI && AI.nbModel;
  if (!m || !have.size) return null;
  const fs = Object.keys(m.priors || {}), sc = {};
  fs.forEach(f => {
    let s = m.priors[f];
    const pf = m.present[f], af = m.absent[f];
    m.vocab.forEach(k => { s += have.has(k) ? pf[k] : af[k]; });
    sc[f] = s;
  });
  const mx = Math.max(...Object.values(sc));
  const T = m.temperature || 1; // sıcaklık ölçekleme: olasılıklar aşırı güvenli olmasın
  const ex = Object.fromEntries(fs.map(f => [f, Math.exp((sc[f] - mx) / T)]));
  const z = Object.values(ex).reduce((a, b) => a + b, 0) || 1;
  return fs.map(f => ({ f, p: Math.round(100 * ex[f] / z) })).sort((a, b) => b.p - a.p);
}

function skillPopup(s) {
  // Meslek sayfasında o mesleğe göre, başka yerlerde seçili ya da en yakın alana göre hesaplanır.
  const have = new Set(state.skills), f = document.body.dataset.view === "meslek" ? ROLE : state.field || rank(have)[0].f, ps = pool("dunya", f), hit = ps.filter(p => p.skills.includes(s));
  const where = Object.keys(FIELDS).map(k => { const q = pool("dunya", k); return { k, n: q.length, v: pct(q.filter(p => p.skills.includes(s)).length, q.length) }; })
    .filter(x => x.n >= SMALL && x.v > 0).sort((a, b) => b.v - a.v).slice(0, 4);
  const wmax = where.length ? where[0].v : 1;
  const whereHtml = where.length ? `<h3>Hangi alanlarda isteniyor?</h3><ul class="sk-fields">${where.map(x => `<li class="${x.k === f ? "now" : ""}"><span>${FIELDS[x.k].name}</span><i><u style="width:${100 * x.v / wmax}%"></u></i><b>%${x.v}</b></li>`).join("")}</ul><p class="note">O alandaki dünya ilanlarının yüzde kaçında geçtiği.</p>` : "";
  const gain = (gains(ps, have).find(x => x[0] === s) || [0, 0])[1];
  const rel = (AI && AI.skillGraph && AI.skillGraph[s]) ? AI.skillGraph[s].slice(0, 5) : [];
  const relHtml = rel.length
    ? `<h3>İlanlarda birlikte en sık istenenler</h3><div class="chips mini">${rel.map(e =>
        `<button type="button" class="chip-i" data-info="${esc(e.s)}">${esc(e.s)} <small>%${Math.round(e.cond * 100)}</small></button>`).join("")}</div>`
    : "";
  popup(s, `${SKILL_INFO[s] ? `<p class="sk-what">${SKILL_INFO[s]}</p>` : ""}${DATA.skills[s] ? `<p class="note">Grup: ${esc(DATA.skills[s])}</p>` : ""}
    ${academicSkillMarkup(s)}${extraSkillEvidence(s)}${whereHtml}
    <h3>${FIELDS[f].name} ilanlarında</h3><p>${ps.length} ilanın <b>${hit.length}</b> tanesinde${ps.length >= SMALL ? ` (%${pct(hit.length, ps.length)})` : " (küçük örneklem)"} geçiyor.</p>
    <p>${have.has(s) ? "Bunu zaten biliyorsun." : `Öğrenirsen bu alana yakınlığın yaklaşık <b>${gain.toLocaleString("tr", { maximumFractionDigits: 1 })} puan</b> artar.`}</p>
    ${relHtml}
    <h3>İsteyen ilanlardan örnekler</h3><ul class="jobs">${[...new Map(hit.slice().sort((a, b) => b.junior - a.junior).map(p => [p.title, p])).values()].slice(0, 4).map(p => `<li><a href="${link(p.url)}" target="_blank" rel="noopener">${esc(p.title)}</a> <span>${firm(p.company)}</span></li>`).join("")}</ul>`);
}
function showGuide() {
  popup(GUIDE.title, `<p class="g-intro">${GUIDE.intro}</p>
    <ol class="g-steps">${GUIDE.steps.map(([go, t, d]) => `<li><a href="#${go}" data-gclose><b>${t}</b><span>${d}</span></a></li>`).join("")}</ol>
    <p class="g-extra">${GUIDE.extra}</p><p class="g-note">${GUIDE.note}</p>
    <p class="g-acts"><a class="go" href="#ana" data-gclose>Keşfetmeye başla →</a> <a class="g-more" href="tanitim.html">Resimli tanıtım sayfası →</a></p>`);
  $("#pop").classList.add("guide-pop");
}
// Rehberdeki bir adıma basınca kutu kapanır (ana sayfa içi bağlantılarda sayfa yeniden çizilmediği için elle).
document.addEventListener("click", e => { if (e.target.closest("#pop [data-gclose]")) pop.close(); });
const POPS = {
  yuzde: ["Bu yüzde ne demek?", "<p>O alandaki her ilanın istediği becerilerden kaçını bildiğine bakıp ortalamasını alıyoruz.</p><p>İşe alınma ihtimalin <b>değil</b>. İlanlar çoğu zaman birbirinin yerine geçen becerileri birlikte sayar: “Python, Java veya Go” gibi. Bu yüzden kimseden %100 beklenmez.</p>"],
};

const voice = k => { if (!SHOW_SPEAKERS) return ""; const v = VOICES[k]; return `<div class="voice"><img src="${commons(PHOTOS[k].file, 500)}" alt="${PHOTOS[k].alt}" loading="lazy"><div><p>${v.gist}</p><p class="by"><b>${v.who}</b>Görüşünün özeti. <a href="${v.url}" target="_blank" rel="noopener">${v.src}</a></p></div></div>`; };
const worryBody = w => `<p class="said">“${w.say}”</p><h1>${w.ask}</h1><p class="lead">${w.answer}</p>
    ${(w.voices || []).map(voice).join("")}
    <div class="facts">${w.facts.map(fact).join("")}</div>`;

const others = (title, items, now) => `<section class="extra"><h2>${title}</h2><ul class="more">${items.filter(x => x[1] !== now).map(([l, v]) => `<li><a href="#${v}">${l}</a></li>`).join("")}</ul></section>`;


/* ---------- meslekler ---------- */
const usd = n => "$" + Math.round(n / 1000) + " bin";
function roleStats(k) {
  const ps = pool("dunya", k), tr = pool("tr", k), have = new Set(state.skills);
  return { n: ps.length, tr: tr.length, jr: pct(ps.filter(p => p.junior).length, ps.length), top: topSkills(ps).slice(0, 3).map(x => x[0]), yk: Math.round(closeness(ps, have)) };
}
// WEF Future of Jobs 2027: 2027–2032 arasında beklenen net değişim (en hızlı büyüyen ve küçülen 15 meslek listeleri).
// Listede karşılığı olmayan alanlar boş kalır; uydurma eşleştirme yapılmaz.
const WEF27 = { guvenlik: [44, "Güvenlik yönetimi uzmanları"], ai: [38, "Yapay zekâ ve makine öğrenmesi uzmanları"], gomulu: [35, "Nesnelerin interneti (IoT) uzmanları"], web: [32, "Full-stack mühendisleri"], veri: [31, "Büyük veri uzmanları"], qa: [-16, "Yazılım test uzmanları"], frontend: [-22, "Web geliştiricileri"] };
const WEF27_URL = "https://www.weforum.org/publications/the-future-of-jobs-report-2027";
const LB = { sort: "g", dir: -1, all: false };
function leaderboard() {
  const you = state.skills.length > 0;
  const dept = DEPTS.find(d => d.id === state.dept) || DEPTS[0], fit = (DEPT_INFO[dept.id]?.roles || []).map(x => x[0]).filter(k => ROLES[k]);
  const why = Object.fromEntries((DEPT_INFO[dept.id]?.roles || []).map(x => [x[0], x[1]]));
  const shown = LB.all || !fit.length ? Object.keys(ROLES) : fit;
  const rows = Object.entries(ROLES).filter(([k]) => shown.includes(k)).map(([k, r]) => ({ k, r, ...roleStats(k), g: r.bls.g, w: WEF27[k] ? WEF27[k][0] : null }));
  const key = { t: x => x.r.t, g: x => x.g, w: x => x.w ?? -999, n: x => x.n, tr: x => x.tr, jr: x => x.n < SMALL ? -1 : x.jr, you: x => x.r_ }[LB.sort] || (x => x.g);
  rows.forEach(x => x.r_ = x.n < SMALL ? -1 : x.yk);
  rows.sort((a, b) => { const x = key(a), y = key(b); return (typeof x === "string" ? x.localeCompare(y, "tr") : x - y) * LB.dir; });
  const gmax = Math.max(...rows.map(x => x.g)), nmax = Math.max(...rows.map(x => x.n));
  const th = (k, t, cls = "") => `<th scope="col" class="${cls}" aria-sort="${LB.sort === k ? (LB.dir < 0 ? "descending" : "ascending") : "none"}"><button type="button" data-lbs="${k}">${t}${LB.sort === k ? (LB.dir < 0 ? " ↓" : " ↑") : ""}</button></th>`;
  const cell = (w, label, tip, cls = "") => `<span class="lb-bar ${cls}" tabindex="0" data-tip="${esc(tip)}"><u style="width:${Math.max(w, 1)}%"></u><b>${label}</b></span>`;
  // Bu bölümlerin yazılım dışı ana yolları ilan verimizin kapsamında değil; öğrenci bunu açıkça görsün.
  const scope = { end: "Endüstri mühendisliğinin üretim planlama, tedarik zinciri ve süreç yönetimi gibi ana yolları yazılım ilanlarımızın kapsamı dışında. Burada yalnızca veri ve yazılım tarafındaki meslekleri görüyorsun.", eem: "Enerji, güç sistemleri ve donanım tasarımı gibi yollar yazılım ilanlarımızın kapsamı dışında. Burada yazılım, gömülü sistemler ve veri tarafındaki meslekleri görüyorsun.", ybs: "İş analistliği ve kurumsal yazılım danışmanlığı (SAP, ERP) ilanları kapsamımızda az. Burada veri ve yazılım tarafındaki meslekleri görüyorsun." }[dept.id];
  const bar = `${scope && !LB.all ? `<p class="lb-scope">${scope}</p>` : ""}<div class="lb-dept"><p>${LB.all ? `Tüm meslekler gösteriliyor. <b>${dept.t}</b> için öne çıkanlar işaretli.` : `<b>${dept.t}</b> derslerinin en doğrudan hazırladığı <b>${fit.length}</b> meslek (ders içeriğine göre ekip değerlendirmesi).`}</p>
    <div><button type="button" class="ghost sm" data-lball>${LB.all ? "Yalnızca bu bölüme uyanlar" : `Tüm meslekleri göster (${Object.keys(ROLES).length})`}</button>
    <button type="button" class="go sm" data-enter="bolum-${dept.id}" data-dept="${dept.id}">Bölüm sayfasını aç →</button></div></div>`;
  return `${bar}<div class="lb-wrap"><table class="lb"><thead><tr>${th("t", "Meslek")}${th("g", "ABD büyüme 2025–35")}${th("w", "Dünya beklentisi 2027–32 (WEF)")}${th("n", "Dünya ilanı")}${th("tr", "Türkiye ilanı", "num")}${th("jr", "Yeni mezun payı", "num")}<th scope="col">En çok istenen</th>${you ? th("you", "Yakınlığın", "num") : ""}</tr></thead>
    <tbody>${rows.map(x => `<tr data-role="${x.k}"${LB.all && fit.includes(x.k) ? ' class="fit"' : ""}><th scope="row"><a href="#m-${x.k}">${x.r.t}</a>${x.r.bls.near ? `<sup tabindex="0" data-tip="${esc("ABD büyüme oranı için en yakın BLS kategorisi: " + x.r.bls.near)}" title="${esc(x.r.bls.near)}">*</sup>` : ""}<small>${why[x.k] && !LB.all ? esc(why[x.k]) : x.r.e}</small></th>
      <td>${cell(100 * x.g / gmax, "+%" + x.g, `${x.r.bls.n}: 2025-35 arasında %${x.g} büyüme bekleniyor. Bütün mesleklerin ortalaması %${BLS_ALL}.`)}</td>
      <td>${x.w === null ? `<span class="lb-none" tabindex="0" data-tip="${esc(`WEF 2027 raporunun en hızlı büyüyen ve küçülen 15 meslek listesinde ${x.r.t} için ayrı bir satır yok.`)}">listede yok</span>` : cell(100 * Math.abs(x.w) / 44, (x.w > 0 ? "+%" : "−%") + Math.abs(x.w), `${WEF27[x.k][1]}: WEF'e göre 2027–2032 arasında ${x.w > 0 ? "%" + x.w + " büyüme" : "%" + Math.abs(x.w) + " küçülme"} bekleniyor (işveren anketi).`, x.w < 0 ? "down" : "wef")}</td>
      <td>${cell(100 * x.n / nmax, x.n, `${x.r.t}: topladığımız dünya ilanlarından ${x.n} tanesi`, "n")}</td>
      <td class="num">${x.tr}</td><td class="num">${x.n < SMALL ? "–" : "%" + x.jr}</td>
      <td class="skills">${x.top.map(esc).join(", ")}</td>${you ? `<td class="num">${x.n < SMALL ? "az veri" : "%" + x.yk}</td>` : ""}</tr>`).join("")}</tbody></table></div>
    <p class="note">Dünya beklentisi: <a href="${WEF27_URL}" target="_blank" rel="noopener">WEF Future of Jobs 2027</a>, 55 ekonomide 1.500'den fazla işverenin beklentisi. Yıldızlı mesleklerin ABD'deki (BLS) birebir karşılığı yok; en yakın kategori kullanıldı.</p>`;
}
let ROLE = "web";
function meslekView() {
  const k = ROLE, R = ROLES[k], F = FIELDS[k], S = roleStats(k), ps = pool("dunya", k), have = new Set(state.skills), m = DATA.meta, date = m.updated.split("-").reverse().join(".");
  const dept = DEPTS.find(d => d.id === state.dept) || DEPTS[0];
  const top = topSkills(ps).slice(0, 15), max = top.length ? top[0][1] : 1;
  const tag = `<span class="ix-n">${ps.length} ilan · ${date}</span>`;
  const card = (id, t, sub, body, cls = "") => `<section class="ix-card${cls}" aria-labelledby="ms-${id}"><div class="ix-head"><div><h2 id="ms-${id}">${t}</h2><p>${sub}</p></div>${id === "top" ? tag : ""}</div>${body}</section>`;
  const bars = `<ol class="ix-bars">${top.map(([s, c]) => `<li class="${have.has(s) ? "have" : ""}"><span class="ix-l"><button type="button" class="ix-skill" data-info="${esc(s)}">${esc(s)}${have.has(s) ? " ✓" : ""}</button></span><span class="ix-b" tabindex="0" data-tip="${esc(`${s}: ${ps.length} ilanın ${c} tanesinde (%${pct(c, ps.length)})${have.has(s) ? ". Biliyorsun." : ""}`)}"><u style="width:${100 * c / max}%"></u></span><b>${ps.length < SMALL ? c + " ilan" : "%" + pct(c, ps.length)}</b></li>`).join("")}</ol>`;
  const g = gains(ps, have), now = closeness(ps, have);
  const you = ps.length < SMALL ? `<p class="note">Bu alanda yalnızca ${ps.length} dünya ilanı var. Yüzde göstermiyoruz. <a href="#akademik" data-academic-field="${k}">Akademik yetkinlikleri incele.</a></p>` : have.size ? `<p class="ms-big"><b>%${Math.round(now)}</b> bu meslekteki ilanların istediği becerilerin ortalama bu kadarını biliyorsun.</p>
      ${g.length ? `<div class="pv-next"><p class="eyebrow">En çok etkisi olan</p><p class="pv-skill">${esc(g[0][0])}</p><p>Öğrenirsen yakınlığın <b>%${Math.round(now + g[0][1])}</b> olur.</p></div>` : ""}
      <p class="ms-acts"><a class="go" href="#adim">Adımımı göster</a> <a class="ghost" href="#endeks">Becerilerimi değiştir</a></p>`
    : `<div class="ix-empty"><p>Bildiğin becerileri seçersen bu mesleğe ne kadar yakın olduğunu ve önce neyi öğrenmen gerektiğini görürsün.</p><a class="go" href="#endeks">Beceri Sihirbazı'nda seç →</a></div>`;
  const tr = pool("tr", k);
  const trList = tr.length ? `<ul class="jobs">${tr.slice().sort((a, b) => b.junior - a.junior).slice(0, 5).map(p => `<li><a href="${link(p.url)}" target="_blank" rel="noopener">${esc(p.title)}</a> <span>${firm(p.company)}${p.junior ? " · yeni mezuna açık" : ""}</span></li>`).join("")}</ul><p><a href="#turkiye" data-trgo="${k}">Türkiye ilanlarının hepsi →</a></p>` : `<p class="note">Şu an Türkiye'de bu mesleğe ait açık ilan bulamadık.</p>`;
  const detailCard = R.detail ? card("detail", "Bu alanda gerçekte ne yapılır?", "Günlük iş ve temel mühendislik odağı", `<p class="ms-prose">${R.detail}</p>`) : "";
  const storyCard = R.story ? card("story", "Bu alandan bir kariyer kesiti", "Kurgusal örnek: gerçek bir kişi değil, alanın tipik yolunu anlatır", `<div class="ms-story"><p class="ms-who"><b>${R.story.who}</b></p><p><b>Nasıl başladı?</b> ${R.story.path}</p><p><b>Bir günü nasıl geçer?</b> ${R.story.day}</p></div>`) : "";
  return `<div class="ms">
    <div class="ix-top ms-head"><div><p class="eyebrow">${R.e}</p><h1>${R.t}</h1><p class="lead">${R.d}</p></div>
      <nav class="ms-other" aria-label="Diğer meslekler">${Object.entries(ROLES).map(([x]) => `<a href="#m-${x}"${x === k ? ' aria-current="page"' : ""}>${FIELDS[x].name}</a>`).join("")}</nav></div>
    <div class="ix-stats ms-stats">
      <div><span>Dünya ilanı</span><b>${S.n}</b><small>açık, bizim topladığımız</small></div>
      <div><span>Yeni mezun payı</span><b>${S.n < SMALL ? "–" : "%" + S.jr}</b><small>başlığında staj veya yeni mezun</small></div>
      <div><span>Türkiye ilanı</span><b>${S.tr}</b><small>açık</small></div>
      <div><span>ABD büyüme 2025–35</span><b>+%${R.bls.g}</b><small>bütün meslekler %${BLS_ALL}</small></div>
      <div><span>Dünya beklentisi 2027–32</span><b>${WEF27[k] ? (WEF27[k][0] > 0 ? "+%" : "−%") + Math.abs(WEF27[k][0]) : "–"}</b><small>${WEF27[k] ? `WEF: ${WEF27[k][1]}` : "WEF listesinde yok"}</small></div>
    </div>
    <div class="ix-grid">
      ${card("top", "En çok istenen 15 beceri", ps.length < SMALL ? `Yalnızca ${ps.length} dünya ilanı var; yüzde yanıltıcı olacağı için ilan sayısı gösteriliyor` : "Bu meslekteki ilanların yüzde kaçında geçtiği", bars, " tall")}
      ${detailCard}
      ${storyCard}
      ${card("onet", "Bağımsız meslek ölçümleri", "O*NET 31.1 ve akademik temel", onetReference(k))}
      ${card("you", "Bildiklerinle yakınlığın", have.size ? `Seçtiğin ${have.size} beceriyle` : "Kişisel", you)}
      ${card("try", "Bir saatte dene", "Karar vermeden önce", `<p>${F.trial}</p><p class="q">Sonunda kendine sor: ${F.like}</p>`)}
      ${card("tr", "Türkiye'de açık ilanlar", `${tr.length} ilan`, trList)}
      ${card("src", "Kaynaklar", "Rakamların nereden geldiği", `<ul class="srcs"><li>İlanlar: ${m.companies} şirketin kendi ilan sayfaları, ${date}. <a href="#nasil">Yöntem</a></li>
        <li>Büyüme ve ücret: <a href="${R.bls.u}" target="_blank" rel="noopener">BLS, ${R.bls.n}</a>. ABD verisidir.${R.bls.near ? " " + R.bls.near : ""}</li>
        ${k === "ai" || k === "veri" ? `<li>${WEF.t} <a href="${WEF.u}" target="_blank" rel="noopener">WEF 2025</a></li>` : ""}</ul>`, " wide")}
    </div></div>`;
}

// Ana sayfadaki gelişmeler bandı: son gelişmeler, ileri gelenlerin paylaşımları ve otomatik günlük akış.
function newsBand(icon) {
  const G = window.SKADI_GUNDEM, feed = G && G.items ? G.items.filter(feedOK).slice(0, 4) : [];
  const go = at => `href="#v-gundem" data-enter="gundem" data-at="${at}"`;
  return `<section class="news-band" aria-labelledby="h-gelisme"><div class="nb-top"><div><p class="eyebrow-l"><span class="dot" aria-hidden="true"></span>Gelişmeler${G && G.updated ? ` · ${when(G.updated)} güncellendi` : ""}</p>
      <h2 id="h-gelisme">Yazılım dünyasında neler oluyor?</h2></div><a class="nb-all" ${go("haber")}>Bütün gelişmeler ${icon("M4 12h16m-7-7 7 7-7 7")}</a></div>
    <div class="nb-grid"><ol class="nb-news">${NEWS.slice(0, 3).map(n => `<li><time datetime="${n.d}">${when(n.d)}</time><h3><a ${go("haber")}>${n.t}</a></h3><p>${n.x}</p><p class="src">Kaynak: <a href="${link(n.u)}" target="_blank" rel="noopener">${n.s}</a></p></li>`).join("")}</ol>
      <div class="nb-side"><h3 class="nb-h3">İleri gelenler ne diyor?</h3><div class="nb-posts">${POSTS.slice(0, 2).map(postCard).join("")}</div>
        <a class="nb-more-l" ${go("paylasim")}>Bütün röportaj ve X paylaşımları →</a></div></div>
    ${feed.length ? `<div class="nb-feed"><h3 class="nb-h3">Günlük akış</h3><ul>${feed.map(x => `<li><span class="ptag ${esc(x.cat)}">${esc(FEED_TAG[x.cat] || x.cat)}</span><a href="${link(x.u)}" target="_blank" rel="noopener">${esc(x.t)}</a><small>${esc(x.s)}</small></li>`).join("")}</ul></div>` : ""}
  </section>`;
}

// Bir alanda en çok ilan veren şirketler (dünya ve Türkiye birlikte). Yalnızca topladığımız ilanlardan sayılır.
function companies(k) {
  const c = {}; [...pool("dunya", k), ...pool("tr", k)].forEach(p => c[p.company] = (c[p.company] || 0) + 1);
  const list = Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 10);
  return list.length ? `<ol class="co-list">${list.map(([n, x]) => `<li><span>${firm(n)}</span><b>${x} ilan</b></li>`).join("")}</ol><p class="note">Bu şirketlerin çalışanlarının deneyimleri ileride ayrı bir bölümde yer alacak.</p>` : `<p class="note">Bu alanda ilan yok.</p>`;
}

const views = {
  ana() {
    const head = (id, eye, h, lead = "") => `<div class="sechead"><p class="eyebrow">${eye}</p><h2 id="h-${id}">${h}</h2>${lead ? `<p class="lead">${lead}</p>` : ""}</div>`;
    const dept = DEPTS.find(d => d.id === state.dept) || DEPTS[0];
    const roleTile = ([k, r]) => { const s = roleStats(k); return `<a class="role" href="#m-${k}"><span class="rt">${r.t}</span><span class="re">${r.e}</span>
      <span class="rm"><span><b>${s.n}</b> ilan</span><span>${s.n < SMALL ? "az veri" : `<b>%${s.jr}</b> yeni mezun`}</span><span>ABD <b>+%${r.bls.g}</b></span></span></a>`; };
    const facts = PROBLEM.facts.map(k => { const f = FACTS[k]; return `<li><b>${f.n}</b><span>${f.t}</span><a href="${f.u}" target="_blank" rel="noopener">${f.s}</a></li>`; }).join("");
    const tick = v => v ? `<span class="yes" aria-label="var">✓</span>` : `<span class="no" aria-label="yok">–</span>`;
    const icon = path => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${path}"/></svg>`;
    const door = q => `<section class="panel door" id="s-${q.id}" data-enter="${q.id}" aria-labelledby="h-${q.id}">
      <div class="pbody"><div class="art"><img src="${q.id}.webp" width="880" height="400" loading="lazy" alt=""></div>
      <h2 id="h-${q.id}" data-t="s-${q.id}-soru">${q.q}</h2><p data-t="s-${q.id}-metin">${q.text || q.punch}</p>
      <ul class="parts">${(q.show ? q.show.map(a => q.parts.find(p => p[0] === a)).filter(Boolean) : q.parts.slice(0, 3)).map(([at, t]) => `<li><a href="#v-${q.id}" data-enter="${q.id}" data-at="${at}">${t}</a></li>`).join("")}</ul>
      <a class="enter" href="#v-${q.id}" data-enter="${q.id}">Tümünü keşfet ${icon("M4 12h16m-7-7 7 7-7 7")}</a></div>
    </section>`;
    const qs = `<section class="sec qs" id="s-sorular" aria-labelledby="h-sorular"><div class="qs-top"><div class="horizon" aria-hidden="true"></div><div class="sechead"><p class="eyebrow">${HERO.eyebrow}</p><h1 id="h-sorular">Aklında hangi soru var?</h1><p class="lead">${HERO.pitch}</p><a class="skadi-ai-link" href="#sohbet" aria-label="Skadi AI ile konuşarak yönünü bul"><img src="SkadiAI/skadi-ai-mini.svg" width="46" height="46" alt=""><span>Skadi <strong>AI</strong> ile konuş</span></a></div></div>
      <div class="doors">${QUESTIONS.map(door).join("")}</div></section>`;
    const railItems = [
      ["s-sorular", "Sorular", "M12 17h.01M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z"],
      ["s-meslekler", "Meslekler", "M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 9h18v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9Z"],
      ["s-nasil", "Nasıl çalışır", "M4 6h16M4 12h16M4 18h10"],
      ["s-araclar", "Kendine bak", "M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z"],
      ["s-sorun", "İstihdam", "M4 19h16M7 16v-5M12 16V8M17 16v-8"],
      ["s-fark", "Neden Skadi", "M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8-4.3-4.1 5.9-.9L12 3Z"],
    ];
    const rail = `<nav class="home-rail" aria-label="Ana sayfa akışı">${railItems.map(([id, t, d], i) =>
      `<a href="#${id}" title="${t}"${i === 0 ? ' aria-current="true"' : ""}><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg><span>${t}</span></a>`).join("")}</nav>`;
    return `${rail}${qs}

      <section class="sec" id="s-meslekler" aria-labelledby="h-meslekler">${head("meslekler", "Mesleğini seç", `${dept.t} mezunu ne iş yapar?`, "Bölümünü seç, tablo o bölümden en sık gidilen mesleklere göre değişsin. Bir mesleğe dokununca sayfası açılır.")}
        <div class="pick wide" role="group" aria-label="Bölüm ve meslek">
          <div class="depts">${DEPTS.map(d => `<button type="button" id="s-bolum-${d.id}" class="dept${d.live ? "" : " later"}" data-dept="${d.id}" aria-pressed="${d.id === dept.id}"${d.id === dept.id ? ' aria-current="true"' : ""}><span class="portal-dot" aria-hidden="true"></span>${d.t}${d.live ? "" : " <small>veri yakında</small>"}</button>`).join("")}</div>
        </div>
        <div id="lb">${leaderboard()}</div></section>


      <section class="sec" id="s-nasil" aria-labelledby="h-nasil">${head("nasil", "Nasıl çalışır", "Meslekten tek bir adıma, iki dakikada")}
        <div class="doors3" role="list" aria-label="Nereden başlamalı">${[
          ["Hiç bilmiyorum", "Henüz kod yazmadıysan ya da hangi alanın sana uyduğunu bilmiyorsan: 12 soruluk ilgi testi seni meslek alanlarıyla eşleştirir.", "#ilgi", "İlgi testine başla"],
          ["Biraz biliyorum", "Derste birkaç şey gördüysen: bildiklerini işaretle, hangi alana ne kadar yakın olduğunu ve öğrenmen gereken sıradaki beceriyi gör.", "#endeks", "Beceri Sihirbazı'nı aç"],
          ["Kendi projemi yapmak istiyorum", "Seviyene göre proje fikirleri ve öğrenciyken projeni büyütebileceğin destekler.", "#v-yol", "Proje fikirlerine bak"],
        ].map(([t, d, h, c], i) => `<a role="listitem" class="door3" href="${h}"${i === 2 ? ' data-enter="yol" data-at="proje" data-jump' : ""}><small>${["Yeni başlayan", "Biraz bilen", "Üretmek isteyen"][i]}</small><h3>${t}</h3><p>${d}</p><span class="go">${c} →</span></a>`).join("")}</div>
        <ol class="how">${HOW.map((x, i) => `<li><b>${i + 1}</b><h3>${x.t}</h3><p>${x.d}</p></li>`).join("")}</ol>
</section>

      <section class="sec" id="s-araclar" aria-labelledby="h-araclar">${head("araclar", "Kendine bak", "Biraz da kendine bak")}
        <div class="tgrid">${TOOLS.filter(x => x.psy).map(x => `<a class="tcard" href="#${x.go}"><h3>${x.t}</h3><p>${x.d}</p><span class="go">${x.cta} →</span></a>`).join("")}</div></section>


      <section class="sec band emp" id="s-sorun" aria-labelledby="h-sorun">${head("sorun", "İstihdam · Türkiye'de durum", PROBLEM.h, PROBLEM.text)}
        <div class="emp-grid">
          <div class="emp-card"><h3>Bilişim mezunu, bütün lisans mezunlarına göre</h3>
            <p class="legend"><span><i class="k1"></i>Bilişim ve iletişim</span><span><i class="k2"></i>Bütün lisans mezunları</span></p>
            <ul class="emp-rows">${[["Kayıtlı istihdam oranı", 76.7, 73.9, v => "%" + tr(v), 100, "Yüksek olan iyi"], ["İlk işi bulma süresi", 11.4, 14.2, v => tr(v) + " ay", 18, "Kısa olan iyi"], ["Alanıyla uyumlu işte çalışan", 56.1, 56.7, v => "%" + tr(v), 100, "Ücretli çalışanlar içinde"]].map(([t, a, b, f, m, n]) =>
              `<li><p><b>${t}</b><small>${n}</small></p><span class="emp-bar k1"><u style="width:${100 * a / m}%"></u><b>${f(a)}</b></span><span class="emp-bar k2"><u style="width:${100 * b / m}%"></u><b>${f(b)}</b></span></li>`).join("")}</ul>
            <p class="src">Kaynak: <a href="${FACTS.bitIs.u}" target="_blank" rel="noopener">TÜİK 2025, Ekonomist</a></p></div>
          <div class="emp-card"><h3>Öğrenciler ne düşünüyor?</h3>${share100([["Emin değil", 46.6], ["İnanıyor", 41.8], ["Bulamayacağını düşünüyor", 11.6]], ["%58,2", "emin değil ya da umutsuz"])}
            <p class="emp-q">“Mezun olduktan sonra 6 ay içinde iş bulabilecek miyim?”</p>
            <p class="src">Kaynak: <a href="${SRC.youthall[1]}" target="_blank" rel="noopener">Youthall Gençlik Raporu 2025</a>, soruyu yanıtlayan 2.763 üniversite öğrencisi</p></div>
          <div class="emp-card emp-n"><b>${FACTS.ogrenci.n}</b><p>${FACTS.ogrenci.t}.</p><p class="src">Kaynak: <a href="${FACTS.ogrenci.u}" target="_blank" rel="noopener">${FACTS.ogrenci.s}</a></p>
            <b>${FACTS.ilo.n}</b><p>Dünyada işini kaybetmekten endişe ediyor.</p><p class="src">Kaynak: <a href="${FACTS.ilo.u}" target="_blank" rel="noopener">${FACTS.ilo.s}</a></p></div>
        </div>
        <h3 class="voices-h">Herkes farklı şey söylüyor: Yazılım bitti mi, bitmedi mi?</h3>
        ${typeof voicesHtml === "function" ? voicesHtml() : ""}
        <div class="emp-go"><p>Ayrıntısı, grafikleri ve kaynaklarıyla:</p>${QUESTIONS[0].parts.map(([at, t]) => `<a href="#v-is" data-enter="is" data-at="${at}">${t}</a>`).join("")}</div></section>

      <section class="sec" id="s-fark" aria-labelledby="h-fark">${head("fark", "Neden Skadi", "Bugün öğrencinin elinde ne var?")}
        <div class="cmp" role="table" aria-label="Alternatiflerle karşılaştırma"><div class="cmp-row cmp-head" role="row"><span role="columnheader"></span>${COMPARE.cols.map(c => `<span role="columnheader">${c}</span>`).join("")}</div>
        ${COMPARE.rows.map(r => `<div class="cmp-row${r.us ? " us" : ""}" role="row"><div role="rowheader"><b>${r.n}</b><small>${r.e}</small><p>${r.note}</p></div>${r.v.map((v, k) => `<span role="cell" data-col="${COMPARE.cols[k]}">${tick(v)}</span>`).join("")}</div>`).join("")}</div>
        <p class="note center">Skadi bir tedavi veya teşhis aracı değildir. Kaygın günlük hayatını etkiliyorsa <a href="#yardim">bu sayfaya</a> bak.</p></section>`;
  },  kaygi() {
    return `${steps(0)}<h1>Seni en çok ne kaygılandırıyor?</h1>
    <p class="lead">Sana en yakın cümleye dokun. Birlikte biraz daha yakından bakalım.</p>
    ${clarityScale("a", "Başlamadan önce: bu hafta ne öğreneceğin konusunda şu an ne kadar netsin?")}
    <div class="worries">${WORRIES.map(w => `<button type="button" data-worry="${w.id}" aria-pressed="${state.worry === w.id}"><span class="say">${w.say}</span><span class="ask">${w.ask}</span><span class="arrow" aria-hidden="true">→</span></button>`).join("")}</div>`;
  },
  bakis() {
    return `${steps(1)}${worryBody(WORRIES.find(x => x.id === state.worry))}
    <p class="row-acts"><button class="go" data-go="dene">Küçük bir adım at</button> <button type="button" class="plain" data-go="kaygi">Başka bir cümle seç</button></p>`;
  },  dene() {
    const F = FIELDS[state.trial];
    return `${state.worry ? steps(2) : '<p class="said">Kendine bak</p>'}<h1>Bir saatliğine neyi merak edersin?</h1><p class="lead">Seçtiğin şey bir kariyer kararı değil. Yalnızca bir saat.</p>
    <div class="trials">${Object.entries(FIELDS).map(([k, x]) => `<button type="button" data-trial="${k}" aria-pressed="${state.trial === k}">${x.wonder}</button>`).join("")}</div>
    ${F ? `<section class="card" aria-live="polite"><p>${F.trial}</p><p class="q">Sonunda kendine sor: ${F.like}</p><p><a href="#m-${state.trial}">${ROLES[state.trial].t} mesleğine bak →</a></p></section>` : ""}
    <section class="extra"><h2>Meraklısına</h2><p>Nelere ilgi duyduğunu küçük bir testle görebilirsin. Zorunlu değil.</p><p><button class="plain" data-go="ilgi">Nelere ilgin var?</button></p></section>
    <p class="note">Kaygın uykunu, derslerini veya günlük hayatını etkiliyorsa bunu tek başına taşımak zorunda değilsin. Üniversitenin psikolojik danışma birimine başvurabilirsin. <a href="#yardim">Nereye başvurabilirim?</a></p>`;
  },
  ilgi() {
    // Her cevap bir seçenek listesidir (birden fazla seçilebilir). Eski kayıtlardaki tek sayılar listeye çevrilir.
    const likes = state.likes.map(x => Array.isArray(x) ? x : [x]);
    const n = INTERESTS.length, done = likes.length >= n, i = Math.min(likes.length, n - 1);
    if (!done) {
      const Q = INTERESTS[i], sel = QUIZ.i === i ? QUIZ.sel : (QUIZ.i = i, QUIZ.sel = []);
      return `<p class="said">Kendine bak</p><h1>Nelere ilgin var?</h1>
      <p class="lead">Ne bildiğini değil, neyi merak ettiğini soruyoruz. Doğru ya da yanlış cevap yok. Sana uyan seçeneklerin hepsini işaretleyebilirsin.</p>
      <section class="quiz" aria-labelledby="quiz-q"><p class="quiz-n">Soru ${i + 1} / ${n}</p><div class="quiz-bar" aria-hidden="true"><u style="width:${100 * i / n}%"></u></div>
      <h2 id="quiz-q">${Q.q}</h2><p class="quiz-hint">Birden fazla seçebilirsin.</p>
      <div class="quiz-o" role="group" aria-labelledby="quiz-q">${Q.o.map(([t], j) => `<button type="button" data-like="${j}" aria-pressed="${sel.includes(j)}"><span class="box" aria-hidden="true"></span><span class="say">${t}</span></button>`).join("")}</div>
      <p class="quiz-acts">${i ? `<button type="button" class="plain" data-like-back>← Önceki soru</button>` : ""}<button type="button" class="plain" data-like-skip>Bu soruyu geç</button><button type="button" class="go" data-like-next ${sel.length ? "" : "disabled"}>${i === n - 1 ? "Sonucu gör" : "Devam"} →</button></p></section>
      <p class="note">Bu bir kişilik testi değil. Cevaplarını yalnızca ilanlardaki alanlarla eşleştiriyoruz.</p>`;
    }
    // Dengeli puan: bir alan kaç soruda seçenek olarak çıktıysa o kadar soruda seçilebilir; işaret sayısı bu olasılığa bölünür.
    // Böylece seçeneklerde daha sık geçen alanlar (ör. yapay zekâ) sonuca kendiliğinden ağır basmaz.
    const score = {}, why = {}, poss = {};
    INTERESTS.forEach(Q => new Set(Q.o.flatMap(o => o[1])).forEach(f => poss[f] = (poss[f] || 0) + 1));
    likes.forEach((js, k) => js.forEach(j => { const o = INTERESTS[k].o[j]; if (!o) return; o[1].forEach(f => { score[f] = (score[f] || 0) + 1; (why[f] ||= []).push(o[0]); }); }));
    const fit = f => (score[f] || 0) / (poss[f] || 1);
    const order = Object.keys(FIELDS).filter(f => score[f]).sort((a, b) => fit(b) - fit(a) || score[b] - score[a]);
    const shown = order.length ? order.slice(0, 3) : Object.keys(FIELDS);
    const max = Math.max(.01, ...Object.keys(FIELDS).map(fit));
    const answered = likes.filter(x => x.length).length;
    const meter = f => `<li><span>${FIELDS[f].name}</span><i aria-hidden="true">${Array.from({ length: 5 }, (_, k) => `<b class="${k < Math.round(5 * fit(f) / max) ? "on" : ""}"></b>`).join("")}</i><small>${score[f] ? `${score[f]} işaret` : "işaret yok"}</small></li>`;
    const card = (f, k) => { const R = ROLES[f], F = FIELDS[f], ps = pool("dunya", f), top = topSkills(ps).slice(0, 4).map(x => x[0]);
      return `<article class="like-card"><div class="like-n" aria-hidden="true">${k + 1}</div><div class="like-body">
        <h2>${F.name}</h2><p class="like-role">${R.t}</p><p>${R.d}</p>
        ${why[f] ? `<div class="like-why"><b>Bu sonucu neden aldın?</b><ul>${[...new Set(why[f])].slice(0, 4).map(x => `<li>“${x}”</li>`).join("")}</ul>${new Set(why[f]).size > 4 ? `<p class="note">ve ${new Set(why[f]).size - 4} cevabın daha bu yönü işaret etti.</p>` : ""}</div>` : ""}
        ${top.length ? `<div class="like-skills"><span>İlanlarda en sık geçenler</span><div>${top.map(s => `<button type="button" class="chip-i" data-info="${esc(s)}">${esc(s)}</button>`).join("")}</div></div>` : ""}
        <div class="like-try"><b>Bir saat dene</b><p>${F.trial}</p><p class="q">Sonunda kendine sor: ${F.like}</p></div>
        <p class="like-acts"><a class="go" href="#m-${f}">Mesleğe bak →</a></p></div></article>`; };
    return `<p class="said">Kendine bak</p><h1>${!order.length ? "Her yöne bir göz atabilirsin" : order.length === 1 ? "Merakın bu yöne işaret ediyor" : "Merakın bu yönlere işaret ediyor"}</h1>
    <p class="lead">${order.length ? "Cevaplarında en çok öne çıkan alanlar aşağıda. Bunlar bir karar değil, bakmaya değer yönler." : "Henüz bir yön seçmemen çok normal. Aşağıdaki alanlardan hangisi ilgini çekerse ona bir saat ayırabilirsin."}</p>
    ${order.length ? `<section class="like-map" aria-label="Cevaplarının alanlara dağılımı"><h2>Cevapların hangi alanları işaret etti?</h2><p class="note">${answered} soruya cevap verdin. Noktalar, her alanın seçeneklerde kaç kez yer aldığına göre dengelendi; hiçbir alan sırf daha sık seçenek olduğu için öne çıkmaz.</p><ul>${Object.keys(FIELDS).sort((a, b) => fit(b) - fit(a) || (score[b] || 0) - (score[a] || 0)).map(meter).join("")}</ul></section>` : ""}
    <div class="like-list">${shown.map(card).join("")}</div>
    <p class="note">Programını ve hızını sen belirlersin; biz yalnızca yön gösteriyoruz.</p>
    <p class="row-acts"><button type="button" class="plain" data-like-reset>Testi yeniden çöz</button></p>`;
  },
  beceri() {
    const groups = {};
    Object.entries(DATA.skills).forEach(([s, g]) => (groups[g] ||= []).push(s));
    return `<p class="said">Meraklısına</p><h1>Neleri biliyorsun?</h1>
    <p class="lead">Derste görüp küçük bir şey yapabildiğin her şeyi say. Hiçbirini bilmiyorsan boş geçebilirsin.</p>
    <p class="alt-test">Henüz pek bir şey bilmiyorsan sorun değil. <a href="#ilgi">Nelere ilgin var?</a> testi bilgi değil merak sorar ve yüzde göstermez.</p>
    ${Object.entries(groups).map(([g, ss]) => `<section class="group"><h2>${g}</h2><div class="chips">${ss.map(s =>
      `<button type="button" data-skill="${esc(s)}" aria-pressed="${state.skills.includes(s)}">${esc(s)}</button>`).join("")}</div></section>`).join("")}
    <div class="dock"><span id="count">${state.skills.length} beceri seçili</span><button class="go" data-go="sonuc">Sonucu gör</button></div>`;
  },
  sonuc() {
    const w = WORRIES.find(x => x.id === state.worry), have = new Set(state.skills);
    const ranked = rank(have);
    const field = state.field || ranked[0].f, ps = pool(state.region, field);
    const small = ps.length < SMALL, tops = topSkills(ps).slice(0, 8);
    const ai = w && w.id === "yz" ? (() => { const all = pool("dunya"); const n = all.filter(p => p.skills.some(s => DATA.skills[s] === "Yapay zekâ")).length;
      return `<p class="fact"><b>%${pct(n, all.length)}</b> topladığımız ${all.length} dünya ilanından en az bir yapay zekâ becerisi geçenler. Kalan ilanlarda geçmiyor.</p>`; })() : "";
    const mlProbs = predictFieldAI(have);
    const mlHtml = mlProbs ? (() => {
      const mm = AI.modelMeta || {};
      const top3 = mlProbs.slice(0, 3).map(x => `<b>${FIELDS[x.f].name}</b> %${x.p}`).join(" · ");
      return `<p class="fact"><b>ML alan tahmini (çevrimdışı):</b> Seçtiğin beceriler istatistiksel olarak en çok ${top3} profillerine benziyor. <span class="note">(Model, 11 alan arasından görmediği şirketlerin ilanlarında doğru alanı %${Math.round((mm.accuracy || 0) * 100)} oranında ilk sırada, %${Math.round((mm.top2Accuracy || 0) * 100)} oranında ilk iki tahmininde buluyor. Rastgele tahmin %9, hep en kalabalık alanı söylemek %${Math.round((mm.baselineAccuracy || 0) * 100)} tutturur. Bu yüzden tek alan değil ilk üç alan gösteriliyor.)</span></p>`;
    })() : "";
    const restore = state.backup ? `<p class="fact">Paylaşılan bir sonucu görüyorsun. Kendi ${state.backup.skills.length} becerin saklı. <button type="button" class="link" data-restore>Kendi seçimlerime dön</button> <button type="button" class="link" data-keep>Bunu benimki yap</button></p>` : "";
    return `<p class="said">Meraklısına</p><h1>Bildiklerin nereye yakın?</h1>${restore}${ai}${mlHtml}    <h2>Bildiklerinle yollara yakınlığın</h2><p class="note">Yüzde, o alandaki ilanların istediği becerilerden ortalama ne kadarını bildiğin. İşe alınma ihtimalin değil. <button type="button" class="link" data-pop="yuzde">Bu yüzde ne demek?</button></p>
    <div class="paths">${ranked.map(x => `<button type="button" data-field="${x.f}" aria-pressed="${x.f === field}"><span>${FIELDS[x.f].name}</span><i><u style="width:${x.n < SMALL ? 0 : x.r}%"></u></i><b>${x.n < SMALL ? "az veri" : "%" + x.r}</b></button>`).join("")}</div>
    <section class="detail"><div class="row"><h2>${FIELDS[field].name}</h2><div class="seg" role="group" aria-label="İlan seti">
      ${[["dunya", "Dünya"], ["tr", "Türkiye"]].map(([r, t]) => `<button type="button" data-region="${r}" aria-pressed="${state.region === r}">${t}</button>`).join("")}</div></div>
    ${!ps.length ? `<p>Bu alanda Türkiye'den ilan bulamadık.</p>` : small
      ? `<p>Yalnızca ${ps.length} ilan var. Yüzde vermek yanıltıcı olur, bu yüzden ilanların kendisini gösteriyoruz.</p>
         <ul class="jobs">${ps.map(p => `<li><a href="${link(p.url)}" target="_blank" rel="noopener">${esc(p.title)}</a> <span>${firm(p.company)}, istenen ${p.skills.length} beceriden ${known(p, have)} tanesini biliyorsun</span></li>`).join("")}</ul>`
      : `<p>${ps.length} ilanın istediği becerilerin ortalama <b>%${Math.round(closeness(ps, have))}</b> kadarını biliyorsun. ${ps.filter(p => p.junior).length} tanesinin başlığında staj veya yeni mezun yazıyor.</p>
         <h3>En çok istenenler</h3><p class="note">Ayrıntısını görmek için bir beceriye dokun.</p><ul class="bars">${tops.map(([s, n]) => `<li class="${have.has(s) ? "have" : ""}"><button type="button" data-info="${esc(s)}"><span>${esc(s)}${have.has(s) ? " ✓" : ""}</span><i><u style="width:${pct(n, ps.length)}%"></u></i><b>%${pct(n, ps.length)}</b></button></li>`).join("")}</ul>`}
    </section><p><button class="go" data-go="adim">Adımımı göster</button> <a class="ghost" href="#endeks">Piyasanın genel resmi →</a> <button type="button" class="plain" data-share>Bu sonucu paylaş</button></p><p class="note" id="shared" aria-live="polite"></p>${contextResearchLinks(field)}`;
  },
  adim() {
    const have = new Set(state.skills);
    const field = state.field || rank(have)[0].f;
    const ps = pool("dunya", field), now = closeness(ps, have), g = gains(ps, have), F = FIELDS[field], r = Math.round;
    const first = g.length ? g[0][0] : null;
    const trial = !state.skills.length;
    // Zaman planı yok: yalnızca yön gösteririz. Programını kişi kendisi kurar.
    const learn = ps.length < SMALL ? `<p>Bu alanda yalnızca ${ps.length} dünya ilanı var. Yüzde yerine meslek referanslarına ve ilan bağlantılarına bak.</p>` : first ? `<p>${esc(first)}, ${F.name.toLocaleLowerCase("tr")} ilanlarının %${pct(ps.filter(p => p.skills.includes(first)).length, ps.length)} kadarında isteniyor. Öğrenirsen bu alana yakınlığın %${r(now)} yerine <b>%${r(now + g[0][1])}</b> olur.</p>` : "<p>Bu alanda listemizdeki becerilerin hepsini biliyorsun. Bildiklerini gösteren bir proje iyi bir sonraki adım olabilir.</p>";
    return `<p class="said">Meraklısına</p><h1>${trial ? `${F.name}: bir saatlik deneme` : first ? `Yakınlığını en çok artıran beceri: ${esc(first)}` : "Bildiklerini bir projede göster"}</h1>
    <section class="card">${trial ? `<p>${F.trial}</p><p class="q">Sonunda kendine sor: ${F.like}</p>` : `${learn}<p>Denemek istersen: ${F.trial}</p>`}</section>${first ? academicSkillMarkup(first) : ""}
    ${!trial && ps.length >= SMALL && g.length > 2 ? `<p class="note">Etkisi büyük diğer beceriler: ${g.slice(1, 4).map(x => `<button type="button" class="link" data-info="${esc(x[0])}">${esc(x[0])}</button>`).join(", ")}. Hangisini ne zaman öğreneceğine sen karar verirsin.</p>` : ""}
    <p class="note">Öneri bu alandaki ${ps.length} dünya ilanından hesaplandı; bunların %${pct(ps.filter(p => p.junior).length, ps.length)} kadarının başlığında staj veya yeni mezun geçiyor. Türkiye'de bu alanda ${pool("tr", field).length} ilan var: <a href="#turkiye" data-trgo="${field}">listeye bak</a>.</p>
    ${contextResearchLinks(field)}
    ${academicRolePlan(field)}
    ${clarityScale("b", "Peki şimdi, bu hafta ne öğreneceğin konusunda ne kadar netsin?")}
    ${state.clarity && state.clarity.a && state.clarity.b ? `<p class="fact"><b>${state.clarity.a} → ${state.clarity.b}</b> Başta ve şimdi ne kadar net hissettiğin (5 üzerinden). Bu yalnızca bu cihazda tutulur.</p>` : ""}
    <p class="note">Kaygın uykunu, derslerini veya günlük hayatını etkiliyorsa bunu tek başına taşımak zorunda değilsin. Üniversitenin psikolojik danışma birimine başvurabilirsin. <a href="#yardim">Nereye başvurabilirim?</a></p>
    <p><button class="plain" data-go="sonuc">Başka bir yola bak</button> <button class="plain" data-reset>Baştan başla</button></p>`;
  },
  arastirma: () => researchView(),
  kanit: () => extendedView(),
  akademik: () => academicView(),
  endeks: () => endeksView(),
  veri: () => veriView(),
  meslek: () => meslekView(),
  sohbet: () => window.sohbetView ? sohbetView() : "",
  turkiye() {
    const all = pool("tr"), have = new Set(state.skills), f = trView.field, jr = trView.junior;
    const ps = all.filter(p => (!f || p.field === f) && (!jr || p.junior));
    const fs = Object.keys(FIELDS).filter(k => all.some(p => p.field === k));
    if (f && !fs.includes(f)) { trView.field = ""; return views.turkiye(); }
    const name = firm;
    return `<p class="said">İlanlar</p><h1>Türkiye'deki açık ilanlar</h1>
    <p class="lead">${OZ && OZ.updated === DATA.meta.updated ? `<a href="#veri">Arşivdeki ${OZ.regions.tr || 0} Türkiye ilanı</a> arasından en az` : "En az"} ${DATA.meta.minSkills} beceri belirleyebildiğimiz ${all.length} ilanı burada görebilirsin. Bu ilanlar ${new Set(all.map(p => p.company)).size} şirketten geliyor.</p>
    <div class="seg wrap" role="group" aria-label="Alan"><button type="button" data-trf="" aria-pressed="${!f}">Hepsi ${all.length}</button>${fs.map(k => `<button type="button" data-trf="${k}" aria-pressed="${f === k}">${FIELDS[k].name} ${all.filter(p => p.field === k).length}</button>`).join("")}</div>
    <p><label class="check"><input type="checkbox" data-trj ${jr ? "checked" : ""}> Yalnızca staj ve yeni mezun ilanları (${all.filter(p => p.junior).length})</label></p>
    ${have.size ? `<p class="note">Seçtiğin ${have.size} beceri ✓ ile işaretli.</p>` : `<p class="note">Bildiklerini <a href="#endeks">Beceri Sihirbazı'nda seçersen</a> ilanlarda işaretlenir.</p>`}
    ${ps.length ? `<ul class="trlist">${ps.slice().sort((a, b) => b.junior - a.junior || known(b, have) / b.skills.length - known(a, have) / a.skills.length).map(p => `<li>
      <div class="trhead"><a href="${link(p.url)}" target="_blank" rel="noopener">${esc(p.title)}</a>${p.junior ? '<em class="badge">Yeni mezuna açık</em>' : ""}</div>
      <p class="trmeta">${name(p.company)} · ${FIELDS[p.field].name}${have.size ? ` · istenen ${p.skills.length} beceriden ${known(p, have)} tanesini biliyorsun` : ""}</p>
      <div class="chips mini">${p.skills.map(s => `<span class="${have.has(s) ? "have" : ""}">${esc(s)}${have.has(s) ? " ✓" : ""}</span>`).join("")}</div></li>`).join("")}</ul>`
      : `<p>Bu seçimde ilan yok.</p>`}
    <p class="note">Kaynak: şirketlerin kendi ilan sayfaları (Lever, Greenhouse, Ashby, Recruitee, SmartRecruiters) ve Workable'ın herkese açık Türkiye araması. Kariyer.net, LinkedIn gibi sitelerdeki ilanlar burada yok. <a href="#nasil">Yöntem</a></p>`;
  },
  nasil() {
    const m = DATA.meta, n = r => pool(r).length;
    return `<h1>Nasıl çalışır?</h1>
    <p class="lead">Skadi bildiklerini şirketlerin açık iş ilanlarıyla karşılaştırır. Burada verinin nereden geldiğini, hesabın nasıl yapıldığını, ne kadar doğru olduğunu ve neyi bilmediğimizi yazıyoruz.</p>
    <div class="prose"><h2>Veri</h2><p>${m.companies} şirketten ${n("dunya")} dünya ve ${n("tr")} Türkiye ilanı. Son güncelleme: ${m.updated.split("-").reverse().join(".")}. İlanlar Lever, Greenhouse, Ashby, Recruitee ve SmartRecruiters'ın şirketlerin kendi ilanlarını yayınladığı herkese açık kaynaklarından ve Workable'ın herkese açık Türkiye aramasından geliyor. Kazınmasına izin verilmeyen ilan sitelerine istek atmıyoruz. Açık ilanlar piyasanın yalnızca görünen kısmı; bu yüzden sonuçları TÜİK ve geniş anketlerle birlikte okuyoruz (<a href="#veri">Açık veri</a> sayfasında “kör nokta” bölümü).</p>
    <h2>Resmî istatistikler</h2><p>Meslek büyümesi ve ücret ABD Çalışma İstatistikleri Bürosu'nun (BLS) <a href="https://www.bls.gov/ooh/" target="_blank" rel="noopener">Meslek Görünümü El Kitabı</a>'ndan: 2025-35 projeksiyonu ve Mayıs 2025 medyan yıllık ücret. ABD verisidir; Türkiye'yi göstermez, meslekleri birbiriyle kıyaslamak için kullanıyoruz. ${Object.values(ROLES).filter(r => r.bls.near).map(r => r.t).join(", ")} için BLS'de birebir karşılık olmadığından en yakın meslek kullanıldı ve bu her yerde belirtildi.</p>
    <p>Türkiye rakamları TÜİK'in Yükseköğretim İstihdam Göstergeleri 2025 çalışmasından. TÜİK'in veri portalını otomatik okuyamadığımız için rakamları bu bülteni aktaran <a href="${FACTS.bitIs.u}" target="_blank" rel="noopener">habere</a> dayanarak yazdık.</p>
    <h2>Hesap</h2><p>Her ilan için istenen becerilerin kaçını bildiğine bakar, bütün ilanların ortalamasını alırız. Sana önerilen beceri, bu ortalamayı en çok artıran beceridir.</p><p>Her ilanda bir becerinin katkısı, o ilanın istediği beceri sayısına bölünmüş eşit bir paydır. Katkılar birbirinden bağımsız toplandığı için en büyük katkıyı seçmek kesin en iyi seçimdir. İlk üç öneri de, üç becerilik bütün seçenekler arasında en iyisidir.</p>
    <h2>Neyi bilmiyoruz?</h2><ul><li>Bu ilanlar bütün iş piyasasını temsil etmez. Teknoloji şirketleri ağırlıktadır.</li><li>Dünya ilanları Türkiye'deki talebi birebir yansıtmaz.</li><li>Kıdemli ve yönetici ilanlarını dünya setinden çıkardık, çünkü burası öğrenciler için. Türkiye setinde ilan az olduğu için kıdemliler de duruyor.</li><li>Dünya setinde bir yıldan eski ilanları almadık. Türkiye setinde iki yıldan eski ilanlar dışlanıyor (oyun stüdyoları aynı ilanı uzun süre açık tutuyor).</li><li>Türkiye verisi Lever, Ashby, Greenhouse, SmartRecruiters ve Recruitee kullanan, çoğu İstanbul\'daki teknoloji ve oyun şirketlerinden geliyor. Kariyer.net gibi sitelerdeki ilanlar burada yok.</li><li>${m.minSkills} beceriden az yazan ilanları çıkardık, dünya setinde şirket başına en çok ${m.cap} ilan aldık.</li><li>Beceriler otomatik bulunur, hata olabilir.</li></ul>
    <h2>Doğruluk kontrolü</h2><p>${CHECK.date} tarihinde ${CHECK.n} rastgele ilanda (${CHECK.tr} Türkiye, ${CHECK.n - CHECK.tr} dünya) bulunan her becerinin ilan metninde nerede geçtiğine tek tek bakıldı. ${CHECK.skills} becerinin <b>${CHECK.right}</b> tanesi gerçekten ilanın istediği bir beceriydi (%${pct(CHECK.right, CHECK.skills)}). Yanlışların çoğu şirket tanıtım paragrafından geliyordu. Alan sınıflandırması ${CHECK.n} ilanın ${CHECK.fields} tanesinde doğruydu; yanlış çıkan ${CHECK.n - CHECK.fields} başlık kuralı düzeltildi. Bu ölçüm 6 alanlı ilk sürümde yapıldı.</p><p>Bugünkü 11 alanlı sınıflandırma, her alandan seçilen ${CHECK40.n} ilanın tam metni okunarak yeniden ölçüldü: alan ${CHECK40.n} ilanın ${CHECK40.field} tanesinde doğru (κ ${CHECK40.kappa}); bulunan becerilerin %${String(CHECK40.p).replace(".", ",")} kadarı gerçekten isteniyor, ilanın istediği sözlükteki becerilerin %${String(CHECK40.r).replace(".", ",")} kadarı bulunuyor. Bu ölçümde etiketleri bir yapay zekâ koydu; ekipten birinin bağımsız etiketlemesi bekleniyor.</p><p class="note">${CHECK.by} Sözlükte olmayan beceriler (ör. C dili) ölçüme girmedi.</p>
    <h2>Gizlilik</h2><p>Hesap yok. Seçimlerin yalnızca bu cihazda saklanır, bize gönderilmez. Skadi AI anahtarsız modda da hiçbir şey göndermez. Kendi OpenRouter anahtarını girersen yalnızca sohbet mesajların ve seçtiğin beceriler yanıt üretmek için OpenRouter'a gider.</p></div><button class="go" data-go="endeks">Bildiklerimi karşılaştır</button>`;
  },
};
for (const [k, p] of Object.entries(PAGES)) views[k] = () => `<p class="said">${p.group}</p><h1>${p.h}</h1><div class="prose">${p.body}</div>${p.facts ? `<div class="facts">${p.facts.map(fact).join("")}</div>` : ""}`;
if (SHOW_SPEAKERS) for (const [k, v] of Object.entries(VOICES)) views["kisi-" + k] = () => `<div class="person"><img src="${commons(PHOTOS[k].file, 1280)}" alt="${PHOTOS[k].alt}" style="object-position:${PHOTOS[k].at}"><div><p class="said">Konuşanlar</p><h1>${v.who}</h1><p class="lead">${v.role}</p></div></div>
  <blockquote class="quote">“${v.quote}”</blockquote><p class="by">${v.where}. <a href="${v.url}" target="_blank" rel="noopener">${v.src}</a></p>
  <h2>Görüşünün özeti</h2><p class="prose">${v.gist}</p>
  <p class="note">Fotoğraf: <a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(PHOTOS[k].file)}" target="_blank" rel="noopener">${PHOTOS[k].by}, 2024 Nobel konferansı</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.tr" target="_blank" rel="noopener">CC BY-SA 4.0</a>. Adı geçen kişilerin bu projeyle bağlantısı yoktur.</p>${others("Diğer konuşanlar", MENU[2].items, "kisi-" + k)}`;

/* ---------- üst menü ---------- */
const menu = (() => {
  const nav = $("#menu"), burger = $(".burger"), wide = matchMedia("(min-width:1081px)");
  nav.innerHTML = MENU.map((m, i) => m.items
    ? `<div class="m${m.go ? " split" : ""}">${m.go ? `<a href="#${m.go}" data-t="menu-${i}">${m.t}</a><button type="button" class="caret" aria-expanded="false" aria-controls="sub-${i}" aria-label="${m.t} alt menüsü"></button>` : `<button type="button" aria-expanded="false" aria-controls="sub-${i}" data-t="menu-${i}">${m.t}</button>`}<div class="sub" id="sub-${i}">${m.items.map(([l, v]) => `<a href="#${v}">${l}</a>`).join("")}</div></div>`
    : m.guide ? `<div class="m guide"><a href="#" data-guide role="button" data-t="menu-${i}">${m.t}</a></div>`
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
    if ("guide" in a.dataset) { e.preventDefault(); close(); showGuide(); return; }
    if (a.hash.startsWith("#v-") && document.body.dataset.view === "ana") { e.preventDefault(); portal.enter(a.hash.slice(3)); }
    if (a.hash === "#ekip") { e.preventDefault(); $("#ekip").scrollIntoView({ behavior: document.documentElement.dataset.motion === "off" ? "auto" : "smooth" }); }
    close();
  });
  document.addEventListener("click", e => { if (!e.target.closest("header")) close(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") { const b = $(".m.open button"); close(); if (b && b.parentNode.contains(document.activeElement)) b.focus(); } });
  nav.addEventListener("focusout", e => { if (e.relatedTarget && !nav.contains(e.relatedTarget) && wide.matches) open(null); });
  return { mark: v => (document.querySelector(".ai-btn")?.toggleAttribute("aria-current", v === "sohbet"), nav.querySelectorAll("a").forEach(a => { const on = a.hash === "#" + (v === "meslek" ? "m-" + ROLE : v); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); a.closest(".m").classList.toggle("here", !!a.closest(".m").querySelector("[aria-current]")); })) };
})();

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
let panelObserver, railObserver, homeScrollY = 0;
function startPanels() {
  const panels = [...document.querySelectorAll(".panel")], strip = $(".strip"), rail = $(".home-rail");
  // Yaklaşınca açılır; ekrandan çıkınca çizim durur, böylece bilgisayar yorulmaz.
  const io = panelObserver = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add("open"); e.target.classList.toggle("live", e.isIntersecting); }), { rootMargin: "0px 0px -22% 0px" });
  panels.forEach(p => io.observe(p));
  // Güvenlik ağı: gözlemci geç tetiklenen tarayıcılarda (uygulama içi tarayıcılar) ekrandaki kartlar boş kalmasın.
  const showVisible = () => panels.forEach(p => { if (p.getBoundingClientRect().top < innerHeight) p.classList.add("open"); });
  requestAnimationFrame(showVisible); setTimeout(showVisible, 1200);
  if (strip) {
    const here = new IntersectionObserver(es => es.forEach(e => {
      const a = strip.querySelector(`[href="#${e.target.id}"]`);
      if (!a) return;
      if (!e.isIntersecting) { a.removeAttribute("aria-current"); return; }
      a.setAttribute("aria-current", "true"); strip.scrollTo({ left: a.offsetLeft - (strip.clientWidth - a.offsetWidth) / 2, behavior: document.documentElement.dataset.motion === "off" ? "auto" : "smooth" });
    }), { rootMargin: "-45% 0px -54% 0px" });
    panels.forEach(p => here.observe(p));
  }
  railObserver?.disconnect();
  if (rail) {
    const links = [...rail.querySelectorAll("a")];
    const secs = links.map(a => document.getElementById(a.getAttribute("href").slice(1))).filter(Boolean);
    railObserver = new IntersectionObserver(es => {
      const vis = es.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (!vis.length) return;
      const curId = vis[0].target.id;
      links.forEach(a => {
        const on = a.getAttribute("href") === "#" + curId;
        if (on) {
          a.setAttribute("aria-current", "true");
          if (innerWidth < 1220) rail.scrollTo({ left: a.offsetLeft - (rail.clientWidth - a.offsetWidth) / 2, behavior: document.documentElement.dataset.motion === "off" ? "auto" : "smooth" });
        } else a.removeAttribute("aria-current");
      });
    }, { rootMargin: "-25% 0px -65% 0px" });
    secs.forEach(s => railObserver.observe(s));
  }
}

const trView = { field: "", junior: false };
const QUIZ = { i: -1, sel: [] }; // ilgi testinde o an seçili olan seçenekler

/* ---------- erişilebilirlik: ipucu çubuklarının adı ---------- */
// Grafik çubukları klavyeyle odaklanabilir ama içleri boştu; ekran okuyucu "boş" okuyordu. İpucunu ad olarak ver.
function nameTips(root) { root.querySelectorAll('[tabindex="0"][data-tip]:not([aria-label])').forEach(e => { e.setAttribute("role", "img"); e.setAttribute("aria-label", e.dataset.tip); }); }
new MutationObserver(() => nameTips($("#app"))).observe($("#app"), { childList: true, subtree: true });

/* ---------- yönlendirme ---------- */
// Ana sayfadaki konumu o geçmiş kaydına yazar; sonradan yüklenen bölümler (piyasa nabzı) sayfayı uzatırsa bir kez daha uygular.
let saveY = 0;
const keepY = () => { if (document.body.dataset.view !== "ana" || portal.id) return; try { history.replaceState({ ...(history.state || {}), y: Math.round(scrollY) }, ""); } catch { /* sınır */ } };
addEventListener("scroll", () => { clearTimeout(saveY); saveY = setTimeout(keepY, 150); }, { passive: true });
// Bir bağlantıya basıldığı anda da yaz: sayfa değişmeden önceki son konum kesin kaydedilsin.
document.addEventListener("click", e => { if (e.target.closest("a[href^='#'],[data-go],[data-enter]")) keepY(); }, true);
addEventListener("pagehide", keepY);
function restoreHome(y) {
  bars.jump(); scrollTo({ top: y, behavior: "instant" });
  let moved = false; const off = () => { moved = true; }; addEventListener("wheel", off, { once: true, passive: true }); addEventListener("touchstart", off, { once: true, passive: true });
  [120, 400, 900].forEach(t => setTimeout(() => { if (!moved && document.body.dataset.view === "ana" && Math.abs(scrollY - y) > 2) scrollTo({ top: y, behavior: "instant" }); }, t));
}
// Açılışta gerekmeyen ağır veriler (O*NET ve genişletilmiş pilot, ~700 KB) sayfa açıldıktan sonra arka planda yüklenir.
let lazyStarted = false;
function loadLazyData() {
  if (lazyStarted) return; lazyStarted = true;
  const v = (document.querySelector('script[src*="app.js?v="]')?.src.split("v=")[1]) || "";
  let left = 2;
  for (const src of ["data/onet.js", "data/extended.js"]) {
    const s = document.createElement("script"); s.src = src + "?v=" + v;
    s.onload = s.onerror = () => { ONET = window.SKADI_ONET; EXTENDED = window.SKADI_EXTENDED;
      if (--left === 0 && ["meslek", "akademik", "kanit", "adim", "sonuc"].includes(document.body.dataset.view) && !pop.open) render(); };
    document.head.append(s);
  }
}
addEventListener("load", () => setTimeout(loadLazyData, 800));
function render(focus) {
  const app = $("#app");
  if (!DATA) { app.innerHTML = `<h1>İlan verisi henüz toplanmadı</h1><p class="lead">Proje klasöründe <code>python collector/run.py</code> komutunu çalıştırıp sayfayı yenile.</p>`; return; }
  let v = location.hash.slice(1);
  const deep = v.startsWith("v-") && portalInfo(v.slice(2)) ? v.slice(2) : "", jump = deep ? "s-" + deep : v.startsWith("s-") ? v : "";
  if (v.startsWith("sonuc?")) { const q = new URLSearchParams(v.slice(6)), b = (q.get("b") || "").split("|").filter(x => Object.hasOwn(DATA.skills, x)), a = q.get("a");
    // Paylaşılan bağlantı açanın kendi seçimlerini silmesin: farklıysa yedekle, sonuç sayfasında geri dönülebilsin.
    const same = b.length === state.skills.length && b.every(x => state.skills.includes(x));
    if (state.skills.length && !same && !state.backup) state.backup = { skills: state.skills, field: state.field };
    state = { ...state, skills: b, field: Object.hasOwn(FIELDS, a || "") ? a : null }; save(); history.replaceState(null, "", "#sonuc"); v = "sonuc"; }
  if (v.startsWith("m-") && Object.hasOwn(ROLES, v.slice(2))) { ROLE = v.slice(2); if (state.field !== ROLE) { state.field = ROLE; save(); } v = "meslek"; }
  if (!Object.hasOwn(views, v)) v = "ana";
  if (v === "bakis" && !WORRIES.some(w => w.id === state.worry)) v = "kaygi";
  if (pop.open) pop.close();
  document.body.dataset.view = v;
  panelObserver?.disconnect();
  railObserver?.disconnect();
  if (["meslek", "akademik", "kanit"].includes(v)) loadLazyData();
  app.innerHTML = views[v]();
  document.title = v === "ana" ? "Skadi" : `${$("#app h1").textContent} | Skadi`;
  slider.start(v === "ana"); menu.mark(v);
  document.dispatchEvent(new Event("skadi:render"));
  nameTips(app);
  if (v === "ana") startPanels();
  // Geri/ileri ile ana sayfaya dönülünce kalınan yer geçmiş kaydında saklı (yenilemeden de sağ çıkar).
  const back = v === "ana" && !deep && history.state && history.state.y > 0 ? history.state.y : 0;
  if (back && focus) { restoreHome(back); app.focus({ preventScroll: true }); return; }
  if (jump && document.getElementById(jump)) { bars.jump(); document.getElementById(jump).scrollIntoView({ behavior: "instant" }); if (deep) portal.open(deep, true); return; }
  if (v === "ana" && homeScrollY > 0 && focus) { restoreHome(homeScrollY); app.focus({ preventScroll: true }); return; }
  if (focus) { scrollTo({top: 0, behavior: "instant"}); app.focus({ preventScroll: true }); }
}
document.addEventListener("click", e => {
  // Logo ya da Keşfet: tek tıkla ana sayfanın en başı. Zaten ana sayfadaysak adres değişmez, bu yüzden elle başa kaydırılır.
  const a = e.target.closest('a[href="#ana"]'); if (!a) return;
  homeScrollY = 0;
  if (document.body.dataset.view === "ana" && (location.hash === "#ana" || !location.hash)) { e.preventDefault(); menu.close?.(); scrollTo({ top: 0, behavior: "instant" }); }
});
addEventListener("hashchange", () => {
  const h = location.hash.slice(1), home = document.body.dataset.view === "ana";
  if (home && h.startsWith("v-") && $(`#s-${CSS.escape(h.slice(2))}`)) { portal.open(h.slice(2)); return; }
  if (portal.id) {
    const homeTarget = !h || h === "ana" || h.startsWith("s-");
    portal.close(!homeTarget);
    if (homeTarget) return;
  }
  if (home && h && h !== "ana" && !h.startsWith("s-")) homeScrollY = scrollY;
  if (location.hash.startsWith("#s-")) bars.jump(); if (location.hash.startsWith("#s-") && document.getElementById(location.hash.slice(1))) return; render(true); });
$("#app").addEventListener("change", e => { if ("trj" in e.target.dataset) { trView.junior = e.target.checked; render(); $("[data-trj]")?.focus({ preventScroll: true }); } });
$("#app").addEventListener("click", e => {
  const a = e.target.closest("[data-trgo]"); if (a) trView.field = a.dataset.trgo;
  const row = e.target.closest(".lb tbody tr"); if (row && row.dataset.role && !e.target.closest("a,button")) { location.hash = "m-" + row.dataset.role; }
});
$("#app").addEventListener("click", e => {
  const into = e.target.closest("[data-enter]"), other = e.target.closest("a,button");
  if (into && (!other || other === into) && !e.ctrlKey && !e.metaKey && !e.shiftKey && !String(getSelection())) {
    e.preventDefault();
    const dp = DEPTS.find(x => x.id === into.dataset.dept);
    if (dp && dp.live && state.dept !== dp.id) { // meslek bölümünün başlığı seçilen bölüme göre değişir
      state.dept = dp.id; save(); const h = $("#h-meslekler"); if (h) h.textContent = `${dp.t} mezunu ne iş yapar?`;
      document.querySelectorAll(".depts [aria-current]").forEach(x => x.removeAttribute("aria-current")); into.setAttribute("aria-current", "true");
    }
    portal.enter(into.dataset.enter, into.dataset.at, "jump" in into.dataset); return;
  }
  const b = e.target.closest("button"); if (!b) return;
  const d = b.dataset;
  if (d.dept && b.classList.contains("dept")) {
    const dp = DEPTS.find(x => x.id === d.dept); if (!dp) return;
    state.dept = dp.id; LB.all = false; save();
    const h = $("#h-meslekler"); if (h) h.textContent = `${dp.t} mezunu ne iş yapar?`;
    document.querySelectorAll(".depts .dept").forEach(x => { const on = x === b; x.setAttribute("aria-pressed", on); on ? x.setAttribute("aria-current", "true") : x.removeAttribute("aria-current"); });
    $("#lb").innerHTML = leaderboard(); return;
  }
  if ("lball" in d) { LB.all = !LB.all; $("#lb").innerHTML = leaderboard(); $("[data-lball]")?.focus({ preventScroll: true }); return; }
  if (d.pop) { popup(...POPS[d.pop]); return; }
  if ("restore" in d && state.backup) { state = { ...state, ...state.backup, backup: null }; save(); render(); return; }
  if ("keep" in d) { state.backup = null; save(); render(); return; }
  if (d.clar) { state.clarity = { ...(state.clarity || {}), [d.clar]: +d.v }; save(); render(); $(`[data-clar="${d.clar}"][data-v="${d.v}"]`)?.focus({ preventScroll: true }); return; }
  if ("next" in d) { slider.next(); return; }
  if ("pause" in d) { slider.toggle(b); return; }
  if (d.info) { skillPopup(d.info); return; }
  if (d.go) { location.hash = d.go; return; }
  if ("share" in d) { const url = location.href.split("#")[0] + "#sonuc?b=" + state.skills.map(encodeURIComponent).join("|") + (state.field ? "&a=" + state.field : ""), out = $("#shared");
    const show = ok => { out.innerHTML = `${ok ? "Bağlantı kopyalandı. " : ""}Bu bağlantıyı açan aynı sonucu görür: <input class="sharebox" readonly value="${esc(url)}" aria-label="Paylaşım bağlantısı">`; out.querySelector("input").select(); };
    navigator.clipboard?.writeText(url).then(() => show(true), () => show(false)) ?? show(false); return; }
  if ("reset" in d) { state = { ...blank }; save(); location.hash = "kaygi"; return; }
  if (d.skill) {
    const on = !state.skills.includes(d.skill);
    state.skills = on ? [...state.skills, d.skill] : state.skills.filter(s => s !== d.skill);
    save();
    b.setAttribute("aria-pressed", on); $("#count").textContent = `${state.skills.length} beceri seçili`; return;
  }
  let sel;
  if (d.worry) { state.worry = d.worry; save(); location.hash = "bakis"; return; }
  if (d.like !== undefined) { const j = +d.like; QUIZ.sel = QUIZ.sel.includes(j) ? QUIZ.sel.filter(x => x !== j) : [...QUIZ.sel, j];
    b.setAttribute("aria-pressed", QUIZ.sel.includes(j)); $("[data-like-next]").disabled = !QUIZ.sel.length; return; }
  if ("likeNext" in d || "likeSkip" in d) { state.likes = [...state.likes, "likeSkip" in d ? [] : QUIZ.sel].slice(0, INTERESTS.length); QUIZ.i = -1; save(); render(); scrollTo({ top: 0, behavior: "instant" }); ($(".quiz-o button") || $("#app h1"))?.focus({ preventScroll: true }); return; }
  if ("likeBack" in d) { const prev = state.likes[state.likes.length - 1]; state.likes = state.likes.slice(0, -1); QUIZ.i = state.likes.length; QUIZ.sel = Array.isArray(prev) ? prev : prev == null ? [] : [prev]; save(); render(); $(".quiz-o button")?.focus({ preventScroll: true }); return; }
  if ("likeReset" in d) { state.likes = []; QUIZ.i = -1; save(); render(); scrollTo({ top: 0, behavior: "instant" }); $(".quiz-o button")?.focus({ preventScroll: true }); return; }
  if (d.trial) { state.trial = d.trial; sel = `[data-trial="${d.trial}"]`; }
  if (d.field) { state.field = d.field; sel = `[data-field="${d.field}"]`; }
  if (d.trf !== undefined) { trView.field = d.trf; sel = `[data-trf="${d.trf}"]`; render(); $(sel)?.focus({ preventScroll: true }); return; }
  if (d.lbs) { LB.dir = LB.sort === d.lbs ? -LB.dir : (d.lbs === "t" ? 1 : -1); LB.sort = d.lbs; $("#lb").innerHTML = leaderboard(); $(`[data-lbs="${d.lbs}"]`)?.focus({ preventScroll: true }); return; }
  if (d.region) { state.region = d.region; sel = `[data-region="${d.region}"]`; }
  if (sel) { save(); render(); $(sel)?.focus({ preventScroll: true }); }
});

// Çevrimdışı açılabilsin ve telefona uygulama gibi eklenebilsin.
// Çevrimdışı önbellek, sayfa tamamen açıldıktan sonra kurulur; ilk açılışla aynı anda indirme yapıp onu yavaşlatmasın.
if ("serviceWorker" in navigator && location.protocol !== "file:") addEventListener("load", () => setTimeout(() => navigator.serviceWorker.register("sw.js").catch(() => { /* desteklenmiyorsa site yine çalışır */ }), 4000));

/* ---------- kaynak notları: küçük (i) düğmesinin arkasında ----------
   Kaynak satırları ve yıldızlı açıklamalar sayfayı kalabalıklaştırmasın; (i) ile açılır. Ardışık notlar tek düğmede toplanır. */
const INFO_RE = /^\s*(Kaynak|Kaynaklar|\*|Dünya beklentisi|Fotoğraf|Veri kaynağı|Hesap:|Yöntem:|Not:)/i;
const isInfo = el => el.nodeType === 1 && !el.closest(".info-box,.popup,dialog,.like-why,.sk-info") && el.matches("p.src,p.note") && (el.matches(".src") || INFO_RE.test(el.textContent));
function infoize(root) {
  root.querySelectorAll?.("p.src,p.note").forEach(el => {
    if (!el.isConnected || el.dataset.inf || !isInfo(el)) return;
    const group = [el];
    for (let n = el.nextElementSibling; n && isInfo(n); n = n.nextElementSibling) group.push(n);
    group.forEach(x => x.dataset.inf = 1);
    const id = "inf-" + Math.random().toString(36).slice(2, 8);
    const wrap = document.createElement("div"); wrap.className = "info-wrap";
    wrap.innerHTML = `<button type="button" class="info-i" aria-expanded="false" aria-controls="${id}" title="Kaynak ve açıklama"><span aria-hidden="true">i</span><em>Kaynak</em></button><div class="info-box" id="${id}" hidden></div>`;
    el.before(wrap); wrap.lastChild.append(...group);
  });
}
new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => n.nodeType === 1 && (isInfo(n) ? infoize(n.parentNode) : infoize(n))))).observe(document.body, { childList: true, subtree: true });
infoize(document.body);
document.addEventListener("click", e => {
  const b = e.target.closest(".info-i"); if (!b) return;
  const box = document.getElementById(b.getAttribute("aria-controls")), on = b.getAttribute("aria-expanded") !== "true";
  b.setAttribute("aria-expanded", on); box.hidden = !on;
});
