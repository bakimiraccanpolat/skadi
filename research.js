/* Dış kanıt ve akademik beceriler. İlan oranlarından ayrı göstergeler. */
const RESEARCH = window.SKADI_RESEARCH;
const ACADEMIC = window.SKADI_ACADEMIC;
let ONET = window.SKADI_ONET; // data/onet.js sonradan yüklenir
const RESEARCH_TAGS = [["all", "Tümü"], ["jobs", "İstihdam ve ilan"], ["skills", "Beceri"], ["ai", "Yapay zekâ"], ["tr", "Türkiye"], ["future", "Projeksiyon"], ["framework", "Sınıflandırmalar"], ["equity", "Eşitlik"]];
const NUMBER_TR = new Intl.NumberFormat("tr-TR", {maximumFractionDigits: 2});
const researchText = value => esc(String(value ?? ""));
const researchLink = (label, url) => `<a href="${link(url)}" target="_blank" rel="noopener noreferrer">${researchText(label)} ↗</a>`;
const searchKey = text => String(text ?? "").toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replaceAll("ı", "i");
const matchQuery = (q, text) => searchKey(q).split(/\s+/).filter(Boolean).every(term => searchKey(text).includes(term));
const reportById = id => RESEARCH?.reports.find(r => r.id === id);
const academicByName = name => ACADEMIC?.skills.find(s => s.name === name);
const areaById = id => ACADEMIC?.areas.find(a => a.id === id);
const rstate = {tag:"all", search:"", voice:"all", field:"all", area:"all", skill:"", coverage:"all", allSkills:false};
const sortedReports = () => [...(RESEARCH?.reports || [])].sort((a,b) => b.date.localeCompare(a.date));
const combinedVoices = () => [...(RESEARCH?.voices || []), ...POSTS].sort((a,b) => b.d.localeCompare(a.d));

function metricMarkup(metric) {
  const n = NUMBER_TR.format(metric.value);
  return `<div class="rs-metric"><strong>${metric.unit === "%" ? "%" + n : n + " " + researchText(metric.unit)}</strong><span>${researchText(metric.label)}</span></div>`;
}

function reportCard(report) {
  return `<article class="rs-report">
    <div class="rs-meta"><span>${researchText(report.org)}</span><span>${when(report.date)} · ${researchText(report.region)}</span></div>
    <h3>${researchText(report.title)}</h3><p class="rs-find">${researchText(report.finding)}</p>
    ${report.metrics.length ? `<div class="rs-metrics">${report.metrics.slice(0, 3).map(metricMarkup).join("")}</div>` : ""}
    <p class="rs-you"><b>Senin için:</b> ${researchText(report.action)}</p>
    <details class="rs-more"><summary>Yöntem ve sınırlar</summary><dl class="rs-details"><div><dt>Yöntem</dt><dd>${researchText(report.method)}</dd></div><div><dt>Kapsam</dt><dd>${researchText(report.scope)}</dd></div><div><dt>Dönem</dt><dd>${researchText(report.period)}</dd></div><div><dt>Sınır</dt><dd>${researchText(report.limit)}</dd></div></dl></details>
    <p class="src">${researchLink("Raporun aslı", report.url)} · Türkçe özet Skadi'nin</p>
  </article>`;
}

function filteredReports() {
  return sortedReports().filter(r => (rstate.tag === "all" || r.tags.includes(rstate.tag)) && matchQuery(rstate.search, JSON.stringify(r)));
}
function reportResults() {
  const found = filteredReports();
  return `<p class="rs-result" role="status">${found.length} rapor</p>${found.length ? found.map(reportCard).join("") : '<p>Aramana uyan rapor bulunamadı.</p>'}`;
}
function voiceResults() {
  const rows = combinedVoices().filter(v => rstate.voice === "all" || v.kind === rstate.voice || v.stance === rstate.voice || (rstate.voice === "tr" && v.tr));
  return `<p class="rs-result" role="status">${rows.length} kaynaklı görüş</p><div class="posts">${rows.map(v => postCard(v)).join("")}</div>`;
}
function selectOptions(items, selected) {
  return items.map(([value,label]) => `<option value="${researchText(value)}"${selected===value ? " selected" : ""}>${researchText(label)}</option>`).join("");
}
function researchView() {
  if (!RESEARCH) return "<h1>Araştırma raporları</h1><p>Kaynak dosyası yüklenemedi.</p>";
  const wef = reportById("wef27");
  const chips = RESEARCH_TAGS.map(([v, t]) => `<button type="button" data-rs-tag="${v}" aria-pressed="${rstate.tag === v}">${t}</button>`).join("");
  return `<div class="rs">
    <p class="eyebrow">Raporlar</p><h1>Araştırma raporları</h1>
    <p class="lead">İş piyasası ve beceriler üzerine güvenilir raporları tek yerde topladık. Her kartta raporun ana bulgusu, senin için ne anlama geldiği ve aslının bağlantısı var.</p>
    ${wef ? `<section class="rs-top" aria-labelledby="rs-top-h"><p class="rs-badge">Öne çıkan · ${when(wef.date)}</p><h2 id="rs-top-h">${researchText(wef.org)}: ${researchText(wef.title)}</h2><p>${researchText(wef.finding)}</p><div class="rs-metrics">${wef.metrics.map(metricMarkup).join("")}</div><p class="src">${researchText(wef.scope)} · ${researchLink("Raporun aslı", wef.url)}</p></section>` : ""}
    <h2>Bütün raporlar</h2>
    <div class="rs-bar"><div class="pick" role="group" aria-label="Konu">${chips}</div><input id="rs-search" type="search" value="${researchText(rstate.search)}" placeholder="Rapor ara: IMF, Türkiye, staj…" aria-label="Raporlarda ara"></div>
    <div id="rs-results">${reportResults()}</div>
    <h2>Uzmanlar ne söylüyor?</h2><p>Araştırmacıların ve sektör temsilcilerinin görüşlerini Türkçe özetledik. Bunlar görüştür, ölçüm değildir.</p>
    <div class="rs-filter"><label>Görüş türü<select id="rs-voice">${selectOptions([["all","Tümü"],["arastirma","Araştırmacı ve kurum yazıları"],["roportaj","Röportaj"],["x","X paylaşımları"],["yontem","Nasıl öğrenmeli?"],["uyari","Uyarılar"],["firsat","Fırsatlar"],["tr","Türkiye"]],rstate.voice)}</select></label></div>
    <div id="rs-voices">${voiceResults()}</div>
    <nav class="rs-nav" aria-label="İlgili sayfalar"><a href="#akademik">Akademik beceriler</a><a href="#kanit">Genişletilmiş ilan pilotu</a><a href="#v-gundem">Günlük gelişmeler</a><a href="#veri">Skadi açık verisi</a></nav>
    <p class="src">Bu raporların rakamları kendi yöntem ve örneklemlerine aittir; Skadi'nin ${OZ ? NUMBER_TR.format(OZ.n) : ""} ilanlık örneklemiyle toplanmaz. Kaynak denetimi ${when(RESEARCH.updated)}. <a href="data/research.json" download>Rapor verisi (JSON)</a> · <a href="data/RESEARCH.md" download>Yöntem</a></p>
  </div>`;
}

const roleFields = () => Object.entries(FIELDS).map(([k,f]) => [k,f.name]);
function academicSkillMarkup(name) {
  const row = academicByName(name);
  if (!row) return "";
  return `<div class="rs-academic-note"><h3>Akademik temeli</h3><p>${row.areas.map(k => researchText(areaById(k).title)).join(" · ")}</p><p><b>Uygulama ve doğrulama:</b> ${researchText(row.project)}</p><p class="src">CS2023 bilgi alanlarıyla Skadi eşleştirmesi. <a href="#akademik" data-academic-skill="${researchText(name)}">Beceri kütüphanesinde incele</a></p></div>`;
}
const onetDomain = {essential_skills:"Temel beceriler",transferable_skills:"Aktarılabilir yetkinlikler",knowledge:"Bilgi alanları"};
const onetTr = {
  "Reading Comprehension":"Okuduğunu anlama","Active Listening":"Etkin dinleme","Writing":"Yazılı iletişim","Speaking":"Sözlü iletişim","Mathematics":"Matematik","Science":"Bilimsel düşünme","Critical Thinking":"Eleştirel düşünme","Active Learning":"Etkin öğrenme","Learning Strategies":"Öğrenme stratejileri","Monitoring":"İzleme ve öz değerlendirme","Complex Problem Solving":"Karmaşık problem çözme","Systems Analysis":"Sistem analizi","Systems Evaluation":"Sistem değerlendirme","Judgment and Decision Making":"Muhakeme ve karar verme","Programming":"Programlama","Computers and Electronics":"Bilgisayarlar ve elektronik","Engineering and Technology":"Mühendislik ve teknoloji","Design":"Tasarım","Operations Analysis":"İşleyiş analizi","Quality Control Analysis":"Kalite kontrol analizi","Troubleshooting":"Sorun giderme","Coordination":"Eşgüdüm","Time Management":"Zaman yönetimi","Social Perceptiveness":"Sosyal algı","English Language":"İngilizce","Customer and Personal Service":"Müşteri ve kişisel hizmet","Administration and Management":"Yönetim"
};
const translatedOnet = name => onetTr[name] || name;
function onetMeasurement(m, scale) {
  if (!m) return "—";
  return `<strong>${NUMBER_TR.format(m.score)}/${scale}</strong><small>${m.n == null ? "" : "N=" + m.n} ${m.lo == null ? "" : "· GA " + NUMBER_TR.format(m.lo) + "–" + NUMBER_TR.format(m.hi)} · ${researchText(m.date)} · ${researchText(m.source)}</small>`;
}
function onetTable(rows) {
  return `<p class="rs-scroll-hint">Dar ekranda tüm ölçümleri görmek için tabloyu yatay kaydır.</p><div class="rs-scroll" tabindex="0" aria-label="O*NET meslek yetkinlikleri"><table class="rs-table"><thead><tr><th>Beceri / bilgi (orijinal ad)</th><th>Önem (1–5)</th><th>Düzey (0–7)</th></tr></thead><tbody>${rows.map(r => `<tr><th scope="row">${researchText(translatedOnet(r.name))}${onetTr[r.name] ? `<small>${researchText(r.name)}</small>` : ""}</th><td>${onetMeasurement(r.importance,5)}</td><td>${onetMeasurement(r.level,7)}</td></tr>`).join("")}</tbody></table></div>`;
}
function blsRoleReference(code) {
  const dataset = ACADEMIC?.bls;
  const row = dataset?.rows.find(r => r.code === code.split(".")[0]);
  if (!row) return "";
  const labels = {"Computers and information technology":"Bilgisayar ve bilgi teknolojileri", "Critical and analytical thinking":"Eleştirel ve analitik düşünme", "Adaptability":"Uyum sağlama", "Detail oriented":"Ayrıntılara dikkat", "Mathematics":"Matematik", "Writing and reading":"Yazma ve okuma", "Problem solving and decision making":"Problem çözme ve karar verme"};
  return `<div class="rs-academic-note"><h3>BLS meslek projeksiyonu ve beceri sıralaması</h3><p>${researchText(row.title)} (${row.code}), ABD · 2025–2035</p><p><strong>${NUMBER_TR.format(row.changePct)}%</strong> öngörülen istihdam değişimi · yılda ortalama <strong>${NUMBER_TR.format(row.annualOpenings)} bin</strong> açık</p><ol>${row.skills.map(s=>`<li>${researchText(labels[s] || s)}</li>`).join("")}</ol><p class="note">Bu üç beceri grubu BLS sıralamasıdır; O*NET kullanılarak türetilmiştir. Ayrı bir ilan araştırması değildir. Gömülü, oyun ve mobil gibi alanlar daha geniş ABD meslek sınıfıyla yaklaşık eşleşir.</p><p class="src">${researchLink("BLS ayrıntılı meslek tablosu",dataset.source)} · ${researchLink("BLS yöntem",dataset.method)} · <a href="data/bls-skills.json" download>Veri</a></p></div>`;
}
function onetReference(field, full = false) {
  const code = ONET?.fieldSoc?.[field], ref = ONET?.occupations?.[code];
  if (!ref) return "";
  const groups = Object.keys(onetDomain).map(domain => {
    const rows = ref.ratings.filter(r => r.domain === domain);
    return full ? `<details><summary>${onetDomain[domain]} · ${rows.length} ölçüm</summary>${onetTable(rows)}</details>` :
      `<div class="rs-onet-group"><b>${onetDomain[domain]}</b><ul>${rows.slice(0,3).map(r => `<li>${researchText(translatedOnet(r.name))} <strong>${NUMBER_TR.format(r.importance.score)}/5</strong></li>`).join("")}</ul></div>`;
  }).join("");
  const software = ref.software.filter(x => x.demand || x.hot);
  return `<div class="rs-onet"><p><b>O*NET 31.1 · ${researchText(ref.title)}</b> (${code})</p><p class="note">ABD meslek koduyla yaklaşık eşleşme. Önem ve düzey uzman/çalışan değerlendirmesidir. İlan sıklığı veya kişisel başarı yüzdesi olarak kullanılmaz.</p>
    ${groups}${blsRoleReference(code)}
    ${full ? `<details><summary>Talep / sıcak teknoloji işaretli yazılım örnekleri (${software.length})</summary><ul class="rs-software">${software.map(x => `<li><b>${researchText(x.name)}</b><small>${researchText(x.category)} · ${x.demand ? "Talep işareti" : "Sıcak teknoloji"}</small></li>`).join("")}</ul></details>` : `<p class="note">Meslek dosyasında ${ref.softwareCount} yazılım bağlantısı var. <a href="#akademik" data-academic-field="${field}">Tüm yetkinlikleri, ölçüm tarihlerini ve yazılımları incele</a></p>`}
    <p class="src">${researchLink("O*NET meslek kaydı",ref.url)} · USDOL/ETA · ${researchLink("CC BY 4.0", ONET.license)}</p></div>`;
}
function academicAreas() {
  const areas = ACADEMIC.areas.filter(a => rstate.field === "all" || a.fields.includes(rstate.field));
  return `<div class="rs-area-grid">${areas.map(a => `<article class="rs-area"><h3>${researchText(a.title)}</h3><p>${researchText(a.topics)}</p><p class="note"><b>Uygulama:</b> ${researchText(a.project)}</p><button type="button" class="ghost" data-rs-area="${a.id}">İlgili becerileri göster</button></article>`).join("")}</div>`;
}
function academicResults() {
  const filtered = ACADEMIC.skills.filter(s => {
    const observed = Object.hasOwn(DATA.skills,s.name);
    return (rstate.coverage === "all" || (rstate.coverage === "observed") === observed) &&
      (rstate.area === "all" || s.areas.includes(rstate.area)) &&
      (rstate.field === "all" || s.areas.some(k => areaById(k).fields.includes(rstate.field))) &&
      matchQuery(rstate.skill,[s.name,...s.areas.map(k => areaById(k).title),s.project].join(" "));
  });
  const narrowed = rstate.area !== "all" || rstate.field !== "all" || rstate.skill || rstate.coverage !== "all";
  const shown = narrowed || rstate.allSkills ? filtered : filtered.slice(0, 24);
  return `<p class="rs-result" role="status">${filtered.length} beceri${shown.length < filtered.length ? ` · ilk ${shown.length} tanesi gösteriliyor` : ""}</p><div class="rs-skills">${shown.map(s => {
    const observed = Object.hasOwn(DATA.skills,s.name);
    const have = state.skills.includes(s.name);
    return `<article class="rs-skill"><div class="rs-meta"><span>${observed ? "Günlük ilan sözlüğünde" : EXTENDED?.skills.includes(s.name) ? "Genişletilmiş pilotta ölçüldü" : "Akademik tamamlayıcı"}${have ? " · Seçtin ✓" : ""}</span></div><h3>${researchText(s.name)}</h3><p class="rs-skill-area">${s.areas.map(k => researchText(areaById(k).title)).join(" · ")}</p><p>${researchText(s.project)}</p>${extraSkillEvidence(s.name)}${observed ? `<button type="button" class="plain" data-info="${researchText(s.name)}">Günlük ilan kanıtını incele</button>` : ""}</article>`;
  }).join("")}</div>${shown.length < filtered.length ? `<p><button type="button" class="plain" data-rs-allskills>Bütün becerileri göster (${filtered.length})</button></p>` : ""}`;
}
function academicView() {
  if (!ACADEMIC) return "<h1>Akademik beceriler</h1><p>Kaynak dosyası yüklenemedi.</p>";
  return `<div class="rs"><p class="eyebrow">BİLGİ, UYGULAMA VE MESLEK YETKİNLİĞİ</p><h1>Akademik beceri kütüphanesi</h1>
    <p class="lead">Bir araç adını bilmekle, bir problemi bağımsız çözebilmek arasındaki farkı gör. Müfredat, meslek ölçümleri ve pratik çıktıları birlikte incele.</p>
    <div class="rs-hero"><div class="rs-feature"><strong>${ACADEMIC.areas.length}</strong><p>CS2023 bilgi alanı</p></div><div class="rs-feature"><strong>${ACADEMIC.skills.length}</strong><p>Türkçe beceri ve uygulama kaydı</p></div><div class="rs-feature"><strong>${ONET ? NUMBER_TR.format(ONET.ratingRows) : "—"}</strong><p>O*NET meslek yetkinliği ölçümü</p></div></div>
    <p class="rs-callout">Her beceri için hangi derse/bilgi alanına dayandığını ve kendini sınamak için yapabileceğin küçük bir çalışmayı yazdık. Ders eşleştirmeleri ve çalışma örnekleri ekibin önerisidir; O*NET puanları ABD Çalışma Bakanlığı'nın bağımsız ölçümüdür.</p>
    <nav class="rs-nav"><a href="#endeks">Beceri Sihirbazı'nda becerilerimi seç</a><a href="#kanit">111 becerilik genişletilmiş ilan kanıtı</a><a href="#arastirma">Dış araştırmalar</a><a href="data/academic.json" download>Akademik JSON</a><a href="data/bls-skills.json" download>BLS meslek verisi</a><a href="data/onet-yetkinlik.csv" download>O*NET puanları CSV</a><a href="data/onet-yazilim.csv" download>O*NET yazılımları CSV</a></nav>
    <div class="rs-filter"><label>Mesleğe göre<select id="rs-field">${selectOptions([["all","Bütün alanlar"],...roleFields()],rstate.field)}</select></label></div>
    <div id="rs-onet">${rstate.field === "all" ? "<p>Bir meslek seçerek O*NET önem/düzey puanlarını ve ölçüm kapsamını gör.</p>" : onetReference(rstate.field,true)}</div>
    <h2>CS2023 bilgi alanları</h2><p>Bilgi alanlarının Türkçe açıklamaları ve çalışma çıktıları Skadi tarafından hazırlanmıştır. ${researchLink("ACM/IEEE-CS/AAAI müfredatı",ACADEMIC.source)}</p><div id="rs-areas">${academicAreas()}</div>
    <h2>Beceri ve pratik çalışma</h2>
    <div class="rs-filter"><label>Bilgi alanı<select id="rs-area">${selectOptions([["all","Tümü"],...ACADEMIC.areas.map(a=>[a.id,a.title])],rstate.area)}</select></label><label>Kapsam<select id="rs-coverage">${selectOptions([["all","Tüm beceriler"],["observed","İlan sözlüğündeki beceriler"],["extra","Günlük sözlük dışındaki beceriler"]],rstate.coverage)}</select></label><label>Beceri ara<input id="rs-skill" type="search" value="${researchText(rstate.skill)}" placeholder="Algoritma, SQL, test…"></label></div>
    <div id="rs-skills">${academicResults()}</div>
    <h2>Akademik ve mesleki standartlar</h2><ul class="rs-sources">${ACADEMIC.frameworks.map(x=>`<li>${researchLink(x.name,x.url)}<p>${researchText(x.purpose)}</p></li>`).join("")}</ul>
    <p class="src">Skadi eşleştirmesi kurumlar tarafından onaylanmış sertifika, yeterlilik ölçümü veya resmî müfredat değerlendirmesi değildir.</p></div>`;
}

function academicRolePlan(field) {
  const code = ONET?.fieldSoc?.[field];
  const row = ACADEMIC?.bls?.rows.find(r => r.code === code?.split(".")[0]);
  if (!row) return "";
  const map = {"Computers and information technology": "Sistem tasarımı", "Critical and analytical thinking": "Eleştirel düşünme", "Adaptability": "Öğrenmeyi öğrenme", "Detail oriented": "Kod inceleme", "Mathematics": "İstatistik", "Writing and reading": "Teknik dokümantasyon", "Problem solving and decision making": "Problem çözme"};
  const skills = row.skills.map(name => academicByName(map[name])).filter(Boolean);
  return `<section class="rs-inline"><h3>Mesleğin akademik temellerini de çalış</h3><p>BLS meslek beceri gruplarından (ABD, ${researchText(row.title)}) türettiğimiz çalışma örnekleri.</p><ul>${skills.map(s => `<li><b>${researchText(s.name)}:</b> ${researchText(s.project)}</li>`).join("")}</ul><p class="src">${researchLink("BLS beceri tablosu", ACADEMIC.bls.source)} · <a href="#akademik" data-academic-field="${researchText(field)}">CS2023 ve O*NET ayrıntıları</a></p></section>`;
}
function contextResearchLinks(field) {
  const relevant = field === "ai" || field === "veri" ? ["wef27","imf220","bgi26"] : ["wef27","bgi-gap","bgi26"];
  return `<section class="rs-inline"><h3>İlan örnekleminin ötesinde</h3><ul>${relevant.map(id => {const r = reportById(id); return r ? `<li>${researchLink(r.org + " · " + r.title,r.url)}</li>` : "";}).join("")}</ul><p><a href="#arastirma">Araştırmanın sonuçları ve sınırları</a> · <a href="#akademik" data-academic-field="${researchText(field)}">Mesleki ve akademik yetkinlikler</a></p></section>`;
}
document.addEventListener("input", event => {
  const el = event.target;
  if (el.id === "rs-search") { rstate.search = el.value; $("#rs-results").innerHTML=reportResults(); }
  if (el.id === "rs-skill") { rstate.skill = el.value; $("#rs-skills").innerHTML=academicResults(); }
});
document.addEventListener("change", event => {
  const el = event.target;
  if (el.id === "rs-tag") { rstate.tag=el.value; $("#rs-results").innerHTML=reportResults(); }
  if (el.id === "rs-voice") { rstate.voice=el.value; $("#rs-voices").innerHTML=voiceResults(); }
  if (el.id === "rs-field") { rstate.field=el.value; rstate.area="all"; $("#rs-area").value="all"; $("#rs-onet").innerHTML=el.value==="all" ? "<p>Bir meslek seçerek O*NET ölçümlerini gör.</p>" : onetReference(el.value,true); $("#rs-areas").innerHTML=academicAreas(); $("#rs-skills").innerHTML=academicResults(); }
  if (el.id === "rs-area") {rstate.area=el.value; $("#rs-skills").innerHTML=academicResults();}
  if (el.id === "rs-coverage") {rstate.coverage=el.value; $("#rs-skills").innerHTML=academicResults();}
});
document.addEventListener("click", event => {
  if (event.target.closest("[data-rs-allskills]")) { rstate.allSkills = true; $("#rs-skills").innerHTML = academicResults(); return; }
  const tag = event.target.closest("[data-rs-tag]");
  if (tag) { rstate.tag = tag.dataset.rsTag; document.querySelectorAll("[data-rs-tag]").forEach(b => b.setAttribute("aria-pressed", b === tag)); $("#rs-results").innerHTML = reportResults(); return; }
  const el = event.target.closest("[data-academic-field],[data-academic-skill],[data-rs-area]");
  if (!el) return;
  if (el.dataset.academicField) {rstate.field=el.dataset.academicField;rstate.area="all";rstate.skill="";rstate.coverage="all";if(location.hash==="#akademik"){event.preventDefault();render(true);}}
  if (el.dataset.academicSkill) {rstate.field="all";rstate.area="all";rstate.skill=el.dataset.academicSkill;rstate.coverage="all";if(location.hash==="#akademik"){event.preventDefault();if(pop.open)pop.close();render(true);$("#rs-skill").scrollIntoView({block:"center"});}}
  if (el.dataset.rsArea) {rstate.area=el.dataset.rsArea; rstate.skill=""; $("#rs-area").value=rstate.area;$("#rs-skill").value="";$("#rs-skills").innerHTML=academicResults();$("#rs-area").scrollIntoView({block:"center"});}
});
