/* Aynı günün farklı kapsam ve sınıflandırma kurallarına sahip pilot ilan arşivi. */
let EXTENDED = window.SKADI_EXTENDED; // data/extended.js sonradan yüklenir
const extState = {region:"dunya", field:"*", group:"all", search:"", order:"count"};
const extRegions = [["dunya","Türkiye dışı / belirsiz"], ["tr","Türkiye odaklı"]];
const extGroups = [["all","Tüm teknik ilanlar"], ["entry","Başlığa göre staj ve giriş"], ["matching","Eşleştirme koşullarını karşılayan"]];
function extCohort(region, field, group) {
  return EXTENDED?.groups[[region,field,group].join("|")];
}
function extPercent(value) {
  return value == null ? "—" : "%" + NUMBER_TR.format(value * 100);
}
function extraSkillEvidence(name) {
  if (!EXTENDED?.skills.includes(name)) return "";
  const group=extCohort("dunya","*","matching");
  const row=group.skills.find(x=>x[0]===name);
  return `<p class="note">Genişletilmiş pilot örneği: ${NUMBER_TR.format(row[1])}/${NUMBER_TR.format(group.n)} eşleştirme ilanında (${extPercent(row[3])}) geçiyor. <a href="#kanit" data-ext-skill="${researchText(name)}">Bölge, alan ve şirket ağırlığını incele</a></p>`;
}
function extendedResults() {
  const cohort = extCohort(extState.region,extState.field,extState.group);
  const large = cohort.n >= 30;
  const rows = cohort.skills.filter(r=>matchQuery(extState.search,r[0])).slice().sort((a,b) => {
    const diff = extState.order === "balanced" && large ? (b[6] ?? -1) - (a[6] ?? -1) : b[1] - a[1];
    return diff || a[0].localeCompare(b[0],"tr");
  });
  return `<div class="rs-hero"><div class="rs-feature"><strong>${NUMBER_TR.format(cohort.n)}</strong><p>Seçili gruptaki ilanlar</p></div><div class="rs-feature"><strong>${NUMBER_TR.format(cohort.companies)}</strong><p>Farklı işveren</p></div><div class="rs-feature"><strong>${cohort.topShare == null ? "—" : extPercent(cohort.topShare)}</strong><p>En yoğun işverenin payı</p></div></div>
    ${large ? "" : '<p class="rs-callout">Örneklem 30 ilanın altında. Beceri oranları ve güven aralıkları yerine yalnız sayıları gösteriyoruz.</p>'}
    <p class="rs-result" role="status">${rows.length} beceri</p>
    <p class="rs-scroll-hint">Dar ekranda tüm sütunlara ulaşmak için tabloyu yatay kaydır.</p><div class="rs-scroll" tabindex="0" aria-label="Genişletilmiş beceri istatistikleri"><table class="rs-table ext-table"><thead><tr><th>Beceri</th><th>İlan sayısı</th><th>Şirket sayısı</th>${large ? "<th>İlanların yüzde kaçında</th><th>Güven aralığı (%95)</th><th>Her şirkete eşit ağırlıkla</th>" : ""}</tr></thead><tbody>
    ${rows.map(r=>`<tr><th scope="row"><a href="#akademik" data-academic-skill="${researchText(r[0])}">${researchText(r[0])}</a></th><td>${r[1]} / ${cohort.n}</td><td>${r[2]}</td>${large ? `<td>${extPercent(r[3])}</td><td>${extPercent(r[4])} – ${extPercent(r[5])}</td><td>${extPercent(r[6])}</td>` : ""}</tr>`).join("")}</tbody></table></div>`;
}
function extendedView() {
  if (!EXTENDED) return "<h1>Genişletilmiş ilan pilotu</h1><p class=\"lead\">Veri yükleniyor…</p>";
  const m = EXTENDED.meta;
  return `<div class="rs"><p class="eyebrow">Pilot veri · 19 Aralık 2026</p><h1>Genişletilmiş ilan pilotu</h1>
    <p class="lead">Daha geniş bir beceri listesiyle (111 beceri) ve daha çok panoyla (henüz doğrulanmamış olanlar dahil) yapılmış tek günlük deneme toplaması. Bu yüzden sayıları ana arşivden büyük görünür. Panolar doğrulanmadığı ve kurallar farklı olduğu için sitenin önerileri bu pilottan değil, ana arşivden hesaplanır; pilot, Skadi büyüdüğünde nelerin ölçülebileceğini gösterir.</p>
    <div class="rs-hero"><div class="rs-feature"><strong>${NUMBER_TR.format(m.archive)}</strong><p>Açık teknik ilan · ${m.companies} işveren</p></div><div class="rs-feature"><strong>${m.boards}</strong><p>Yapılandırılmış kariyer panosu</p></div><div class="rs-feature"><strong>${m.skillCount}</strong><p>İlan metninde taranan beceri</p></div></div>
    <p class="rs-callout">Bunların ${NUMBER_TR.format(m.matching)} tanesi eşleştirmeye uygun; ${m.sourceRegions.tr} tanesi Türkiye'den. Bu rakamlar sitedeki günlük veriyle toplanmaz.</p>
    <nav class="rs-nav"><a href="#akademik">Akademik beceriler</a><a href="#arastirma">Dış araştırma kütüphanesi</a><a href="data/extended/kanit.csv" download>Tüm ${NUMBER_TR.format(m.cells)} veri hücresi</a><a href="data/extended/kaynak_durumu.csv" download>Pano durumları</a><a href="data/extended/postings.csv" download>Eşleştirme CSV</a><a href="data/extended/2026-12-19.csv.gz" download>Teknik ilan arşivi</a><a href="data/extended/DATASHEET.md" download>Pilot yöntem kartı</a></nav>
    <h2>Bölge, meslek ve ilan grubu</h2>
    <div class="rs-filter"><label>Bölge<select id="ext-region">${selectOptions(extRegions,extState.region)}</select></label><label>Meslek<select id="ext-field">${selectOptions([["*","Bütün alanlar"],...roleFields()],extState.field)}</select></label><label>İlan grubu<select id="ext-group">${selectOptions(extGroups,extState.group)}</select></label></div>
    <div class="rs-filter"><label>Sıralama<select id="ext-order">${selectOptions([["count","İlan sayısı"],["balanced","Eşit şirket ağırlığı"]],extState.order)}</select></label><label>Beceri ara<input id="ext-search" type="search" value="${researchText(extState.search)}" placeholder="Kod inceleme, C, İstatistik…"></label></div>
    <div id="ext-results">${extendedResults()}</div>
    <h2>Hesap ve sınırlar</h2><ul class="bul"><li><b>İlanların yüzde kaçında:</b> beceriyi isteyen ilanların, seçili gruptaki bütün ilanlara oranı.</li><li><b>Her şirkete eşit ağırlıkla:</b> çok ilan veren tek bir şirket sonucu çarpıtmasın diye her şirket aynı ağırlıkta sayılır.</li><li><b>Güven aralığı:</b> gerçek oranın büyük ihtimalle bu iki değer arasında olduğunu gösterir.</li><li>Beceriler otomatik bulunur; bu geniş listenin doğruluğu henüz elle ölçülmedi.</li></ul>
    </div>`;
}
document.addEventListener("input", e=>{if(e.target.id==="ext-search"){extState.search=e.target.value;$("#ext-results").innerHTML=extendedResults();}});
document.addEventListener("change", e=>{
  const keys={"ext-region":"region","ext-field":"field","ext-group":"group","ext-order":"order"};
  const key=keys[e.target.id];if(key){extState[key]=e.target.value;$("#ext-results").innerHTML=extendedResults();}
});
document.addEventListener("click", e=>{
  const a=e.target.closest("[data-ext-skill]");if(!a)return;
  extState.search=a.dataset.extSkill;extState.region="dunya";extState.group="matching";extState.field="*";extState.order="count";
  if(location.hash==="#kanit"){e.preventDefault();render(true);}
});
