// Beceri Endeksi: ilan verisinin genel resmi. Süzgeçler sayfadaki her şeyi birlikte değiştirir.
// Grafik kuralları: tek seri lacivert; "biliyorsun" turuncu + ✓ (renk tek başına taşımaz);
// Dünya/Türkiye karşılaştırması doğrulanmış mavi/yeşil çifti. Her değer tabloda da var.
const IX = { region: "dunya", field: "", junior: false, sort: "n", dir: -1, all: false };
const IX_WORLD = "#257de0", IX_TR = "#00b894";

function endeksView() {
  const have = new Set(state.skills), m = DATA.meta, date = m.updated.split("-").reverse().join(".");
  const base = pool(IX.region, IX.field), ps = IX.junior ? base.filter(p => p.junior) : base, n = ps.length, small = n < SMALL;
  const regionName = IX.region === "tr" ? "Türkiye" : "Dünya", scope = `${regionName}${IX.field ? " · " + FIELDS[IX.field].name : ""}${IX.junior ? " · yeni mezun" : ""}`;
  const count = s => ps.filter(p => p.skills.includes(s)).length;
  const rows = Object.keys(DATA.skills).map(s => {
    const c = count(s), j = ps.filter(p => p.junior), jc = j.filter(p => p.skills.includes(s)).length;
    return { s, g: DATA.skills[s], c, r: pct(c, n), jr: j.length ? pct(jc, j.length) : null, have: have.has(s) };
  }).filter(r => r.c > 0);
  const top = rows.slice().sort((a, b) => b.c - a.c || a.s.localeCompare(b.s, "tr")).slice(0, 25);
  const max = top.length ? top[0].c : 1;
  const firms = new Set(ps.map(p => p.company)).size, jShare = pct(ps.filter(p => p.junior).length, n);
  const avg = n ? (ps.reduce((t, p) => t + p.skills.length, 0) / n).toLocaleString("tr", { maximumFractionDigits: 1 }) : "0";
  const tag = `<span class="ix-n">${n} ilan · ${date}</span>`;
  const bar = (label, w, val, tip, cls = "", attrs = "") => `<li class="${cls}"><span class="ix-l">${label}</span><span class="ix-b" tabindex="0" data-tip="${esc(tip)}" ${attrs}><u style="width:${Math.max(w, .5)}%"></u></span><b>${val}</b></li>`;

  // 1. En çok istenen beceriler
  const chartTop = !n ? `<p class="note">Bu seçimde ilan yok.</p>` : `<ol class="ix-bars">${top.map(r => bar(
    `<button type="button" class="ix-skill" data-info="${esc(r.s)}">${esc(r.s)}${r.have ? " ✓" : ""}</button>`,
    100 * r.c / max, small ? r.c : "%" + r.r,
    `${r.s}: ${n} ilanın ${r.c} tanesinde (%${r.r})${r.jr !== null && !IX.junior ? `, yeni mezun ilanlarında %${r.jr}` : ""}${r.have ? ". Biliyorsun." : ""}`,
    r.have ? "have" : "")).join("")}</ol>`;

  // 2. Alanlara göre ilan sayısı (bölge süzgecine bağlı, alan süzgecinden bağımsız: alanları yan yana gösterir)
  const fieldRows = Object.keys(FIELDS).map(f => { const all = pool(IX.region, f), q = IX.junior ? all.filter(p => p.junior) : all; return { f, n: q.length, j: all.filter(p => p.junior).length, r: Math.round(closeness(q, have)) }; }).sort((a, b) => b.n - a.n);
  const fmax = Math.max(1, ...fieldRows.map(x => x.n));
  const chartFields = `<ol class="ix-bars">${fieldRows.map(x => bar(
    `<button type="button" class="ix-skill" data-ixf="${x.f}">${FIELDS[x.f].name}</button>`, 100 * x.n / fmax, x.n,
    `${FIELDS[x.f].name}: ${x.n} ilan, ${x.j} tanesi staj veya yeni mezun`, x.f === IX.field ? "on" : "", `data-ixf="${x.f}" style="cursor:pointer"`)).join("")}</ol>`;

  // 3. Senin yakınlığın (yalnızca beceri seçtiysen)
  const chartYou = have.size ? `<ol class="ix-bars">${fieldRows.slice().sort((a, b) => (b.n >= SMALL) - (a.n >= SMALL) || b.r - a.r).map(x => bar(FIELDS[x.f].name, x.n < SMALL ? 0 : x.r, x.n < SMALL ? "az veri" : "%" + x.r,
    x.n < SMALL ? `${FIELDS[x.f].name}: ${x.n} ilan, yüzde vermek için az` : `${FIELDS[x.f].name}: ilanların istediği becerilerin ortalama %${x.r} kadarını biliyorsun`, "you")).join("")}</ol>`
    : `<div class="ix-empty"><p>Bildiğin becerileri seçersen burada her alana ne kadar yakın olduğun görünür.</p><a class="go" href="#beceri">Bildiklerimi seç →</a></div>`;

  // 4. Beceri grupları: en az bir becerisi istenen ilanların payı
  const groups = [...new Set(Object.values(DATA.skills))].map(g => { const c = ps.filter(p => p.skills.some(s => DATA.skills[s] === g)).length; return { g, c, r: pct(c, n) }; }).sort((a, b) => b.c - a.c);
  const chartGroups = !n ? "" : `<ol class="ix-bars">${groups.map(x => bar(x.g, x.r, small ? x.c : "%" + x.r, `${x.g}: ${n} ilanın ${x.c} tanesi bu gruptan en az bir beceri istiyor (%${x.r})`)).join("")}</ol>`;

  // 5. Dünya ve Türkiye (bölge süzgecinden bağımsız; alan ve yeni mezun süzgeçlerine bağlı)
  const pick = r => { const q = pool(r, IX.field); return IX.junior ? q.filter(p => p.junior) : q; };
  const W = pick("dunya"), T = pick("tr"), share = (q, s) => pct(q.filter(p => p.skills.includes(s)).length, q.length);
  const cmpSkills = topSkills(W).slice(0, 8).map(x => x[0]);
  const chartCmp = T.length < SMALL
    ? `<p class="note">Türkiye'de bu seçimde ${T.length} ilan var. Karşılaştırma için en az ${SMALL} ilan gerekiyor. Alan süzgecini “Hepsi” yapınca görünür.</p>`
    : `<div class="ix-legend"><span><i style="background:${IX_WORLD}"></i>Dünya (${W.length} ilan)</span><span><i style="background:${IX_TR}"></i>Türkiye (${T.length} ilan)</span></div>
      <ol class="ix-pairs">${cmpSkills.map(s => { const a = share(W, s), b = share(T, s); return `<li><span class="ix-l">${esc(s)}</span><span class="ix-pair">
        <span class="ix-b" tabindex="0" data-tip="${esc(`${s}, Dünya: %${a}`)}"><u style="width:${Math.max(a, .5)}%;background:${IX_WORLD}"></u><b>%${a}</b></span>
        <span class="ix-b" tabindex="0" data-tip="${esc(`${s}, Türkiye: %${b}`)}"><u style="width:${Math.max(b, .5)}%;background:${IX_TR}"></u><b>%${b}</b></span></span></li>`; }).join("")}</ol>`;

  // 6. Tablo
  const key = { s: r => r.s, g: r => r.g, n: r => r.c, j: r => r.jr ?? -1, h: r => r.have ? 1 : 0 }[IX.sort];
  const sorted = rows.slice().sort((a, b) => { const x = key(a), y = key(b); return (typeof x === "string" ? x.localeCompare(y, "tr") : x - y) * IX.dir || b.c - a.c; });
  const th = (k, t, cls = "") => `<th scope="col" class="${cls}" aria-sort="${IX.sort === k ? (IX.dir < 0 ? "descending" : "ascending") : "none"}"><button type="button" data-ixs="${k}">${t}${IX.sort === k ? (IX.dir < 0 ? " ↓" : " ↑") : ""}</button></th>`;
  const shown = IX.all ? sorted : sorted.slice(0, 20);
  const table = `<div class="ix-tablebar"><input type="search" class="ix-q" placeholder="Beceri ara" aria-label="Tabloda beceri ara"><span class="note">${rows.length} beceri</span></div>
    <div class="ix-scroll"><table class="ix-table"><thead><tr>${th("s", "Beceri")}${th("g", "Grup")}${th("n", "İlan", "num")}<th scope="col" class="num">Oran</th>${th("j", "Yeni mezun ilanlarında", "num")}${th("h", "Biliyorsun", "num")}</tr></thead>
    <tbody>${shown.map(r => `<tr data-name="${esc(r.s.toLocaleLowerCase("tr"))}"><th scope="row"><button type="button" class="ix-skill" data-info="${esc(r.s)}">${esc(r.s)}</button></th><td>${esc(r.g)}</td><td class="num">${r.c}</td><td class="num">${small ? "–" : "%" + r.r}</td><td class="num">${r.jr === null || IX.junior ? "–" : "%" + r.jr}</td><td class="num">${r.have ? "✓" : ""}</td></tr>`).join("")}</tbody></table></div>
    ${sorted.length > 20 ? `<p><button type="button" class="plain" data-ixall>${IX.all ? "İlk 20'yi göster" : `Tümünü göster (${sorted.length})`}</button></p>` : ""}`;

  const card = (id, t, sub, body, wide = "") => `<section class="ix-card${wide}" aria-labelledby="ix-${id}"><div class="ix-head"><div><h2 id="ix-${id}">${t}</h2><p>${sub}</p></div>${tag}</div>${body}</section>`;
  const seg = (attr, cur, items) => items.map(([v, t]) => `<button type="button" data-${attr}="${v}" aria-pressed="${cur === v}">${t}</button>`).join("");
  return `<div class="ix">
    <div class="ix-top"><div><p class="eyebrow">Beceri Endeksi</p><h1 class="reveal">Piyasa hangi becerileri istiyor?</h1>
      <p class="lead">${m.companies} şirketin bugün açık olan ${(pool("dunya").length + pool("tr").length).toLocaleString("tr")} ilanlık eşleştirme örnekleminden hesaplandı (arşivdeki ${(window.SKADI_OZET?.n || m.found).toLocaleString("tr")} teknik ilandan en az ${m.minSkills} beceri yazanlar, dünya setinde şirket başına en çok ${m.cap}). Her gün otomatik yenilenir. Bir beceriye dokununca örnek ilanları görürsün.</p></div>
      <ul class="ix-meta"><li>Güncelleme <b>${date}</b></li><li>Kaynak <b>şirketlerin ilan sayfaları</b></li><li><a href="#nasil">Yöntem ve sınırlar</a></li></ul></div>
    <div class="ix-filters" role="group" aria-label="Süzgeçler">
      <div class="seg" role="group" aria-label="Bölge">${seg("ixr", IX.region, [["dunya", `Dünya ${pool("dunya").length}`], ["tr", `Türkiye ${pool("tr").length}`]])}</div>
      <div class="seg wrap0" role="group" aria-label="Alan">${seg("ixf", IX.field, [["", "Hepsi"], ...Object.keys(FIELDS).map(f => [f, FIELDS[f].name])])}</div>
      <label class="check"><input type="checkbox" data-ixj ${IX.junior ? "checked" : ""}> Yalnızca staj ve yeni mezun</label>
    </div>
    ${small && n ? `<p class="ix-warn"><b>Az veri:</b> ${scope} seçiminde ${n} ilan var. ${SMALL} ilanın altında yüzde yerine ilan sayısı gösteriyoruz.</p>` : ""}
    <div class="ix-stats">
      <div><span>İlan</span><b>${n}</b><small>${scope}</small></div>
      <div><span>Şirket</span><b>${firms}</b><small>bu seçimde</small></div>
      <div><span>Staj veya yeni mezun</span><b>${small ? ps.filter(p => p.junior).length : "%" + jShare}</b><small>${small ? "ilan" : "ilanların payı"}</small></div>
      <div><span>İlan başına beceri</span><b>${avg}</b><small>ortalama</small></div>
    </div>
    <div class="ix-grid">
      ${card("top", "En çok istenen 25 beceri", small ? "Kaç ilanda geçtiği" : "İlanların yüzde kaçında geçtiği", chartTop, " tall")}
      ${card("you", "Bildiklerinle yakınlığın", have.size ? `Seçtiğin ${have.size} beceriyle, alanlara göre` : "Kişisel", chartYou)}
      ${card("fields", "Alanlara göre ilan sayısı", `${regionName}, alana dokununca süzülür`, chartFields)}
      ${card("groups", "Beceri grupları", "Gruptan en az bir beceri isteyen ilanlar", chartGroups)}
      ${card("cmp", "Dünya ve Türkiye", `${IX.field ? FIELDS[IX.field].name + ", " : ""}en çok istenen 8 beceri`, chartCmp, " wide")}
      ${card("table", "Bütün beceriler", "Başlığa dokunarak sırala", table, " wide")}
    </div>
    <p class="note">Yüzde, o seçimdeki ilanların kaçında bu becerinin geçtiğidir. İlanlar şirketlerin kendi sitelerinden alınır, bütün iş piyasasını temsil etmez. <a href="#nasil">Yöntemi oku</a></p>
  </div><div class="ix-tip" role="tooltip" hidden></div>`;
}

// Süzgeçler, sıralama, arama ve ipuçları.
(() => {
  const app = document.getElementById("app");
  const again = sel => { render(); if (sel) document.querySelector(sel)?.focus({ preventScroll: true }); };
  app.addEventListener("click", e => {
    if (document.body.dataset.view !== "endeks") return;
    const b = e.target.closest("button,[data-ixf]"); if (!b) return;
    const d = b.dataset;
    if (d.ixr !== undefined) { IX.region = d.ixr; again(`[data-ixr="${d.ixr}"]`); }
    else if (d.ixf !== undefined) { IX.field = IX.field === d.ixf && b.closest(".ix-card") ? "" : d.ixf; again(`.ix-filters [data-ixf="${IX.field}"]`); }
    else if (d.ixs) { IX.dir = IX.sort === d.ixs ? -IX.dir : (d.ixs === "s" || d.ixs === "g" ? 1 : -1); IX.sort = d.ixs; again(`[data-ixs="${d.ixs}"]`); }
    else if ("ixall" in d) { IX.all = !IX.all; again("[data-ixall]"); }
  });
  app.addEventListener("change", e => { if ("ixj" in e.target.dataset) { IX.junior = e.target.checked; again("[data-ixj]"); } });
  app.addEventListener("input", e => {
    if (!e.target.classList.contains("ix-q")) return;
    const q = e.target.value.trim().toLocaleLowerCase("tr");
    if (q && !IX.all) { IX.all = true; render(); const i = document.querySelector(".ix-q"); i.value = e.target.value; i.focus(); }
    document.querySelectorAll(".ix-table tbody tr").forEach(tr => { tr.hidden = !!q && !tr.dataset.name.includes(q); });
  });
  // Tek ipucu kutusu; fareyle ve klavyeyle aynı bilgi. Metin textContent ile yazılır.
  const show = (el, x, y) => { let t = document.querySelector(".ix-tip"); if (!t) { t = Object.assign(document.createElement("div"), { className: "ix-tip", hidden: true }); t.setAttribute("role", "tooltip"); document.body.append(t); } t.textContent = el.dataset.tip; t.hidden = false;
    const r = t.getBoundingClientRect(); t.style.left = Math.min(innerWidth - r.width - 8, Math.max(8, x - r.width / 2)) + "px"; t.style.top = Math.max(8, y - r.height - 12) + "px"; };
  const hide = () => { const t = document.querySelector(".ix-tip"); if (t) t.hidden = true; };
  app.addEventListener("pointermove", e => { const el = e.target.closest("[data-tip]"); el ? show(el, e.clientX, e.clientY) : hide(); });
  app.addEventListener("pointerleave", hide);
  app.addEventListener("focusin", e => { const el = e.target.closest("[data-tip]"); if (el) { const r = el.getBoundingClientRect(); show(el, r.left + r.width / 2, r.top); } });
  app.addEventListener("focusout", hide);
  addEventListener("scroll", hide, { passive: true });
})();
