// Skadi AI: Agentic kariyer danışmanı (DeepSeek V4.1 Flash JSON aksiyon protokolü + 10.651 gerçek ilan + çevrimdışı ML yedeği).
(() => {
  const OR_URL = "https://openrouter.ai/api/v1/chat/completions";
  const OR_MODEL = "deepseek/deepseek-v4.1-flash-1214";
  const STORE_KEY = "skadi_chat_v3";
  const KEY_STORE = "skadi_or_key";

  function getApiKey() {
    return (window.SKADI_LOCAL_CONFIG && window.SKADI_LOCAL_CONFIG.openRouterKey)
      || localStorage.getItem(KEY_STORE)
      || "";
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
    "unity": "Unity", "git": "Git", "github": "Git", "docker": "Docker",
    "kubernetes": "Kubernetes", "k8s": "Kubernetes", "aws": "AWS", "gcp": "GCP",
    "azure": "Azure", "terraform": "Terraform", "ci/cd": "CI/CD", "linux": "Linux",
    "sızma testi": "Sızma testi", "pentest": "Sızma testi", "owasp": "OWASP",
    "playwright": "Test otomasyonu", "selenium": "Test otomasyonu", "cypress": "Test otomasyonu",
  };

  const FIELD_HINTS = {
    ai: /yapay zek|makine öğren|llm|model|derin öğren|pytorch|nlp|\bai\b|\bml\b/i,
    veri: /veri bilim|veri mühendis|analiz|istatistik|sql|spark|tablo/i,
    backend: /backend|arka uç|api|sunucu|mikroservis|veritabanı|dağıtık/i,
    frontend: /frontend|ön yüz|arayüz|tasarım|react|vue|css|web site/i,
    web: /full.?stack|yazılım geliştir|web uygulama/i,
    guvenlik: /siber|güvenlik|hacker|sızma|pentest|owasp|açık bul/i,
    devops: /devops|bulut|cloud|docker|kubernetes|sre|altyapı|sunucu kur/i,
    mobil: /mobil|android|ios|telefon uygulama|flutter|react native/i,
    oyun: /oyun|unity|unreal|grafik|3d|2d/i,
    qa: /test otomasyon|\bqa\b|kalite|sdet|hata yakala/i,
    gomulu: /gömülü|embedded|robot|firmware|donanım|arduino|sensör|otonom/i,
  };

  let chat = { msgs: [], busy: false, mood: "default", detectedSkills: [], open: false };
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORE_KEY) || "null");
    if (saved && Array.isArray(saved.msgs)) chat.msgs = saved.msgs.slice(-24);
  } catch { /* gizli mod */ }

  function saveChat() {
    try { sessionStorage.setItem(STORE_KEY, JSON.stringify({ msgs: chat.msgs.slice(-24) })); } catch {}
  }

  function extractFromText(text) {
    const low = " " + text.toLocaleLowerCase("tr") + " ";
    const found = new Set(typeof state !== "undefined" ? state.skills : []);
    for (const [alias, skill] of Object.entries(SKILL_ALIASES)) {
      const rx = new RegExp(`(?:^|[\\s,.;:!?()/])${alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=$|[\\s,.;:!?()/])`, "i");
      if (rx.test(low)) found.add(skill);
    }
    const fields = [];
    for (const [f, rx] of Object.entries(FIELD_HINTS)) {
      if (rx.test(text)) fields.push(f);
    }
    const wantsTR = /türkiye|turkiye|istanbul|ankara|izmir|\btr\b/i.test(text);
    return { skills: [...found], fields, wantsTR };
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
      '   * {"type":"navigate","label":"Yapay zekâ sayfasını aç","hash":"#m-ai"} (geçerli hashler: #m-web, #m-backend, #m-frontend, #m-ai, #m-veri, #m-guvenlik, #m-devops, #m-mobil, #m-oyun, #m-qa, #m-gomulu, #endeks, #turkiye, #veri, #v-gundem, #sonuc)',
      '   * {"type":"filter_tr","label":"Türkiye Web ilanlarını aç","field":"web"}',
      "- Rakam uydurma; yalnızca aşağıdaki gerçek veriye dayan.",
      "",
      `GERÇEK SKADİ VERİSİ (${OZ ? OZ.updated : "2026-12-19"}):`,
      OZ ? `Arşiv: ${OZ.n} teknik ilan, ${OZ.companies} şirket, ${OZ.countryCount || 53} ülke, Türkiye: ${OZ.regions?.tr || 0} ilan.` : "",
      OZ && OZ.wilson95 ? `En sık beceriler: ${OZ.wilson95.slice(0, 8).map(x => `${x[0]} %${x[2]}`).join(", ")}.` : "",
      fieldCounts ? `11 Alan: ${fieldCounts}` : "",
      info.skills.length ? `Kullanıcının becerileri: ${info.skills.join(", ")}` : "Kullanıcı henüz beceri belirtmedi.",
      mlSummary,
      pathSummary,
    ].filter(Boolean).join("\n");

    return { systemPrompt, info, focusField, sampleJobs };
  }

  function parseAgenticResponse(raw, ctx) {
    const clean = (raw || "").trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
    try {
      const obj = JSON.parse(clean);
      if (obj && typeof obj.reply === "string") {
        const validHashes = new Set(["#endeks", "#turkiye", "#veri", "#v-gundem", "#sonuc", "#s-meslekler",
          ...Object.keys(FIELDS).map(k => "#m-" + k)]);
        const choices = Array.isArray(obj.choices)
          ? obj.choices.filter(x => typeof x === "string" && x.trim()).slice(0, 4)
          : [];
        const actions = Array.isArray(obj.actions)
          ? obj.actions.filter(a => a && typeof a.label === "string" && (
              (a.type === "navigate" && validHashes.has(a.hash)) ||
              (a.type === "save_skills" && Array.isArray(a.skills) && a.skills.length) ||
              (a.type === "filter_tr" && FIELDS[a.field])
            )).slice(0, 3)
          : [];
        return { text: obj.reply.trim(), choices, actions };
      }
    } catch { /* düz metin gelirse güvenli düşüş */ }
    return { text: clean || "Şu an yanıt üretemedim, tekrar dener misin?", choices: [], actions: [] };
  }

  function offlineFallbackReply(ctx) {
    const { info, focusField, sampleJobs } = ctx;
    const actions = [];
    if (info.skills.length) {
      actions.push({ type: "save_skills", label: `${info.skills.slice(0, 3).join(", ")} profilime ekle`, skills: info.skills });
    }
    if (focusField && FIELDS[focusField]) {
      const F = FIELDS[focusField];
      const path = window.SKADI_AI?.learningPaths?.[focusField]?.filter(x => !info.skills.includes(x.s)).slice(0, 3) || [];
      actions.push({ type: "navigate", label: `${F.name} sayfasını aç`, hash: `#m-${focusField}` });
      return {
        text: `Verilerimize göre sana en yakın yön **${F.name}**. ${path.length ? `Önce **${path.map(x => x.s).join(", ")}** odaklı ilerlemen yakınlığını en hızlı artırır.` : ""}`,
        choices: ["1 saatlik başlangıç projesi öner", "Türkiye'deki ilanlara bakalım", "Alternatif başka bir alan öner"],
        actions,
        jobs: sampleJobs,
      };
    }
    return {
      text: "Sıfırdan birlikte bulalım — seni bilgisayar başında en çok hangisi heyecanlandırır?",
      choices: ["Görsel arayüz ve web/mobil ürün", "Yapay zekâ ve veri modelleri", "Arka plan sistemleri ve güvenlik", "Oyun veya robotik/donanım"],
      actions: [],
      jobs: [],
    };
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

    const allUserText = chat.msgs.filter(m => m.role === "user").map(m => m.text).join("\n");
    const ctx = buildGroundedContext(allUserText);
    chat.detectedSkills = ctx.info.skills;

    const apiKey = getApiKey();
    const apiMsgs = [
      { role: "system", content: ctx.systemPrompt },
      ...chat.msgs.slice(-10).map(m => ({ role: m.role === "user" ? "user" : "assistant", content: m.text })),
    ];

    try {
      if (!apiKey) throw new Error("Anahtar yok");
      const resp = await fetch(OR_URL, {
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
      const fb = offlineFallbackReply(ctx);
      chat.msgs.push({ role: "assistant", text: fb.text, choices: fb.choices, actions: fb.actions, jobs: fb.jobs });
    } finally {
      chat.busy = false;
      chat.mood = "happy";
      saveChat();
      paintChat();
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
          <div class="sai-bubble">${formatMd(m.text)}${actionsHtml}${jobsHtml}</div>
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

  function openInfoPopup() {
    const OZ = window.SKADI_OZET || null;
    const mm = window.SKADI_AI && SKADI_AI.modelMeta;
    const hasKey = Boolean(getApiKey());
    popup("Skadi AI hakkında", `
      <p>Skadi AI, yanıtlarını <b>${OZ ? Number(OZ.n).toLocaleString("tr") : "10.651"} gerçek açık iş ilanına</b> (${OZ ? OZ.companies : 444} şirket, ${OZ ? (OZ.countryCount || 53) : 53} ülke, 11 uzmanlık alanı) dayandırır.</p>
      <p><b>Agentic mod:</b> Önerilen seçenekler tıklanabilir buton olarak çıkar; profiline beceri ekleyebilir ve ilgili Skadi ekranlarını tek tıkla açabilir.</p>
      <p><b>Model:</b> DeepSeek V4.1 Flash (OpenRouter). İnternet yoksa tarayıcı içi <b>çevrimdışı Bernoulli Naive Bayes</b> modeli${mm ? ` (%${Math.round(mm.accuracy * 100)} 5-katlı GroupKFold doğruluk)` : ""} devreye girer.</p>
      <p class="note">Sohbet geçmişin yalnızca bu sekmede tutulur. <a href="#veri">Açık veri ve yöntem →</a></p>
      <div class="sai-keybox"><label for="sai-key-in">İsteğe bağlı OpenRouter API anahtarı (${hasKey ? "etkin" : "çevrimdışı mod"})</label>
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
    if (e.target.closest("[data-sai-toggle]")) { chat.open = !chat.open; ensureWidget(); return; }
    if (e.target.closest("[data-sai-close]")) { chat.open = false; ensureWidget(); return; }
    const q = e.target.closest("[data-sai-q]");
    if (q) { sendMessage(q.dataset.saiQ); return; }
    const actBtn = e.target.closest("[data-sai-a]");
    if (actBtn) {
      const m = chat.msgs[Number(actBtn.dataset.saiM)];
      const act = m && m.actions && m.actions[Number(actBtn.dataset.saiA)];
      if (!act) return;
      if (act.type === "save_skills" && typeof state !== "undefined") {
        const valid = (act.skills || []).filter(s => window.PUSULA_DATA && PUSULA_DATA.skills[s]);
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
      try { if (k) localStorage.setItem(KEY_STORE, k); else localStorage.removeItem(KEY_STORE); } catch {}
      document.getElementById("pop")?.close();
      return;
    }
    if (e.target.closest("[data-sai-reset]")) {
      chat.msgs = [];
      chat.mood = "default";
      chat.detectedSkills = [];
      saveChat();
      if (document.body.dataset.view === "sohbet") render(); else ensureWidget();
    }
  });
})();
