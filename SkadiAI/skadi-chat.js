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
    { t: "Alanımı birlikte bulalım", q: "Hiçbir şey bilmiyorum, konuşarak bana uygun alanı bulalım." },
    { t: "Bildiklerime göre öner", q: "Python ve SQL biliyorum, bana en uygun alan ve sıradaki adım ne?" },
    { t: "Türkiye yeni mezun", q: "Türkiye'de staj ve yeni mezun ilanları ne istiyor?" },
    { t: "Yapay zekâ ve gelecek", q: "Yapay zekâ yazılımcıları bitirecek mi? Gerçek veriler ne diyor?" },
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
      '{"reply":"...", "choices":["...", "..."], "actions":[{"type":"navigate","label":"...","hash":"#m-ai"}]}',
      "",
      "JSON ALAN KURALLARI:",
      '- "reply": Çok doğal, insansı, kısa (en fazla 2-3 cümle, 65 kelime) Türkçe yanıt. Asla "Harika soru!", "1) ... 2) ..." gibi yapay şablonlar kullanma. Seçenekleri reply metnine yazma; onları "choices" dizisine koy çünkü site onları gerçek tıklanabilir butonlara çevirecek!',
      '- "choices": Kullanıcının tek tıkla cevap verebileceği 2 ila 4 kısa, net seçenek (her biri en fazla 6 kelime). Eğer konuşma net bir sonuca ulaştıysa boş [] olabilir veya devam sorusu sunabilir.',
      '- "actions": Sitenin doğrudan çalıştırabileceği en fazla 2 eylem (isteğe bağlı, yoksa []):',
      '   * {"type":"save_skills","label":"Python ve SQL\'i profilime ekle","skills":["Python","SQL"]} (yalnızca geçerli beceri adlarıyla)',
      '   * {"type":"navigate","label":"Yapay zekâ sayfasını aç","hash":"#m-ai"} (geçerli hashler: #m-web, #m-backend, #m-frontend, #m-ai, #m-veri, #m-guvenlik, #m-devops, #m-mobil, #m-oyun, #m-qa, #m-gomulu, #endeks, #turkiye, #veri, #v-gundem, #sonuc, #arastirma, #akademik, #kanit)',
      '   * {"type":"filter_tr","label":"Türkiye Web ilanlarını aç","field":"web"}',
      "- Rakam uydurma; yalnızca aşağıdaki gerçek veriye dayan.",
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
        return { text: obj.reply.trim(), choices, actions };
      }
    } catch { /* düz metin gelirse güvenli düşüş */ }
    return { text: clean || "Şu an yanıt üretemedim, tekrar dener misin?", choices: [], actions: [] };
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
    const say = (text, choices, actions = [], jobs = []) => ({ text, choices, actions, jobs, offline: true });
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
    // Verinin sınırı soruluyorsa dürüst cevap: kör nokta ve harmanlanan kaynaklar.
    if (/(türkiye|turkiye|veri|ilan).{0,40}(neden az|az mı|yetersiz|çok az|güvenilir mi)|neden (bu kadar )?az/i.test(t)) {
      const n = typeof DATA !== "undefined" ? DATA.items.filter(p => p.region === "tr").length : null;
      return say(`Haklı bir soru. Türkiye'deki teknik ilanların önemli bir kısmı Kariyer.net ve LinkedIn gibi kazınmasına izin verilmeyen sitelerde; biz yalnızca şirketlerin herkese açık ilan panolarını ve Workable'ın açık aramasını kullanıyoruz${n ? `, bu yüzden eşleştirmede ${n} Türkiye ilanı var` : ""}. Açık ilanlar zaten piyasanın görünen kısmı. Bu yüzden ilan verisini "ne isteniyor" sorusu için, TÜİK'in kayıtlı istihdam verisini "mezunlar gerçekte nerede" sorusu için, WEF ve anketleri de "gelecek ne getiriyor" sorusu için birlikte okuyoruz.`,
        ["Türkiye'de staj ilanları", "Yapay zekâ ve gelecek"], [{ type: "navigate", label: "Verinin kör noktasını oku", hash: "#veri" }]);
    }
    // Bölüm adı geçiyorsa: o bölümün dersleriyle en doğrudan bağlı meslekler ve verinin kapsamı.
    const deptHit = typeof DEPTS !== "undefined" ? DEPTS.find(d => new RegExp({ bm: "bilgisayar mühendis", ym: "yazılım mühendis", bb: "bilgisayar bilim|matematik", ybs: "yönetim bilişim|\\bybs\\b", eem: "elektrik|elektronik", end: "endüstri" }[d.id], "i").test(t)) : null;
    if (deptHit && !lastInfo.typed.length && typeof DEPT_INFO !== "undefined" && DEPT_INFO[deptHit.id]) {
      const roles = (DEPT_INFO[deptHit.id].roles || []).filter(r => FIELDS[r[0]]).slice(0, 4);
      const limit = { end: " Dürüst olayım: Endüstri mühendisliğinin üretim, tedarik zinciri ve süreç yönetimi gibi ana yolları topladığımız yazılım ilanlarının kapsamında değil; burada yalnızca veri ve yazılım tarafını gösterebiliyorum.", eem: " Enerji ve donanım tasarımı gibi yollar ilan verimizin kapsamında değil; yazılım, gömülü sistemler ve veri tarafını gösterebiliyorum.", ybs: " İş analistliği ve ERP danışmanlığı ilanları verimizde az; veri ve yazılım tarafını gösterebiliyorum." }[deptHit.id] || "";
      chat.focus = roles[0] ? roles[0][0] : chat.focus;
      return say(`${deptHit.t} derslerinin en doğrudan hazırladığı teknik meslekler: ${roles.map(r => fname(r[0])).join(", ")}.${limit} Bildiğin birkaç beceriyi yazarsan hangisine ne kadar yakın olduğunu söylerim.`,
        roles.slice(0, 3).map(r => `${fname(r[0])} için ne öğrenmeliyim?`), [{ type: "navigate", label: `${deptHit.t} sayfasını aç`, hash: `#v-bolum-${deptHit.id}` }]);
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
        ["Yapay zekâ alanına bakalım", "Hangi beceriyi önce öğrenmeliyim?"], [{ type: "navigate", label: "Dış araştırmaları aç", hash: "#arastirma" }]);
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
        [{ type: "filter_tr", label: "Türkiye ilanlarının hepsini aç", field: f && pool("tr", f).length ? f : "web" }], jobs);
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
        ["1 saatlik başlangıç projesi öner", "Türkiye'deki ilanlara bakalım", "Başka bir alan öner"], [...saveAct, go(f)].slice(0, 2));
    }
    if (f) {
      const isNew = chat.focus !== f;
      chat.focus = f;
      const path = window.SKADI_AI?.learningPaths?.[f]?.filter(x => !have.has(x.s)).slice(0, 3) || [];
      const mlTxt = ml.length && ml[0].f === f ? ` Seçtiğin beceriler de istatistiksel olarak en çok bu alana benziyor (%${ml[0].p}).` : "";
      return say(isNew
        ? `Verilerimize göre sana yakın bir yön: **${fname(f)}**.${mlTxt} ${path.length ? `Önce **${path.map(x => x.s).join(", ")}** odaklı ilerlemen yakınlığını en hızlı artırır.` : ""}`
        : `Hâlâ **${fname(f)}** üzerindeyiz. Bir saatlik deneme mi, Türkiye'deki ilanlar mı, yoksa başka bir alan mı bakalım?`,
        ["1 saatlik başlangıç projesi öner", "Türkiye'deki ilanlara bakalım", "Başka bir alan öner"], [...saveAct, go(f)].slice(0, 2), isNew ? sampleJobs : []);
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
      });
    } catch {
      const fb = offlineFallbackReply(ctx, text);
      chat.msgs.push({ role: "assistant", text: fb.text, choices: fb.choices, actions: fb.actions, jobs: fb.jobs, offline: true });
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

  function renderMsgs() {
    if (!chat.msgs.length) {
      return `<div class="sai-empty">
        <img src="SkadiAI/skadi-ai.svg" width="68" height="68" alt="">
        <h2>Neyi keşfetmek istersin?</h2>
        <div class="sai-grid">${QUICK.map(q => `<button type="button" data-sai-q="${esc(q.q)}"><b>${esc(q.t)}</b><span>${esc(q.q)}</span></button>`).join("")}</div>
      </div>`;
    }
    const lastIdx = chat.msgs.length - 1;
    return chat.msgs.map((m, idx) => {
      if (m.role === "user") {
        return `<div class="sai-msg user"><div class="sai-bubble">${formatMd(m.text)}</div></div>`;
      }
      const isLast = idx === lastIdx && !chat.busy;
      const choicesHtml = isLast && m.choices && m.choices.length
        ? `<div class="sai-choices" role="group" aria-label="Önerilen seçenekler">${m.choices.map(c =>
            `<button type="button" data-sai-q="${esc(c)}">${esc(c)}</button>`).join("")}</div>`
        : "";
      const actionsHtml = m.actions && m.actions.length
        ? `<div class="sai-actions">${m.actions.map((a, ai) =>
            `<button type="button" class="sai-act${a.done ? " done" : ""}" data-sai-m="${idx}" data-sai-a="${ai}">${a.done ? "✓ " : "⚡ "}${esc(a.label)}</button>`).join("")}</div>`
        : "";
      const jobsHtml = m.jobs && m.jobs.length
        ? `<details class="sai-sources"><summary>İlgili açık ilanlar (${m.jobs.length})</summary><ul>${m.jobs.map(j =>
            `<li><a href="${link(j.url)}" target="_blank" rel="noopener">${esc(j.title)}</a> <span>${firm(j.company)}</span></li>`).join("")}</ul></details>`
        : "";
      return `<div class="sai-msg bot">
        <img class="sai-av" src="SkadiAI/skadi-ai-mini.svg" width="34" height="34" alt="">
        <div class="sai-col">
          <div class="sai-bubble">${formatMd(m.text)}${actionsHtml}${jobsHtml}${m.offline ? `<p class="sai-off">Çevrimdışı mod · Skadi ilanları ve kaynaklı araştırmalardan kurallarla üretildi</p>` : ""}</div>
          ${choicesHtml}
        </div>
      </div>`;
    }).join("") + (chat.busy ? `<div class="sai-msg bot"><img class="sai-av" src="SkadiAI/skadi-ai-dusunuyor.svg" width="34" height="34" alt=""><div class="sai-bubble sai-dots"><span></span><span></span><span></span></div></div>` : "");
  }

  function paintChat() {
    document.querySelectorAll("[data-sai-log]").forEach(log => {
      log.innerHTML = renderMsgs();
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
          <div class="sai-brand"><img data-sai-face src="${mascotSrc()}" width="34" height="34" alt=""><b>Skadi <strong>AI</strong></b></div>
          <div class="sai-tools">
            ${chat.msgs.length ? `<button type="button" class="sai-icon sm" data-sai-reset title="Yeni sohbet" aria-label="Yeni sohbet">↻</button>` : ""}
            <a class="sai-icon sm" href="#sohbet" data-sai-close title="Tam ekran aç" aria-label="Tam ekran aç">↗</a>
            <button type="button" class="sai-icon sm" data-sai-info title="Bilgi" aria-label="Bilgi">i</button>
            <button type="button" class="sai-icon sm" data-sai-close title="Kapat" aria-label="Kapat">✕</button>
          </div>
        </div>
        <div class="sai-log mini" data-sai-log aria-live="polite">${renderMsgs()}</div>
        <form class="sai-composer mini" data-sai-form>
          <input data-sai-in type="text" placeholder="Skadi AI'a sor…" autocomplete="off" ${chat.busy ? "disabled" : ""}>
          <button data-sai-send type="submit" aria-label="Gönder" ${chat.busy ? "disabled" : ""}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
          </button>
        </form>
      </section>`;
      const lg = root.querySelector("[data-sai-log]");
      if (lg) lg.scrollTop = lg.scrollHeight;
    } else {
      root.innerHTML = `<button type="button" class="sai-fab" data-sai-toggle aria-label="Skadi AI sohbetini aç" title="Skadi AI">
        <img src="SkadiAI/skadi-ai-mini.svg" width="44" height="44" alt="">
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
      <p><b>Model:</b> DeepSeek V4.1 Flash (OpenRouter). İnternet yoksa tarayıcı içi <b>çevrimdışı Bernoulli Naive Bayes</b> modeli${mm ? ` (görmediği şirketlerde %${Math.round(mm.accuracy * 100)} doğru; hep en kalabalık alanı söylemek %${Math.round((mm.baselineAccuracy || 0) * 100)})` : ""} devreye girer.</p>
      <p class="note"><b>Gizlilik:</b> Anahtar girilmediyse (çevrimdışı mod) yazdıkların cihazından çıkmaz. Anahtar girildiyse mesajların cevap üretilmesi için OpenRouter üzerinden dil modeline gönderilir.</p>
      <p class="note">Sohbet geçmişin yalnızca bu sekmede tutulur. <a href="#veri">Açık veri ve yöntem →</a></p>
      <p class="note">Dış araştırma kayıtları ayrıca <a href="#arastirma">Raporlar</a> ve <a href="#akademik">Akademik beceriler</a> sayfalarında kapsam, yöntem ve kaynaklarıyla gösterilir.</p><div class="sai-keybox"><label for="sai-key-in">CampusHack Skadi için geçici demo anahtarı / kendi OpenRouter anahtarınız (${hasKey ? "etkin" : "çevrimdışı mod"}) · yalnızca bu sekmede tutulur, sekmeyi kapatınca silinir</label>
        <div class="sai-keyrow"><input id="sai-key-in" type="password" placeholder="sk-or-v1-..." value=""><button type="button" class="plain" data-sai-savekey>Kaydet</button></div></div>
    `);
  }

  window.sohbetView = () => {
    return `<div class="sai-shell">
      <div class="sai-topbar">
        <div class="sai-brand">
          <img id="sai-face" data-sai-face src="${mascotSrc()}" width="44" height="44" alt="Skadi AI">
          <h1>Skadi <strong>AI</strong></h1>
        </div>
        <div class="sai-tools">
          ${chat.msgs.length ? `<button type="button" class="sai-icon" data-sai-reset title="Yeni sohbet" aria-label="Yeni sohbet">↻</button>` : ""}
          <button type="button" class="sai-icon" data-sai-info title="Veri kaynağı ve model bilgisi" aria-label="Veri kaynağı ve model bilgisi">i</button>
        </div>
      </div>
      <div class="sai-log" id="sai-log" data-sai-log aria-live="polite">${renderMsgs()}</div>
      <form class="sai-composer" id="sai-form" data-sai-form>
        <input id="sai-in" data-sai-in type="text" placeholder="Bir soru sor veya bildiklerini yaz…" autocomplete="off" ${chat.busy ? "disabled" : ""}>
        <button id="sai-send" data-sai-send type="submit" aria-label="Gönder" ${chat.busy ? "disabled" : ""}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
        </button>
      </form>
    </div>`;
  };

  document.addEventListener("submit", e => {
    if (e.target && (e.target.id === "sai-form" || e.target.hasAttribute("data-sai-form"))) {
      e.preventDefault();
      const inp = e.target.querySelector("[data-sai-in]") || document.getElementById("sai-in");
      if (!inp) return;
      const val = inp.value;
      inp.value = "";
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
