// Skadi AI: Agentic kariyer danışmanı (DeepSeek V4.1 Flash JSON aksiyon protokolü + 10.427 gerçek ilan + çevrimdışı ML yedeği).
(() => {
  const OR_URL = "https://openrouter.ai/api/v1/chat/completions";
  const OR_MODEL = "deepseek/deepseek-v4.1-flash-1214";
  const STORE_KEY = "skadi_chat_v3";
  const KEY_STORE = "skadi_or_key";

  // Anahtar yalnızca bu sekmede (sessionStorage) tutulur, sekme kapanınca silinir. Eski sürümlerin
  // localStorage'a kalıcı yazdığı anahtar bir kez taşınır ve oradan silinir.
  try {
    const old = localStorage.getItem(KEY_STORE);
    if (old) { sessionStorage.setItem(KEY_STORE, old); localStorage.removeItem(KEY_STORE); }
  } catch { /* gizli mod */ }
  function getApiKey() {
    let s = "";
    try { s = sessionStorage.getItem(KEY_STORE) || ""; } catch { /* gizli mod */ }
    return (window.SKADI_LOCAL_CONFIG && window.SKADI_LOCAL_CONFIG.openRouterKey) || s;
  }

  const QUICK = [
    { i: "M12 3l2.4 5.6L20 11l-5.6 2.4L12 19l-2.4-5.6L4 11l5.6-2.4z", t: "Alanımı birlikte bulalım", q: "Hiçbir şey bilmiyorum, konuşarak bana uygun alanı bulalım." },
    { i: "M4 19h16M7 16V9M12 16V5M17 16v-4", t: "Bildiklerime göre öner", q: "Python ve SQL biliyorum, bana en uygun alan ve sıradaki adım ne?" },
    { i: "M3 12h4l3-8 4 16 3-8h4", t: "Alanları grafikle karşılaştır", q: "Alanlara göre ilan sayısını grafikle göster." },
    { i: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3.6 9h16.8M3.6 15h16.8", t: "Türkiye'de durum", q: "Türkiye'de staj ve yeni mezun ilanları ne istiyor?" },
    { i: "M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3", t: "Python nerede isteniyor?", q: "Python hangi alanlarda isteniyor? Grafikle göster." },
    { i: "M12 8v4l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", t: "Yapay zekâ ve gelecek", q: "Yapay zekâ yazılımcıları bitirecek mi? Gerçek veriler ne diyor?" },
  ];

  const SKILL_ALIASES = {
    "python": "Python", "java": "Java", "javascript": "JavaScript", "js": "JavaScript",
    "typescript": "TypeScript", "ts": "TypeScript", "c++": "C++", "cpp": "C++", "c#": "C#",
    "golang": "Go", "rust": "Rust", "kotlin": "Kotlin", "swift": "Swift", "php": "PHP",
    "ruby": "Ruby", "scala": "Scala", "sql": "SQL", "postgres": "SQL", "postgresql": "SQL",
    "mysql": "SQL", "mongodb": "NoSQL", "nosql": "NoSQL", "redis": "Redis", "kafka": "Kafka",
    "spark": "Spark", "airflow": "Airflow", "dbt": "dbt", "tableau": "BI araçları",
    "power bi": "BI araçları", "istatistik": "İstatistik", "excel": "Excel",
    "makine öğrenmesi": "Makine öğrenmesi", "machine learning": "Makine öğrenmesi",
    "derin öğrenme": "Derin öğrenme", "deep learning": "Derin öğrenme", "pytorch": "PyTorch",
    "tensorflow": "TensorFlow", "llm": "LLM", "rag": "RAG", "nlp": "NLP",
    "react": "React", "vue": "Vue", "angular": "Angular", "next.js": "Next.js", "nextjs": "Next.js",
    "node.js": "Node.js", "nodejs": "Node.js", "html": "HTML/CSS", "css": "HTML/CSS",
    "spring": "Spring", ".net": ".NET", "django": "Django/FastAPI", "fastapi": "Django/FastAPI",
    "flask": "Django/FastAPI", "rest": "REST API", "graphql": "GraphQL", "grpc": "gRPC",
    "android": "Android", "ios": "iOS", "react native": "React Native", "flutter": "Flutter",
    "unity": "Unity", "github": "Git", "gitlab": "Git", "git ile": "Git", "sürüm kontrol": "Git", "docker": "Docker",
    "kubernetes": "Kubernetes", "k8s": "Kubernetes", "aws": "AWS", "gcp": "GCP",
    "azure": "Azure", "terraform": "Terraform", "ci/cd": "CI/CD", "linux": "Linux",
    "sızma testi": "Sızma testi", "pentest": "Sızma testi", "owasp": "OWASP",
    "playwright": "Test otomasyonu", "selenium": "Test otomasyonu", "cypress": "Test otomasyonu",
  };

  const FIELD_HINTS = {
    ai: /yapay zek|makine öğren|\bllm|(?<!rol )\bmodel(?:ler|leri)?\b|derin öğren|pytorch|\bnlp\b|\bai\b|\bml\b/i,
    veri: /veri bilim|veri mühendis|veri analiz|\banalist|istatistik|\bsql\b|\bspark\b/i,
    backend: /backend|arka uç|\bapi\b|sunucu|mikroservis|veritabanı|dağıtık/i,
    frontend: /frontend|ön yüz|arayüz|tasarım|react|vue|css|web site/i,
    web: /full.?stack|yazılım geliştir|web uygulama/i,
    guvenlik: /siber|güvenlik|hacker|sızma|pentest|owasp|açık bul/i,
    devops: /devops|bulut|cloud|docker|kubernetes|sre|altyapı|sunucu kur/i,
    mobil: /mobil|android|ios|telefon uygulama|flutter|react native/i,
    oyun: /oyun|unity|unreal|grafik|3d|2d/i,
    qa: /test otomasyon|\bqa\b|kalite|sdet|hata yakala/i,
    gomulu: /gömülü|embedded|robot|firmware|donanım|arduino|sensör|otonom/i,
  };

  let chat = { msgs: [], busy: false, mood: "default", detectedSkills: [], open: false, focus: null };
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORE_KEY) || "null");
    if (saved && Array.isArray(saved.msgs)) chat.msgs = saved.msgs.slice(-24);
  } catch { /* gizli mod */ }

  function saveChat() {
    try { sessionStorage.setItem(STORE_KEY, JSON.stringify({ msgs: chat.msgs.slice(-24) })); } catch {}
  }

  const PUSULA_DATA_SKILL = s => !window.PUSULA_DATA || Object.hasOwn(window.PUSULA_DATA.skills, s);
  function extractFromText(text) {
    // Türkçe küçük harf: "İstatistik" -> "istatistik" (/i bayrağı İ'yi katlamaz).
    const low = " " + text.toLocaleLowerCase("tr") + " ";
    const typed = new Set();
    for (const [alias, skill] of Object.entries(SKILL_ALIASES)) {
      const rx = new RegExp(`(?:^|[\\s,.;:!?()/'’])${alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=$|[\\s,.;:!?()/'’])`, "i");
      if (rx.test(low)) typed.add(skill);
    }
    // Çatıyı bilen dilini de bilir: "React biliyorum" diyene JavaScript önerilmesin.
    const IMPLIES = { React: ["JavaScript"], Vue: ["JavaScript"], Angular: ["TypeScript", "JavaScript"], "Next.js": ["React", "JavaScript"], "Node.js": ["JavaScript"], "React Native": ["React", "JavaScript"], Spring: ["Java"], ".NET": ["C#"], "Django/FastAPI": ["Python"], PyTorch: ["Python"], TensorFlow: ["Python"], Flutter: [], Unity: ["C#"] };
    for (const s of [...typed]) (IMPLIES[s] || []).forEach(x => { if (PUSULA_DATA_SKILL(x)) typed.add(x); });
    const known = typeof state !== "undefined" ? state.skills : [];
    const fields = [];
    for (const [f, rx] of Object.entries(FIELD_HINTS)) {
      if (rx.test(low)) fields.push(f);
    }
    const wantsTR = /türkiye|turkiye|istanbul|ankara|izmir|\btr\b/i.test(low);
    // typed: yalnızca bu metinde yazılanlar; skills: profildekilerle birlikte
    return { skills: [...new Set([...known, ...typed])], typed: [...typed], fields, wantsTR };
  }


  /* ---------- Grafikli cevaplar ----------
     Grafiklerdeki rakamları model yazmaz: model yalnızca hangi grafiği istediğini söyler ({kind, field, skill}),
     rakamlar sitenin kendi ilan verisinden burada hesaplanır. Böylece grafikte uydurma sayı olamaz. */
  const CHART_KINDS = ["field_skills", "skill_gain", "field_postings", "tr_fields", "skill_fields", "ai_share", "junior_share", "dept_roles", "data_scope"];
  const nm = f => (FIELDS[f] && FIELDS[f].name) || f;
  const shareOf = (ps, s) => ps.length ? Math.round(100 * ps.filter(p => p.skills.includes(s)).length / ps.length) : 0;
  const dateTxt = () => { const u = window.PUSULA_DATA?.meta?.updated; return u ? u.split("-").reverse().join(".") : ""; };
  function buildChart(spec, have) {
    if (!spec || !CHART_KINDS.includes(spec.kind) || typeof pool !== "function") return null;
    const f = Object.hasOwn(FIELDS, spec.field || "") ? spec.field : null;
    const src = `Skadi ilan verisi, ${dateTxt()}`;
    if (spec.kind === "field_skills" && f) {
      const ps = pool("dunya", f); if (ps.length < 10) return null;
      return { type: "bar", title: `${nm(f)} ilanlarında en çok istenen beceriler`, unit: "%", rows: topSkills(ps).slice(0, 8).map(([s], i) => [s, shareOf(ps, s), have.has(s) ? 2 : i === 0 ? 1 : 0]), note: `${ps.length} dünya ilanında, ilgili beceriyi isteyen ilanların payı.${have.size ? " Bildiğin beceriler işaretli." : ""}`, src };
    }
    if (spec.kind === "skill_gain" && f) {
      const g = typeof gains === "function" ? gains(pool("dunya", f), have).slice(0, 6) : [];
      if (!g.length) return null;
      return { type: "bar", title: `${nm(f)} alanına yakınlığını en çok artıracak beceriler`, unit: "puan", rows: g.map(([s, v], i) => [s, Math.round(v * 10) / 10, i === 0 ? 1 : 0]), note: "Bu beceriyi öğrenirsen yakınlık yüzdenin kaç puan artacağı.", src };
    }
    if (spec.kind === "field_postings") {
      const rows = Object.keys(FIELDS).map(k => [nm(k), pool("dunya", k).length]).sort((a, b) => b[1] - a[1]);
      return { type: "bar", title: "Alanlara göre dünya ilanı", unit: "ilan", rows: rows.map((r, i) => [...r, i === 0 ? 1 : 0]), note: "Eşleştirme örneklemindeki ilan sayısı (şirket başına en çok 60).", src };
    }
    if (spec.kind === "tr_fields") {
      const rows = Object.keys(FIELDS).map(k => [nm(k), pool("tr", k).length]).filter(r => r[1]).sort((a, b) => b[1] - a[1]);
      if (!rows.length) return null;
      return { type: "bar", title: "Türkiye'deki açık ilanlar, alanlara göre", unit: "ilan", rows: rows.map((r, i) => [...r, i === 0 ? 1 : 0]), note: "Sayılar küçük; bu yüzden yüzde değil ilan sayısı gösteriliyor.", src };
    }
    if (spec.kind === "skill_fields") {
      const s = window.PUSULA_DATA && Object.hasOwn(PUSULA_DATA.skills, spec.skill || "") ? spec.skill : null; if (!s) return null;
      const rows = Object.keys(FIELDS).map(k => { const ps = pool("dunya", k); return [nm(k), ps.length >= 30 ? shareOf(ps, s) : null]; }).filter(r => r[1] !== null).sort((a, b) => b[1] - a[1]);
      return { type: "bar", title: `${s} hangi alanlarda isteniyor?`, unit: "%", rows: rows.map((r, i) => [...r, i === 0 ? 1 : 0]), note: `Her alanda ${s} isteyen ilanların payı (30'dan az ilanı olan alanlar gösterilmez).`, src };
    }
    if (spec.kind === "ai_share") {
      const isAi = p => p.skills.some(s => PUSULA_DATA.skills[s] === "Yapay zekâ");
      const rows = Object.keys(FIELDS).map(k => { const ps = pool("dunya", k); return [nm(k), ps.length >= 30 ? Math.round(100 * ps.filter(isAi).length / ps.length) : null]; }).filter(r => r[1] !== null).sort((a, b) => b[1] - a[1]);
      return { type: "bar", title: "İlanlarda en az bir yapay zekâ becerisi geçenlerin payı", unit: "%", rows: rows.map((r, i) => [...r, i === 0 ? 1 : 0]), note: "Yapay zekâ becerisi istemek, işin yapay zekâ tarafından yapılacağı anlamına gelmez.", src };
    }
    if (spec.kind === "junior_share") {
      const ps = pool("dunya", f || undefined); if (!ps.length) return null;
      const j = ps.filter(p => p.junior).length;
      return { type: "ring", title: `${f ? nm(f) : "Bütün"} ilanlarında staj ve yeni mezun payı`, value: Math.round(100 * j / ps.length), caption: `${ps.length} ilanın ${j} tanesinin başlığında staj veya yeni mezun geçiyor.`, src };
    }
    if (spec.kind === "dept_roles") {
      const d = typeof DEPT_INFO !== "undefined" && DEPT_INFO[spec.dept || ""]; if (!d) return null;
      const rows = d.roles.filter(r => FIELDS[r[0]]).map(r => [nm(r[0]), pool("dunya", r[0]).length]);
      return { type: "bar", title: `${(DEPTS.find(x => x.id === spec.dept) || {}).t} derslerinin hazırladığı meslekler: ilan sayısı`, unit: "ilan", rows: rows.map((r, i) => [...r, i === 0 ? 1 : 0]), note: "Bölüm-meslek eşleşmesi ders içeriğine göre ekip değerlendirmesidir.", src };
    }
    if (spec.kind === "data_scope") {
      const w = pool("dunya").length, t = pool("tr").length;
      return { type: "bar", title: "Eşleştirme örneklemi: dünya ve Türkiye", unit: "ilan", rows: [["Dünya", w, 1], ["Türkiye", t, 0]], note: "Türkiye'deki ilanların çoğu kazınmasına izin verilmeyen sitelerde; bu yüzden Skadi ilan verisini TÜİK ve anketlerle birlikte okur.", src };
    }
    return null;
  }
  const fmtV = (v, unit) => (unit === "%" ? "%" + v.toLocaleString("tr") : unit === "puan" ? "+" + v.toLocaleString("tr", { maximumFractionDigits: 1 }) : v.toLocaleString("tr"));
  function chartHtml(c) {
    if (!c) return "";
    const head = `<figcaption><b>${esc(c.title)}</b></figcaption>`;
    const foot = `<p class="sai-ch-src">${c.note ? esc(c.note) + " " : ""}Kaynak: ${esc(c.src || "")}</p>`;
    if (c.type === "ring") {
      const r = 34, C = 2 * Math.PI * r, v = Math.max(0, Math.min(100, c.value));
      return `<figure class="sai-chart ring">${head}<div class="sai-ring"><svg viewBox="0 0 84 84" width="96" height="96" role="img" aria-label="${esc(c.title)}: %${v}"><circle cx="42" cy="42" r="${r}" class="trk"/><circle cx="42" cy="42" r="${r}" class="val" stroke-dasharray="${(C * v / 100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 42 42)"/></svg><div><strong>%${v}</strong><p>${esc(c.caption || "")}</p></div></div>${foot}</figure>`;
    }
    const max = Math.max(...c.rows.map(r => r[1]), 1);
    return `<figure class="sai-chart">${head}<ul class="sai-bars">${c.rows.map(([l, v, hot]) => `<li class="${hot === 2 ? "have" : hot ? "hot" : ""}" title="${esc(l)}: ${fmtV(v, c.unit)}"><span class="l">${esc(l)}</span><span class="b"><u style="width:${Math.max(1.5, 100 * v / max).toFixed(1)}%"></u></span><span class="v">${fmtV(v, c.unit)}</span></li>`).join("")}</ul>
      <details class="sai-tbl"><summary>Tablo olarak gör</summary><table><thead><tr><th scope="col">Kalem</th><th scope="col">Değer</th></tr></thead><tbody>${c.rows.map(([l, v]) => `<tr><th scope="row">${esc(l)}</th><td>${fmtV(v, c.unit)}</td></tr>`).join("")}</tbody></table></details>${foot}</figure>`;
  }
  const mentionedSkill = t => { const s = extractFromText(t).typed; return s.find(x => window.PUSULA_DATA && Object.hasOwn(PUSULA_DATA.skills, x)) || null; };

  function buildGroundedContext(allUserText) {
    const info = extractFromText(allUserText);
    const OZ = window.SKADI_OZET || null;
    const AI = window.SKADI_AI || null;
    const PD = window.PUSULA_DATA || null;

    const fieldCounts = OZ && OZ.fields
      ? Object.entries(OZ.fields).sort((a, b) => b[1].n - a[1].n)
          .map(([f, p]) => `${f} (${(FIELDS[f] && FIELDS[f].name) || f}): ${p.n} ilan, medyan ${p.deneyim?.medyan ?? "–"} yıl`)
          .join("; ")
      : "";

    let mlSummary = "";
    let focusField = info.fields[0] || null;
    if (info.skills.length && typeof predictFieldAI === "function") {
      const probs = predictFieldAI(new Set(info.skills));
      if (probs && probs.length) {
        if (!focusField) focusField = probs[0].f;
        mlSummary = "ML tahmini: " + probs.slice(0, 3).map(x => `${FIELDS[x.f]?.name || x.f} %${x.p}`).join(", ");
      }
    }

    let pathSummary = "";
    if (focusField && AI && AI.learningPaths && AI.learningPaths[focusField]) {
      pathSummary = `${FIELDS[focusField]?.name || focusField} öncelikli beceriler: ` +
        AI.learningPaths[focusField].slice(0, 5).map(x => x.s).join(", ");
    }

    let sampleJobs = [];
    if (PD && PD.items) {
      const reg = info.wantsTR ? "tr" : "dunya";
      let cand = PD.items.filter(p => p.region === reg && (!focusField || p.field === focusField));
      if (!cand.length) cand = PD.items.filter(p => !focusField || p.field === focusField);
      const have = new Set(info.skills);
      cand.sort((a, b) => (b.junior - a.junior) || (b.skills.filter(s => have.has(s)).length - a.skills.filter(s => have.has(s)).length));
      sampleJobs = cand.slice(0, 3);
    }

    const systemPrompt = [
      "Sen Skadi AI'sın: üniversite öğrencisiyle doğal, samimi, zeki ve hiç robotik olmayan bir arkadaş/mentor gibi konuşan agentic bir asistansın.",
      "YANITINI MUTLAKA YALNIZCA GEÇERLİ BİR JSON NESNESİ OLARAK VER (başında/sonunda açıklama veya kod bloğu olmadan):",
      '{"reply":"...", "choices":["...", "..."], "actions":[{"type":"navigate","label":"...","hash":"#m-ai"}], "charts":[{"kind":"field_skills","field":"ai"}]}',
      "",
      "JSON ALAN KURALLARI:",
      '- "reply": Çok doğal, insansı, kısa (en fazla 2-3 cümle, 65 kelime) Türkçe yanıt. Asla "Harika soru!", "1) ... 2) ..." gibi yapay şablonlar kullanma. Seçenekleri reply metnine yazma; onları "choices" dizisine koy çünkü site onları gerçek tıklanabilir butonlara çevirecek!',
      '- "choices": Kullanıcının tek tıkla cevap verebileceği 2 ila 4 kısa, net seçenek (her biri en fazla 6 kelime). Eğer konuşma net bir sonuca ulaştıysa boş [] olabilir veya devam sorusu sunabilir.',
      '- "actions": Sitenin doğrudan çalıştırabileceği en fazla 2 eylem (isteğe bağlı, yoksa []):',
      '   * {"type":"save_skills","label":"Python ve SQL\'i profilime ekle","skills":["Python","SQL"]} (yalnızca geçerli beceri adlarıyla)',
      '   * {"type":"navigate","label":"Yapay zekâ sayfasını aç","hash":"#m-ai"} (geçerli hashler: #m-web, #m-backend, #m-frontend, #m-ai, #m-veri, #m-guvenlik, #m-devops, #m-mobil, #m-oyun, #m-qa, #m-gomulu, #endeks, #turkiye, #veri, #v-gundem, #sonuc, #arastirma, #akademik, #kanit)',
      '   * {"type":"filter_tr","label":"Türkiye Web ilanlarını aç","field":"web"}',
      "- Rakam uydurma; yalnızca aşağıdaki gerçek veriye dayan.",
      '- "charts": Cevabı bir grafik daha iyi anlatıyorsa en fazla 1 grafik iste (yoksa []). Grafiğin rakamlarını SEN YAZMA; site gerçek veriden hesaplar. Geçerli türler:',
      '   * {"kind":"field_skills","field":"<alan>"} bir alanda en çok istenen beceriler',
      '   * {"kind":"skill_gain","field":"<alan>"} kullanıcının becerilerine göre yakınlığı en çok artıracak beceriler',
      '   * {"kind":"field_postings"} alanlara göre dünya ilanı sayısı · {"kind":"tr_fields"} Türkiye ilanları alanlara göre',
      '   * {"kind":"skill_fields","skill":"<beceri adı, ör. Python>"} bir becerinin hangi alanlarda istendiği',
      '   * {"kind":"ai_share"} alanlara göre yapay zekâ becerisi isteyen ilan payı · {"kind":"junior_share","field":"<alan>"} staj/yeni mezun payı',
      '   * {"kind":"dept_roles","dept":"bm|ym|bb|ybs|eem|end"} bölümün hazırladığı mesleklerin ilan sayısı · {"kind":"data_scope"} dünya ve Türkiye örneklem büyüklüğü',
      '   Alan anahtarları: ' + Object.keys(FIELDS).join(", ") + '. Kullanıcı "grafik", "karşılaştır", "göster" derse mutlaka uygun bir grafik iste ve reply metninde grafiğin ne gösterdiğini tek cümleyle açıkla.',
      "",
      `GERÇEK SKADİ VERİSİ (${OZ ? OZ.updated : "2026-12-19"}):`,
      OZ ? `Arşiv: ${OZ.n} teknik ilan, ${OZ.companies} şirket, ${OZ.countryCount || 52} ülke, Türkiye: ${OZ.regions?.tr || 0} ilan.` : "",
      OZ && OZ.wilson95 ? `En sık beceriler: ${OZ.wilson95.slice(0, 8).map(x => `${x[0]} %${x[2]}`).join(", ")}.` : "",
      fieldCounts ? `11 Alan: ${fieldCounts}` : "",
      info.skills.length ? `Kullanıcının becerileri: ${info.skills.join(", ")}` : "Kullanıcı henüz beceri belirtmedi.",
      mlSummary,
      pathSummary,
      "DIŞ ARAŞTIRMA (Skadi ilan sayısıyla birleştirme; her kaynak bölge, dönem ve yöntemiyle ayrı yorumlanır, gerçekleşmiş işe alım veya kişisel olasılık değildir):",
      ...(window.SKADI_RESEARCH?.reports || []).map(r => r.org + " " + r.date + " | " + r.region + " | " + r.scope + " | " + r.metrics.map(m => m.label + ": " + m.value + " " + m.unit + " (" + m.base + ")").join("; ") + " | " + r.limit + " | " + r.url),
      window.SKADI_EXTENDED ? `AYRI GENİŞLETİLMİŞ PİLOT: ${window.SKADI_EXTENDED.meta.archive} teknik ilan, ${window.SKADI_EXTENDED.meta.boards} pano, ${window.SKADI_EXTENDED.meta.skillCount} taranan beceri. Ana örneklemle birleştirilmez. #kanit sayfasında bölge, alan ve ilan grubu seçilir.` : "",
      "İlan becerisi tavsiyesinde #akademik ile CS2023 ve O*NET referansını, işgücü araştırmasında #arastirma ile kaynak arayüzünü sun.",
    ].filter(Boolean).join("\n");

    return { systemPrompt, info, focusField, sampleJobs };
  }

  function parseAgenticResponse(raw, ctx) {
    const clean = (raw || "").trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
    try {
      const obj = JSON.parse(clean);
      if (obj && typeof obj.reply === "string") {
        const validHashes = new Set(["#endeks", "#turkiye", "#veri", "#v-gundem", "#sonuc", "#s-meslekler", "#yardim", "#arastirma", "#akademik", "#kanit",
          ...Object.keys(FIELDS).map(k => "#m-" + k)]);
        const choices = Array.isArray(obj.choices)
          ? obj.choices.filter(x => typeof x === "string" && x.trim()).slice(0, 4)
          : [];
        const actions = Array.isArray(obj.actions)
          ? obj.actions.filter(a => a && typeof a.label === "string" && (
              (a.type === "navigate" && validHashes.has(a.hash)) ||
              (a.type === "save_skills" && Array.isArray(a.skills) && a.skills.length) ||
              (a.type === "filter_tr" && Object.hasOwn(FIELDS, a.field || ""))
            )).slice(0, 3)
          : [];
        const charts = Array.isArray(obj.charts) ? obj.charts.filter(c => c && CHART_KINDS.includes(c.kind)).slice(0, 1) : [];
        return { text: obj.reply.trim(), choices, actions, charts };
      }
    } catch { /* düz metin gelirse güvenli düşüş */ }
    return { text: clean || "Şu an yanıt üretemedim, tekrar dener misin?", choices: [], actions: [], charts: [] };
  }

  // Çevrimdışı (anahtarsız) mod: son mesajın niyetine göre veriden yanıt kurar. Aynı cümleyi tekrarlamaz.
  const INTENT = {
    trial: /1 saat|bir saat|başlangıç proje|küçük proje|deneyebil|ne yapabilirim/i,
    tr: /türkiye|turkiye|istanbul|ankara|izmir|staj|yeni mezun|junior/i,
    alt: /alternatif|başka (bir )?alan|başka ne|diğer alan/i,
    next: /hangi beceri|önce ne|ne öğren|sıradaki|ilk adım|neyi öğren|öğrenmeliyim|adım ne/i,
    ai: /yapay zek.*(bitir|yok|alacak|elinden)|bitirecek mi|işsiz kal|gelecek(te)? ne/i,
    zero: /hiç ?bir şey bilmiyorum|hiçbir şey bilmiyorum|sıfırdan|hiç bilmiyorum|yeni başlıyorum|nereden başla/i,
    hello: /^(merhaba|selam|hey|naber|nasılsın|günaydın|iyi akşamlar)\b/i,
    thanks: /teşekkür|sağ ol|eyvallah|tamamdır/i,
  };
  const fname = f => (FIELDS[f] && FIELDS[f].name) || f;
  const topGains = (f, have, k = 3) => (typeof gains === "function" && typeof pool === "function")
    ? gains(pool("dunya", f), have).slice(0, k) : [];

  function offlineFallbackReply(ctx, lastText) {
    const { info, sampleJobs } = ctx;
    const t = (lastText || "").trim();
    const have = new Set(info.skills);
    const lastInfo = extractFromText(t);
    const ml = info.skills.length && typeof predictFieldAI === "function" ? (predictFieldAI(have) || []) : [];
    // Odak: önce bu mesajda anılan alan, sonra sohbetin önceki odağı, sonra ML tahmini.
    let f = lastInfo.fields.find(x => FIELDS[x]) || chat.focus || ctx.focusField || (ml[0] && ml[0].f) || null;
    const say = (text, choices, actions = [], jobs = [], charts = []) => ({ text, choices, actions, jobs, charts, offline: true });
    const go = x => ({ type: "navigate", label: `${fname(x)} sayfasını aç`, hash: `#m-${x}` });
    const newSkills = info.skills.filter(s => typeof state === "undefined" || !state.skills.includes(s));
    const saveAct = newSkills.length ? [{ type: "save_skills", label: `${newSkills.slice(0, 3).join(", ")}${newSkills.length > 3 ? "…" : ""} profilime ekle`, skills: newSkills }] : [];

    if (INTENT.zero.test(t) && !lastInfo.typed.length && !lastInfo.fields.length) {
      chat.focus = null;
      return say("Hiç sorun değil, buradan başlayan çok kişi var. Önce neyi sevdiğini bulalım: bilgisayar başında seni en çok hangisi heyecanlandırır?",
        ["Görsel arayüz ve web/mobil ürün", "Yapay zekâ ve veri modelleri", "Arka plan sistemleri ve güvenlik", "Oyun veya robotik/donanım"]);
    }
    if (INTENT.hello.test(t) && !lastInfo.typed.length && !lastInfo.fields.length) {
      return say("Selam! Şu an çevrimdışı moddayım; yanıtlarımı topladığımız gerçek ilanlardan kuruyorum. Bildiğin birkaç beceriyi yazarsan sana en yakın alanı ve önce neyi öğrenmen gerektiğini söyleyebilirim.",
        ["Python ve SQL biliyorum", "Hiçbir şey bilmiyorum", "Türkiye'de staj ilanları"]);
    }
    if (INTENT.thanks.test(t)) {
      return say("Rica ederim. İstersen bir saatlik küçük bir denemeyle başla; sonunda hoşuna gidip gitmediğine bak, gerisini birlikte düşünürüz.",
        f ? ["1 saatlik başlangıç projesi öner", "Başka bir alan öner"] : ["Alanımı birlikte bulalım"], f ? [go(f)] : []);
    }
    // Grafik isteniyorsa: hangi grafiğin uygun olduğunu mesajdan seç, rakamları veriden hesapla.
    if (/grafik|çiz|görselleştir|karşılaştır|göster/i.test(t) && !/sayfa(sını)? (aç|göster)/i.test(t)) {
      const sk = mentionedSkill(t);
      const spec = sk && /hangi alan|nerede|alanlarda/i.test(t) ? { kind: "skill_fields", skill: sk }
        : /türkiye|turkiye/i.test(t) ? { kind: "tr_fields" }
        : /yapay zek/i.test(t) ? { kind: "ai_share" }
        : /staj|yeni mezun|junior/i.test(t) ? { kind: "junior_share", field: lastInfo.fields[0] || null }
        : sk ? { kind: "skill_fields", skill: sk }
        : lastInfo.fields[0] ? { kind: "field_skills", field: lastInfo.fields[0] }
        : /alan/i.test(t) || !f ? { kind: "field_postings" }
        : have.size ? { kind: "skill_gain", field: f } : { kind: "field_skills", field: f };
      const lead = { skill_fields: `${spec.skill} hangi alanda ne kadar isteniyor, aşağıda. En yüksek olduğu alan, o beceriyi öğrenmenin en çok işe yarayacağı yer.`,
        tr_fields: "Türkiye'deki açık ilanların alanlara dağılımı aşağıda. Sayılar küçük olduğu için yüzde değil ilan sayısı gösteriyorum.",
        ai_share: "Alanlara göre, ilanların ne kadarında en az bir yapay zekâ becerisi geçtiğini çizdim.",
        junior_share: "Başlığında staj veya yeni mezun geçen ilanların payı aşağıda.",
        field_skills: `${fname(spec.field || f || "web")} ilanlarında en çok istenen becerileri çizdim.`,
        field_postings: "Topladığımız dünya ilanlarının alanlara dağılımı aşağıda. En kalabalık alan, en çok ilan açılan alan demek; en kolay girilen alan demek değil.",
        skill_gain: `${fname(f || "web")} alanına yakınlığını en çok artıracak becerileri çizdim.` }[spec.kind];
      return say(lead, ["Hangi beceriyi önce öğrenmeliyim?", "Türkiye'deki ilanlara bakalım", "Başka bir grafik göster"], [], [], [spec]);
    }
    // Verinin sınırı soruluyorsa dürüst cevap: kör nokta ve harmanlanan kaynaklar.
    if (/(türkiye|turkiye|veri|ilan).{0,40}(neden az|az mı|yetersiz|çok az|güvenilir mi)|neden (bu kadar )?az/i.test(t)) {
      const n = typeof DATA !== "undefined" ? DATA.items.filter(p => p.region === "tr").length : null;
      return say(`Haklı bir soru. Türkiye'deki teknik ilanların önemli bir kısmı Kariyer.net ve LinkedIn gibi kazınmasına izin verilmeyen sitelerde; biz yalnızca şirketlerin herkese açık ilan panolarını ve Workable'ın açık aramasını kullanıyoruz${n ? `, bu yüzden eşleştirmede ${n} Türkiye ilanı var` : ""}. Açık ilanlar zaten piyasanın görünen kısmı. Bu yüzden ilan verisini "ne isteniyor" sorusu için, TÜİK'in kayıtlı istihdam verisini "mezunlar gerçekte nerede" sorusu için, WEF ve anketleri de "gelecek ne getiriyor" sorusu için birlikte okuyoruz.`,
        ["Türkiye'de staj ilanları", "Yapay zekâ ve gelecek"], [{ type: "navigate", label: "Verinin kör noktasını oku", hash: "#veri", anchor: "kor" }], [], [{ kind: "data_scope" }]);
    }
    // Bölüm adı geçiyorsa: o bölümün dersleriyle en doğrudan bağlı meslekler ve verinin kapsamı.
    const deptHit = typeof DEPTS !== "undefined" ? DEPTS.find(d => new RegExp({ bm: "bilgisayar mühendis", ym: "yazılım mühendis", bb: "bilgisayar bilim|matematik", ybs: "yönetim bilişim|\\bybs\\b", eem: "elektrik|elektronik", end: "endüstri" }[d.id], "i").test(t)) : null;
    if (deptHit && !lastInfo.typed.length && typeof DEPT_INFO !== "undefined" && DEPT_INFO[deptHit.id]) {
      const roles = (DEPT_INFO[deptHit.id].roles || []).filter(r => FIELDS[r[0]]).slice(0, 4);
      const limit = { end: " Dürüst olayım: Endüstri mühendisliğinin üretim, tedarik zinciri ve süreç yönetimi gibi ana yolları topladığımız yazılım ilanlarının kapsamında değil; burada yalnızca veri ve yazılım tarafını gösterebiliyorum.", eem: " Enerji ve donanım tasarımı gibi yollar ilan verimizin kapsamında değil; yazılım, gömülü sistemler ve veri tarafını gösterebiliyorum.", ybs: " İş analistliği ve ERP danışmanlığı ilanları verimizde az; veri ve yazılım tarafını gösterebiliyorum." }[deptHit.id] || "";
      chat.focus = roles[0] ? roles[0][0] : chat.focus;
      return say(`${deptHit.t} derslerinin en doğrudan hazırladığı teknik meslekler: ${roles.map(r => fname(r[0])).join(", ")}.${limit} Bildiğin birkaç beceriyi yazarsan hangisine ne kadar yakın olduğunu söylerim.`,
        roles.slice(0, 3).map(r => `${fname(r[0])} için ne öğrenmeliyim?`), [{ type: "navigate", label: `${deptHit.t} sayfasını aç`, hash: `#v-bolum-${deptHit.id}` }], [], [{ kind: "dept_roles", dept: deptHit.id }]);
    }
    if (/genişletilmiş|genisletilmis|534 pano|111 beceri|pilot ilan/i.test(t) && window.SKADI_EXTENDED) {
      const m = window.SKADI_EXTENDED.meta;
      return say(`19 Aralık genişletilmiş pilotunda ${m.archive.toLocaleString("tr")} teknik ilan, ${m.boards} pano ve ${m.skillCount} beceri var. Bu ayrı kesitte alan, Türkiye ve giriş seviyesi süzgeçleri ile şirket ağırlıklı oranlar görülebiliyor.`, ["Akademik becerilere bakalım", "Araştırmaları aç"], [{type:"navigate",label:"Genişletilmiş ilan kanıtı",hash:"#kanit"}]);
    }
    if (/IMF|700 milyon|WEF|2032|Burning Glass|araştırma|arastirma|rapor|milyon.*ilan/i.test(t)) {
      const ids = /WEF|2032/i.test(t) ? ["wef27"] : /Burning Glass|kod inceleme/i.test(t) ? ["bgi-gap", "bgi26"] : /türkiye|turkiye/i.test(t) ? ["tuik-ict"] : ["imf220", "wef27"];
      const reports = ids.map(id => window.SKADI_RESEARCH?.reports.find(r => r.id === id)).filter(Boolean);
      if (reports.length) {
        return say(reports.map(r => r.org + ": " + r.scope + ". " + r.metrics.slice(0,1).map(m => m.label + " " + m.value.toLocaleString("tr") + " " + m.unit + ".").join(" ")).join(" ") + " Dış çalışmaların kapsamı ve sınırları ayrı gösteriliyor.", ["Akademik becerilere bakalım", "Hangi beceriyi öğrenmeliyim?"], [{type:"navigate",label:"Kaynaklı araştırmaları aç",hash:"#arastirma"}]);
      }
    }
    if (/akademik|müfredat|mufredat|CS2023|O\*NET|onet|temel yetkinlik/i.test(t)) {
      return say("CS2023 bilgi alanları, uygulama görevleri ve O*NET meslek puanlarını ayrı bir kütüphanede topladık. Bunlarla ilan sayıları dışında hangi temelleri çalışabileceğini inceleyebilirsin.", ["Hangi beceriyi önce öğrenmeliyim?"], [{type:"navigate",label:"Akademik beceri kütüphanesi",hash:"#akademik"}]);
    }
    if (INTENT.ai.test(t)) {
      const all = typeof pool === "function" ? pool("dunya") : [];
      const aiN = all.filter(p => p.skills.some(s => window.PUSULA_DATA && PUSULA_DATA.skills[s] === "Yapay zekâ")).length;
      const share = all.length ? Math.round(100 * aiN / all.length) : 0;
      return say(`Topladığımız ${all.length} dünya ilanının %${share} kadarında en az bir yapay zekâ becerisi geçiyor. Bu örneklem tüm piyasayı kapsamaz. IMF\'nin 700 milyonun üzerindeki ilan araştırması ve WEF 2027 raporu, talep ve değişen beceriler konusunda daha geniş bir bağlam sağlıyor.`,
        ["Yapay zekâ alanına bakalım", "Hangi beceriyi önce öğrenmeliyim?"], [{ type: "navigate", label: "Dış araştırmaları aç", hash: "#arastirma" }], [], [{ kind: "ai_share" }]);
    }
    // "Staj için ne öğrenmeliyim?" bir beceri sorusudur: ilan listesi değil, sıradaki adım cevaplanır.
    const asksNext = f && (INTENT.next.test(t) || /ne istiyor/i.test(t));
    if (INTENT.tr.test(t) && !(asksNext && !/türkiye|turkiye|istanbul|ankara|izmir/i.test(t))) {
      const trAll = typeof pool === "function" ? pool("tr", f && pool("tr", f).length ? f : undefined) : [];
      const jobs = trAll.slice().sort((a, b) => (b.junior - a.junior) || (b.skills.filter(s => have.has(s)).length - a.skills.filter(s => have.has(s)).length)).slice(0, 4);
      const jr = trAll.filter(p => p.junior).length;
      const scope = f && pool("tr", f).length ? fname(f) : "bütün alanlarda";
      return say(`Türkiye'de ${scope} en az üç beceri tanıyabildiğimiz ${trAll.length} açık ilan var; ${jr} tanesinin başlığında staj veya yeni mezun geçiyor. Aşağıda en uygunlarını açtım. Sayı az olduğu için yüzde vermiyorum.`,
        ["Bu ilanlar ne istiyor?", "Hangi beceriyi önce öğrenmeliyim?", "Başka bir alan öner"],
        [{ type: "filter_tr", label: "Türkiye ilanlarının hepsini aç", field: f && pool("tr", f).length ? f : "web" }], jobs, [{ kind: "tr_fields" }]);
    }
    if (INTENT.alt.test(t)) {
      const cand = (ml.length ? ml.map(x => x.f) : (typeof rank === "function" ? rank(have).map(x => x.f) : Object.keys(FIELDS)))
        .filter(x => x !== f && x !== chat.focus);
      const alt = cand[0] || Object.keys(FIELDS).find(x => x !== f);
      chat.focus = alt;
      const g = topGains(alt, have, 2).map(x => x[0]);
      return say(`Bir de **${fname(alt)}** yönüne bak. ${FIELDS[alt].wonder} seviyorsan iyi bir aday. ${g.length ? `Bu alanda yakınlığını en çok **${g.join("** ve **")}** artırıyor.` : ""}`,
        ["1 saatlik başlangıç projesi öner", "Türkiye'deki ilanlara bakalım", "Başka bir alan öner"], [go(alt)]);
    }
    if (f && INTENT.trial.test(t)) {
      chat.focus = f;
      return say(`${fname(f)} için bir saatlik deneme: ${FIELDS[f].trial} Sonunda kendine şunu sor: ${FIELDS[f].like}`,
        ["Hangi beceriyi önce öğrenmeliyim?", "Türkiye'deki ilanlara bakalım", "Başka bir alan öner"], [go(f)]);
    }
    if (asksNext) {
      chat.focus = f;
      const ps = pool("dunya", f), now = Math.round(closeness(ps, have)), g = topGains(f, have, 3);
      const jrNote = /staj|yeni mezun|junior|intern/i.test(t)
        ? ` Bu ${ps.length} ilanın ${ps.filter(p => p.junior).length} tanesinin başlığında staj veya yeni mezun geçiyor; Türkiye'de bu alanda ${pool("tr", f).length} ilan var.` : "";
      if (!g.length) return say(`${fname(f)} ilanlarındaki becerilerin hepsini biliyorsun gibi görünüyor. Bildiklerini küçük bir projede göstermek şimdi en iyi adım.`, ["1 saatlik başlangıç projesi öner"], [go(f)]);
      return say(`${fname(f)} alanındaki ${ps.length} ilana göre${have.size ? ` şu an yakınlığın %${now}.` : ""} Yakınlığını en çok artıranlar sırayla: ${g.map(([s2, v]) => `**${s2}** (+${v.toLocaleString("tr", { maximumFractionDigits: 1 })} puan)`).join(", ")}. Hangisini ne zaman öğreneceğine sen karar verirsin.${jrNote}`,
        ["1 saatlik başlangıç projesi öner", "Türkiye'deki ilanlara bakalım", "Başka bir alan öner"], [...saveAct, go(f)].slice(0, 2), [], [{ kind: "skill_gain", field: f }]);
    }
    if (f) {
      const isNew = chat.focus !== f;
      chat.focus = f;
      const path = window.SKADI_AI?.learningPaths?.[f]?.filter(x => !have.has(x.s)).slice(0, 3) || [];
      const mlTxt = ml.length && ml[0].f === f ? ` Seçtiğin beceriler de istatistiksel olarak en çok bu alana benziyor (%${ml[0].p}).` : "";
      return say(isNew
        ? `Verilerimize göre sana yakın bir yön: **${fname(f)}**.${mlTxt} ${path.length ? `Önce **${path.map(x => x.s).join(", ")}** odaklı ilerlemen yakınlığını en hızlı artırır.` : ""}`
        : `Hâlâ **${fname(f)}** üzerindeyiz. Bir saatlik deneme mi, Türkiye'deki ilanlar mı, yoksa başka bir alan mı bakalım?`,
        ["1 saatlik başlangıç projesi öner", "Türkiye'deki ilanlara bakalım", "Başka bir alan öner"], [...saveAct, go(f)].slice(0, 2), isNew ? sampleJobs : [], isNew ? [{ kind: "field_skills", field: f }] : []);
    }
    return say("Sıfırdan birlikte bulalım. Bilgisayar başında seni en çok hangisi heyecanlandırır?",
      ["Görsel arayüz ve web/mobil ürün", "Yapay zekâ ve veri modelleri", "Arka plan sistemleri ve güvenlik", "Oyun veya robotik/donanım"]);
  }

  function formatMd(text) {
    const lines = esc(text).split(/\r?\n/);
    let html = "", inUl = false;
    const inline = s => s
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, "<code>$1</code>");
    for (const raw of lines) {
      const line = raw.trim();
      if (!line) { if (inUl) { html += "</ul>"; inUl = false; } continue; }
      if (/^[-*•]\s+/.test(line)) {
        if (!inUl) { html += "<ul>"; inUl = true; }
        html += `<li>${inline(line.replace(/^[-*•]\s+/, ""))}</li>`;
      } else {
        if (inUl) { html += "</ul>"; inUl = false; }
        html += `<p>${inline(line)}</p>`;
      }
    }
    if (inUl) html += "</ul>";
    return html;
  }

  function mascotSrc() {
    if (chat.busy) return "SkadiAI/skadi-ai-dusunuyor.svg";
    if (chat.mood === "happy") return "SkadiAI/skadi-ai-mutlu.svg";
    return "SkadiAI/skadi-ai.svg";
  }

  async function sendMessage(rawText) {
    const text = (rawText || "").trim();
    if (!text || chat.busy) return;
    chat.msgs.push({ role: "user", text });
    chat.busy = true;
    chat.mood = "thinking";
    saveChat();
    paintChat();

    // Kriz ifadesi: modele gönderme, kariyer önerisi verme; doğrudan yardıma yönlendir.
    if (/intihar|kendimi öldür|canıma kıy|yaşamak istemiyorum|ölmek istiyorum|kendime zarar/i.test(text)) {
      chat.msgs.push({ role: "assistant", text: "Bunu yazman önemli ve yalnız değilsin. Hayati bir tehlike varsa hemen **112**'yi ara. Güvendiğin biriyle şimdi konuşmayı ve üniversitenin psikolojik danışma birimine başvurmayı dene. Skadi bir kariyer aracıdır; bu konuda yardımcı olabilecek doğru kişiler onlardır.", choices: [], actions: [{ type: "navigate", label: "Yardım sayfasını aç", hash: "#yardim" }], jobs: [] });
      chat.busy = false; chat.mood = "default"; saveChat(); paintChat(); return;
    }
    const allUserText = chat.msgs.filter(m => m.role === "user").map(m => m.text).join("\n");
    const ctx = buildGroundedContext(allUserText);
    chat.detectedSkills = ctx.info.skills;

    const apiKey = getApiKey();
    const apiMsgs = [
      { role: "system", content: ctx.systemPrompt },
      ...chat.msgs.slice(-10).map(m => ({ role: m.role === "user" ? "user" : "assistant", content: m.text })),
    ];

    // Salon Wi-Fi'ı yavaşsa sohbet "düşünüyor"da kilitlenmesin: 15 sn sonra çevrimdışı yanıta düş.
    const ac = typeof AbortController === "function" ? new AbortController() : null;
    const timer = ac ? setTimeout(() => ac.abort(), 15000) : null;
    try {
      if (!apiKey) throw new Error("Anahtar yok");
      const resp = await fetch(OR_URL, {
        signal: ac ? ac.signal : undefined,
        method: "POST",
        headers: {
          "Authorization": "Bearer " + apiKey,
          "Content-Type": "application/json",
          "HTTP-Referer": location.origin,
          "X-Title": "Skadi AI",
        },
        body: JSON.stringify({
          model: OR_MODEL,
          messages: apiMsgs,
          max_tokens: 550,
          temperature: 0.65,
          reasoning: { effort: "none" },
          response_format: { type: "json_object" },
        }),
      });
      if (!resp.ok) throw new Error("HTTP " + resp.status);
      const data = await resp.json();
      const raw = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content || "").trim();
      if (!raw) throw new Error("Boş yanıt");
      const parsed = parseAgenticResponse(raw, ctx);
      chat.msgs.push({
        role: "assistant",
        text: parsed.text,
        choices: parsed.choices,
        actions: parsed.actions,
        jobs: ctx.focusField ? ctx.sampleJobs : [],
        charts: (parsed.charts || []).map(c => buildChart(c, new Set(ctx.info.skills))).filter(Boolean),
      });
    } catch {
      const fb = offlineFallbackReply(ctx, text);
      chat.msgs.push({ role: "assistant", text: fb.text, choices: fb.choices, actions: fb.actions, jobs: fb.jobs, offline: true,
        charts: (fb.charts || []).map(c => buildChart(c, new Set(ctx.info.skills))).filter(Boolean) });
    } finally {
      if (timer) clearTimeout(timer);
      chat.busy = false;
      chat.mood = "happy";
      saveChat();
      paintChat();
      // Yanıttan sonra odak yazma kutusuna dönsün (gönderirken kutu kapanıyordu, odak gövdeye düşüyordu).
      document.querySelector("#sai-float.open [data-sai-in], #sai-in")?.focus({ preventScroll: true });
    }
  }

  const ICON = (p, s = 18) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
  const I = {
    send: "M5 12h14M13 6l6 6-6 6", plus: "M12 5v14M5 12h14", info: "M12 16v-5M12 8h.01M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z",
    expand: "M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7", close: "M6 6l12 12M18 6 6 18", arrow: "M7 17 17 7M9 7h8v8",
    check: "M5 12l5 5L20 7", job: "M4 8h16v11H4zM9 8V5h6v3", db: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
  };
  const online = () => Boolean(getApiKey());
  const modePill = () => `<span class="sai-mode ${online() ? "on" : "off"}" title="${online() ? "Dil modeli bağlı" : "Anahtar yok: cevaplar veriden kurallarla üretilir"}"><i></i>${online() ? "Çevrimiçi model" : "Çevrimdışı mod"}</span>`;

  function renderMsgs(mini) {
    if (!chat.msgs.length) {
      const OZ = window.SKADI_OZET;
      return `<div class="sai-empty">
        <div class="sai-hello"><img src="SkadiAI/skadi-ai.svg" width="56" height="56" alt=""><div><h2>Kariyerin hakkında veriyle konuş</h2>
        <p>${OZ ? Number(OZ.n).toLocaleString("tr") : "Binlerce"} gerçek ilandan ve kaynaklı araştırmalardan cevap verir; gerektiğinde grafik çizer.</p></div></div>
        <div class="sai-grid">${QUICK.slice(0, mini ? 4 : 6).map(q => `<button type="button" data-sai-q="${esc(q.q)}"><span class="ic">${ICON(q.i, 17)}</span><b>${esc(q.t)}</b>${mini ? "" : `<span class="q">${esc(q.q)}</span>`}</button>`).join("")}</div>
      </div>`;
    }
    const lastIdx = chat.msgs.length - 1;
    return chat.msgs.map((m, idx) => {
      if (m.role === "user") return `<div class="sai-msg user"><div class="sai-bubble">${formatMd(m.text)}</div></div>`;
      const isLast = idx === lastIdx && !chat.busy;
      const choicesHtml = isLast && m.choices && m.choices.length
        ? `<div class="sai-choices" role="group" aria-label="Önerilen sorular">${m.choices.map(c => `<button type="button" data-sai-q="${esc(c)}">${esc(c)}</button>`).join("")}</div>` : "";
      const actionsHtml = m.actions && m.actions.length
        ? `<div class="sai-actions">${m.actions.map((a, ai) => `<button type="button" class="sai-act${a.done ? " done" : ""}" data-sai-m="${idx}" data-sai-a="${ai}">${ICON(a.done ? I.check : I.arrow, 15)}${esc(a.label)}</button>`).join("")}</div>` : "";
      const jobsHtml = m.jobs && m.jobs.length
        ? `<details class="sai-sources"><summary>${ICON(I.job, 15)}İlgili açık ilanlar <em>${m.jobs.length}</em></summary><ul>${m.jobs.map(j =>
            `<li><a href="${link(j.url)}" target="_blank" rel="noopener">${esc(j.title)}</a><span>${firm(j.company)}</span></li>`).join("")}</ul></details>` : "";
      const chartsHtml = (m.charts || []).map(chartHtml).join("");
      return `<div class="sai-msg bot">
        <img class="sai-av" src="SkadiAI/skadi-ai-mini.svg" width="30" height="30" alt="">
        <div class="sai-col">
          <div class="sai-who">Skadi AI${m.offline ? ` <span>· veriden kurallarla</span>` : ` <span>· dil modeli</span>`}</div>
          <div class="sai-body">${formatMd(m.text)}${chartsHtml}${actionsHtml}${jobsHtml}</div>
          ${choicesHtml}
        </div>
      </div>`;
    }).join("") + (chat.busy ? `<div class="sai-msg bot"><img class="sai-av" src="SkadiAI/skadi-ai-dusunuyor.svg" width="30" height="30" alt=""><div class="sai-col"><div class="sai-who">Skadi AI <span>· düşünüyor</span></div><div class="sai-dots" aria-label="Yanıt hazırlanıyor"><span></span><span></span><span></span></div></div></div>` : "");
  }

  function paintChat() {
    document.querySelectorAll("[data-sai-log]").forEach(log => {
      log.innerHTML = renderMsgs(log.classList.contains("mini"));
      log.scrollTop = log.scrollHeight;
    });
    document.querySelectorAll("[data-sai-face]").forEach(face => { face.src = mascotSrc(); });
    document.querySelectorAll("[data-sai-send]").forEach(btn => { btn.disabled = chat.busy; });
    document.querySelectorAll("[data-sai-in]").forEach(inp => { inp.disabled = chat.busy; });
  }

  function ensureWidget() {
    let root = document.getElementById("sai-float");
    const onChatPage = document.body.dataset.view === "sohbet";
    if (onChatPage) { if (root) root.hidden = true; return; }
    if (!root) {
      root = document.createElement("div");
      root.id = "sai-float";
      root.className = "sai-float";
      document.body.appendChild(root);
    }
    root.hidden = false;
    root.classList.toggle("open", chat.open);
    if (chat.open) {
      root.innerHTML = `<section class="sai-pop" role="dialog" aria-label="Skadi AI sohbet">
        <div class="sai-pop-h">
          <div class="sai-brand"><img data-sai-face src="${mascotSrc()}" width="30" height="30" alt=""><div><b>Skadi AI</b>${modePill()}</div></div>
          <div class="sai-tools">
            ${chat.msgs.length ? `<button type="button" class="sai-icon" data-sai-reset title="Yeni sohbet" aria-label="Yeni sohbet">${ICON(I.plus, 16)}</button>` : ""}
            <a class="sai-icon" href="#sohbet" data-sai-close title="Tam ekranda aç" aria-label="Tam ekranda aç">${ICON(I.expand, 16)}</a>
            <button type="button" class="sai-icon" data-sai-close title="Kapat" aria-label="Kapat">${ICON(I.close, 16)}</button>
          </div>
        </div>
        <div class="sai-log mini" data-sai-log aria-live="polite">${renderMsgs(true)}</div>
        ${composer(true)}
      </section>`;
      const lg = root.querySelector("[data-sai-log]");
      if (lg) lg.scrollTop = lg.scrollHeight;
    } else {
      root.innerHTML = `<button type="button" class="sai-fab" data-sai-toggle aria-label="Skadi AI sohbetini aç" title="Skadi AI">
        <img src="SkadiAI/skadi-ai-mini.svg" width="40" height="40" alt=""><span>Skadi AI'a sor</span>
      </button>`;
    }
  }
  document.addEventListener("skadi:render", ensureWidget);
  // Escape açık sohbet kutusunu kapatır ve odağı aç düğmesine verir.
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape" || !chat.open || document.getElementById("pop")?.open) return;
    if (!e.target.closest || !e.target.closest("#sai-float")) return;
    chat.open = false; ensureWidget(); document.querySelector("#sai-float [data-sai-toggle]")?.focus();
  });

  function openInfoPopup() {
    const OZ = window.SKADI_OZET || null;
    const mm = window.SKADI_AI && SKADI_AI.modelMeta;
    const hasKey = Boolean(getApiKey());
    popup("Skadi AI hakkında", `
      <p>Skadi AI, yanıtlarını <b>${OZ ? Number(OZ.n).toLocaleString("tr") : "10.427"} gerçek açık iş ilanına</b> (${OZ ? OZ.companies : 458} şirket, ${OZ && OZ.countryCount ? OZ.countryCount : 53} ülke, 11 uzmanlık alanı) dayandırır.</p>
      <p><b>Agentic mod:</b> Önerilen seçenekler tıklanabilir buton olarak çıkar; profiline beceri ekleyebilir ve ilgili Skadi ekranlarını tek tıkla açabilir.</p>
      <p><b>Model:</b> DeepSeek V4.1 Flash (OpenRouter). İnternet yoksa tarayıcı içi <b>çevrimdışı alan tahmin modeli</b> (Naive Bayes ve lojistik regresyon ortalaması)${mm ? `: 11 alan arasından, görmediği şirketlerin ilanlarında doğru alanı %${Math.round(mm.accuracy * 100)} oranında ilk sırada, %${Math.round((mm.top2Accuracy || 0) * 100)} oranında ilk iki tahmininde buluyor. Rastgele tahmin %9, hep en kalabalık alanı söylemek %${Math.round((mm.baselineAccuracy || 0) * 100)} tutturur` : ""}.</p>
      <p class="note"><b>Gizlilik:</b> Anahtar girilmediyse (çevrimdışı mod) yazdıkların cihazından çıkmaz. Anahtar girildiyse mesajların cevap üretilmesi için OpenRouter üzerinden dil modeline gönderilir.</p>
      <p class="note">Sohbet geçmişin yalnızca bu sekmede tutulur. <a href="#veri">Açık veri ve yöntem →</a></p>
      <p class="note">Dış araştırma kayıtları ayrıca <a href="#arastirma">Raporlar</a> ve <a href="#akademik">Akademik beceriler</a> sayfalarında kapsam, yöntem ve kaynaklarıyla gösterilir.</p><div class="sai-keybox"><label for="sai-key-in">CampusHack Skadi için geçici demo anahtarı / kendi OpenRouter anahtarınız (${hasKey ? "etkin" : "çevrimdışı mod"}) · yalnızca bu sekmede tutulur, sekmeyi kapatınca silinir</label>
        <div class="sai-keyrow"><input id="sai-key-in" type="password" placeholder="sk-or-v1-..." value=""><button type="button" class="plain" data-sai-savekey>Kaydet</button></div></div>
    `);
  }

  function composer(mini) {
    return `<form class="sai-composer${mini ? " mini" : ""}" data-sai-form${mini ? "" : ' id="sai-form"'}>
      <textarea ${mini ? "" : 'id="sai-in" '}data-sai-in rows="1" placeholder="${mini ? "Skadi AI'a sor…" : "Bir soru sor, bildiklerini yaz ya da bir grafik iste…"}" aria-label="Mesajın" ${chat.busy ? "disabled" : ""}></textarea>
      <button ${mini ? "" : 'id="sai-send" '}data-sai-send type="submit" aria-label="Gönder" ${chat.busy ? "disabled" : ""}>${ICON(I.send, 18)}</button>
    </form>`;
  }

  window.sohbetView = () => {
    const OZ = window.SKADI_OZET, have = typeof state !== "undefined" ? state.skills : [];
    const day = OZ ? OZ.updated.split("-").reverse().join(".") : "";
    return `<div class="sai-app">
      <aside class="sai-side" aria-label="Skadi AI paneli">
        <div class="sai-brand big"><img id="sai-face" data-sai-face src="${mascotSrc()}" width="44" height="44" alt=""><div><h1>Skadi AI</h1>${modePill()}</div></div>
        <button type="button" class="sai-new" data-sai-reset>${ICON(I.plus, 16)}Yeni sohbet</button>
        <section><h2>Profilin</h2>${have.length ? `<div class="sai-chips">${have.slice(0, 14).map(s => `<span>${esc(s)}</span>`).join("")}${have.length > 14 ? `<span>+${have.length - 14}</span>` : ""}</div><a class="sai-link" href="#endeks">Becerilerini düzenle</a>` : `<p>Henüz beceri seçmedin. Sohbette "Python ve SQL biliyorum" gibi yazabilir ya da <a href="#endeks">Beceri Sihirbazı'nda</a> işaretleyebilirsin.</p>`}</section>
        <section><h2>Neler sorabilirsin?</h2><ul class="sai-sugg">${QUICK.map(q => `<li><button type="button" data-sai-q="${esc(q.q)}">${ICON(q.i, 15)}${esc(q.t)}</button></li>`).join("")}</ul></section>
        <section class="sai-data"><h2>Dayandığı veri</h2>
          <dl><div><dt>Açık ilan</dt><dd>${OZ ? Number(OZ.n).toLocaleString("tr") : "–"}</dd></div><div><dt>İşveren</dt><dd>${OZ ? OZ.companies : "–"}</dd></div><div><dt>Güncelleme</dt><dd>${day}</dd></div></dl>
          <button type="button" class="sai-link" data-sai-info>${ICON(I.info, 15)}Model, gizlilik ve ayarlar</button></section>
      </aside>
      <section class="sai-main" aria-label="Sohbet">
        <div class="sai-log" id="sai-log" data-sai-log aria-live="polite">${renderMsgs(false)}</div>
        ${composer(false)}
        <p class="sai-disc">Skadi AI kariyer yönü için veri sunar; kesin karar ya da işe alınma garantisi değildir. Grafiklerdeki rakamlar sitenin kendi ilan verisinden hesaplanır.</p>
      </section>
    </div>`;
  };

  // Enter gönderir, Shift+Enter yeni satır; kutu yazdıkça uzar.
  document.addEventListener("keydown", e => {
    const ta = e.target.closest && e.target.closest("textarea[data-sai-in]");
    if (ta && e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); ta.form?.requestSubmit(); }
  });
  document.addEventListener("input", e => {
    const ta = e.target.closest && e.target.closest("textarea[data-sai-in]");
    if (ta) { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 160) + "px"; ta.style.overflowY = ta.scrollHeight > 160 ? "auto" : "hidden"; }
  });

  document.addEventListener("submit", e => {
    if (e.target && (e.target.id === "sai-form" || e.target.hasAttribute("data-sai-form"))) {
      e.preventDefault();
      const inp = e.target.querySelector("[data-sai-in]") || document.getElementById("sai-in");
      if (!inp) return;
      const val = inp.value;
      inp.value = ""; inp.style.height = "";
      sendMessage(val);
    }
  });

  document.addEventListener("click", e => {
    if (e.target.closest("[data-sai-toggle]")) { chat.open = !chat.open; ensureWidget(); if (chat.open) document.querySelector("#sai-float [data-sai-in]")?.focus(); return; }
    if (e.target.closest("[data-sai-close]")) { chat.open = false; ensureWidget(); return; }
    const q = e.target.closest("[data-sai-q]");
    if (q) { sendMessage(q.dataset.saiQ); return; }
    const actBtn = e.target.closest("[data-sai-a]");
    if (actBtn) {
      const m = chat.msgs[Number(actBtn.dataset.saiM)];
      const act = m && m.actions && m.actions[Number(actBtn.dataset.saiA)];
      if (!act) return;
      if (act.type === "save_skills" && typeof state !== "undefined") {
        const valid = (act.skills || []).filter(s => typeof s === "string" && window.PUSULA_DATA && Object.hasOwn(PUSULA_DATA.skills, s));
        if (valid.length) {
          state.skills = [...new Set([...state.skills, ...valid])];
          if (typeof save === "function") save();
          act.done = true;
          saveChat();
          paintChat();
        }
      } else if (act.type === "navigate" && act.hash) {
        // anchor: sayfa çizildikten sonra o bölüme kaydır (ör. Açık veri → kör nokta).
        if (act.anchor) document.addEventListener("skadi:render", () => setTimeout(() => document.getElementById(act.anchor)?.scrollIntoView({ behavior: "instant", block: "start" }), 30), { once: true });
        location.hash = act.hash;
      } else if (act.type === "filter_tr" && act.field) {
        if (typeof trView !== "undefined") trView.field = act.field;
        location.hash = "#turkiye";
      }
      return;
    }
    if (e.target.closest("[data-sai-info]")) { openInfoPopup(); return; }
    if (e.target.closest("[data-sai-savekey]")) {
      const k = (document.getElementById("sai-key-in")?.value || "").trim();
      try { if (k) sessionStorage.setItem(KEY_STORE, k); else sessionStorage.removeItem(KEY_STORE); } catch {}
      document.getElementById("pop")?.close();
      if (document.body.dataset.view === "sohbet") render(); else ensureWidget();
      return;
    }
    if (e.target.closest("[data-sai-reset]")) {
      chat.msgs = [];
      chat.mood = "default";
      chat.detectedSkills = [];
      chat.focus = null;
      saveChat();
      if (document.body.dataset.view === "sohbet") render(); else ensureWidget();
    }
  });
})();
