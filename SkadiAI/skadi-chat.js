// Skadi AI: Profesyonel konuşma tabanlı kariyer danışmanı (DeepSeek V4.1 Flash + 10.651 gerçek ilan + çevrimdışı ML yedeği).
(() => {
  const OR_URL = "https://openrouter.ai/api/v1/chat/completions";
  const OR_MODEL = "deepseek/deepseek-v4.1-flash-1214";
  const STORE_KEY = "skadi_chat_v2";
  const KEY_STORE = "skadi_or_key";

  function getApiKey() {
    return (window.SKADI_LOCAL_CONFIG && window.SKADI_LOCAL_CONFIG.openRouterKey)
      || localStorage.getItem(KEY_STORE)
      || "";
  }

  const QUICK = [
    { t: "Bana uygun alanı bul", q: "Hiçbir şey bilmiyorum, birkaç kısa soruyla bana en uygun yazılım alanını bulalım." },
    { t: "Becerilerime göre öner", q: "Python ve SQL biliyorum, 11 alan içinde hangisi bana en yakın ve sıradaki 3 adımım ne olmalı?" },
    { t: "Türkiye yeni mezun piyasası", q: "Türkiye'de staj ve yeni mezun ilanları en çok hangi becerileri istiyor?" },
    { t: "Yapay zekâ ve gelecek", q: "Yapay zekâ yazılımcıları bitirecek mi? Güncel ilanlar ve araştırmalar ne gösteriyor?" },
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

  let chat = { msgs: [], busy: false, mood: "default", detectedSkills: [] };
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
          .map(([f, p]) => `${(FIELDS[f] && FIELDS[f].name) || f} (${f}): ${p.n} ilan, medyan deneyim ${p.deneyim?.medyan ?? "–"} yıl, ABD ücret medyanı ${p.ucret?.medyan ? "$" + Math.round(p.ucret.medyan / 1000) + "k" : "–"}`)
          .join("\n")
      : "";

    let mlSummary = "";
    let focusField = info.fields[0] || null;
    if (info.skills.length && typeof predictFieldAI === "function") {
      const probs = predictFieldAI(new Set(info.skills));
      if (probs && probs.length) {
        if (!focusField) focusField = probs[0].f;
        mlSummary = "Çevrimdışı Bernoulli Naive Bayes tahmini: " +
          probs.slice(0, 4).map(x => `${FIELDS[x.f]?.name || x.f} %${x.p}`).join(", ");
      }
    }

    let pathSummary = "";
    if (focusField && AI && AI.learningPaths && AI.learningPaths[focusField]) {
      pathSummary = `${FIELDS[focusField]?.name || focusField} öncelikli öğrenme sırası: ` +
        AI.learningPaths[focusField].slice(0, 6).map(x => `${x.s} (+${x.gain} puan)`).join(", ");
    }

    let graphSummary = "";
    if (info.skills.length && AI && AI.skillGraph) {
      const pairs = info.skills.slice(0, 3).map(s => {
        const rel = (AI.skillGraph[s] || []).slice(0, 3).map(e => `${e.s} (%${Math.round(e.cond * 100)})`).join(", ");
        return rel ? `${s} -> ${rel}` : "";
      }).filter(Boolean);
      graphSummary = pairs.join(" | ");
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
      "Sen Skadi AI'sın: üniversite bilgisayar/yazılım öğrencileri için kıdemli, dürüst ve veri-temelli bir kariyer mentorüsün.",
      "ÜSLUP VE KALİTE KURALLARI:",
      "1. Yapay dolgu girişleri ('Harika soru!', 'Tabii ki yardımcı olayım!') KULLANMA; doğrudan öze gir.",
      "2. Yalnızca aşağıda verilen gerçek Skadi verilerine dayan; kesinlikle rakam veya istatistik uydurma.",
      "3. Kullanıcı henüz alanını bilmiyorsa tek seferde 2 kısa, keskin ve seçilebilir soru sor (ilgi + çalışma tarzı); 2. veya 3. turda somut olarak en uygun 2 alanı, nedenini ve 1 saatlik somut ilk denemeyi öner.",
      "4. Kullanıcı beceri veya alan belirttiyse şu temiz yapıyla cevap ver: Kısa tanı (1-2 cümle) → En yüksek getirili 3 beceri (madde madde, gerçek veriye dayalı) → Somut 1 saatlik ilk adım.",
      "5. Cevabın net, okunaklı, en fazla 150 kelime olsun. Markdown kalın (**...**) ve kısa madde listeleri (- ...) kullan.",
      "",
      `GERÇEK VERİ BAĞLAMI (${OZ ? OZ.updated : "2026-12-19"}):`,
      OZ ? `- Arşiv: ${OZ.n} açık teknik ilan, ${OZ.companies} şirket, ${OZ.countryCount || 53} ülke (Türkiye: ${OZ.regions?.tr || 0} ilan).` : "",
      OZ && OZ.wilson95 ? `- En sık 8 beceri: ${OZ.wilson95.slice(0, 8).map(x => `${x[0]} %${x[2]}`).join(", ")}.` : "",
      fieldCounts ? `- 11 Uzmanlık Alanı:\n${fieldCounts}` : "",
      info.skills.length ? `- Kullanıcının becerileri: ${info.skills.join(", ")}` : "- Kullanıcı beceri belirtmedi.",
      mlSummary,
      pathSummary,
      graphSummary,
      sampleJobs.length ? `- İlgili açık ilan örnekleri: ${sampleJobs.map(j => `${j.title} (${j.company})`).join("; ")}` : "",
    ].filter(Boolean).join("\n");

    return { systemPrompt, info, focusField, sampleJobs };
  }

  function offlineFallbackReply(ctx) {
    const { info, focusField, sampleJobs } = ctx;
    const lines = [];
    if (info.skills.length) lines.push(`Mevcut temelin: **${info.skills.join(", ")}**.`);
    if (focusField && FIELDS[focusField]) {
      const F = FIELDS[focusField];
      lines.push(`Verilerimize göre en güçlü eşleşme: **${F.name}**.`);
      const path = window.SKADI_AI?.learningPaths?.[focusField]?.filter(x => !info.skills.includes(x.s)).slice(0, 3) || [];
      if (path.length) {
        lines.push("**Öncelikli 3 beceri:**\n" + path.map(x => `- **${x.s}** (+${x.gain} puan yakınlık)`).join("\n"));
      }
      lines.push(`**1 saatlik ilk adım:** ${F.trial}`);
    } else {
      lines.push("Sana en uygun yönü netleştirmek için 2 kısa soru:");
      lines.push("- **Hangisi seni daha çok çeker?** Ekranda görünen ürün/oyun mu, veri ve yapay zekâ modelleri mi, yoksa arka plan sistemleri/güvenlik/donanım mı?");
      lines.push("- **Şu an derste ya da kendi başına dokunduğun bir dil/araç var mı?** (Hiç yoksa 'sıfırdan' yazman yeterli.)");
    }
    return { text: lines.join("\n\n"), jobs: sampleJobs };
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
          max_tokens: 650,
          temperature: 0.55,
          reasoning: { effort: "none" },
        }),
      });
      if (!resp.ok) throw new Error("HTTP " + resp.status);
      const data = await resp.json();
      const reply = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content || "").trim();
      if (!reply) throw new Error("Boş yanıt");
      chat.msgs.push({ role: "assistant", text: reply, jobs: ctx.sampleJobs, field: ctx.focusField });
    } catch {
      const fb = offlineFallbackReply(ctx);
      chat.msgs.push({ role: "assistant", text: fb.text, jobs: fb.jobs, field: ctx.focusField });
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
    return chat.msgs.map(m => {
      if (m.role === "user") {
        return `<div class="sai-msg user"><div class="sai-bubble">${formatMd(m.text)}</div></div>`;
      }
      const jobsHtml = m.jobs && m.jobs.length
        ? `<details class="sai-sources"><summary>İlgili açık ilanlar (${m.jobs.length})</summary><ul>${m.jobs.map(j =>
            `<li><a href="${link(j.url)}" target="_blank" rel="noopener">${esc(j.title)}</a> <span>${firm(j.company)}</span></li>`).join("")}</ul></details>`
        : "";
      const fieldLink = m.field && FIELDS[m.field]
        ? `<a class="sai-pill" href="#m-${m.field}">${FIELDS[m.field].name} →</a>`
        : "";
      return `<div class="sai-msg bot">
        <img class="sai-av" src="SkadiAI/skadi-ai-mini.svg" width="34" height="34" alt="">
        <div class="sai-bubble">${formatMd(m.text)}${jobsHtml}${fieldLink ? `<div class="sai-foot">${fieldLink}</div>` : ""}</div>
      </div>`;
    }).join("") + (chat.busy ? `<div class="sai-msg bot"><img class="sai-av" src="SkadiAI/skadi-ai-dusunuyor.svg" width="34" height="34" alt=""><div class="sai-bubble sai-dots"><span></span><span></span><span></span></div></div>` : "");
  }

  function paintChat() {
    const log = document.getElementById("sai-log");
    const face = document.getElementById("sai-face");
    const btn = document.getElementById("sai-send");
    const inp = document.getElementById("sai-in");
    if (log) { log.innerHTML = renderMsgs(); log.scrollTop = log.scrollHeight; }
    if (face) face.src = mascotSrc();
    if (btn) btn.disabled = chat.busy;
    if (inp) inp.disabled = chat.busy;
  }

  function openInfoPopup() {
    const OZ = window.SKADI_OZET || null;
    const mm = window.SKADI_AI && SKADI_AI.modelMeta;
    const hasKey = Boolean(getApiKey());
    popup("Skadi AI hakkında", `
      <p>Skadi AI, yanıtlarını <b>${OZ ? Number(OZ.n).toLocaleString("tr") : "10.651"} gerçek açık iş ilanına</b> (${OZ ? OZ.companies : 444} şirket, ${OZ ? (OZ.countryCount || 53) : 53} ülke, 11 uzmanlık alanı) dayandırır.</p>
      <p><b>Model:</b> DeepSeek V4.1 Flash (OpenRouter). İnternet kesilirse veya anahtar tanımlı değilse tarayıcı içi <b>çevrimdışı Bernoulli Naive Bayes</b> modeli${mm ? ` (%${Math.round(mm.accuracy * 100)} 5-katlı GroupKFold doğruluk)` : ""} otomatik devreye girer.</p>
      <p class="note">Sohbet geçmişin yalnızca bu tarayıcı sekmesinde (<code>sessionStorage</code>) tutulur; sunucuya kaydedilmez. <a href="#veri">Açık veri ve yöntem →</a></p>
      <div class="sai-keybox"><label for="sai-key-in">İsteğe bağlı OpenRouter API anahtarı (${hasKey ? "etkin" : "çevrimdışı mod"})</label>
        <div class="sai-keyrow"><input id="sai-key-in" type="password" placeholder="sk-or-v1-..." value=""><button type="button" class="plain" data-sai-savekey>Kaydet</button></div></div>
    `);
  }

  window.sohbetView = () => {
    const syncBar = chat.detectedSkills.length
      ? `<div class="sai-sync"><span>Yakalanan beceriler: <b>${chat.detectedSkills.map(esc).join(", ")}</b></span><button type="button" class="link" data-sai-sync>Profilime aktar →</button></div>`
      : "";
    return `<div class="sai-shell">
      <div class="sai-topbar">
        <div class="sai-brand">
          <img id="sai-face" src="${mascotSrc()}" width="44" height="44" alt="Skadi AI">
          <h1>Skadi <strong>AI</strong></h1>
        </div>
        <div class="sai-tools">
          ${chat.msgs.length ? `<button type="button" class="sai-icon" data-sai-reset title="Yeni sohbet" aria-label="Yeni sohbet">↻</button>` : ""}
          <button type="button" class="sai-icon" data-sai-info title="Veri kaynağı ve model bilgisi" aria-label="Veri kaynağı ve model bilgisi">i</button>
        </div>
      </div>
      ${syncBar}
      <div class="sai-log" id="sai-log" aria-live="polite">${renderMsgs()}</div>
      <form class="sai-composer" id="sai-form">
        <input id="sai-in" type="text" placeholder="Bir soru sor veya bildiklerini yaz…" autocomplete="off" ${chat.busy ? "disabled" : ""}>
        <button id="sai-send" type="submit" aria-label="Gönder" ${chat.busy ? "disabled" : ""}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
        </button>
      </form>
    </div>`;
  };

  document.addEventListener("submit", e => {
    if (e.target && e.target.id === "sai-form") {
      e.preventDefault();
      const inp = document.getElementById("sai-in");
      if (!inp) return;
      const val = inp.value;
      inp.value = "";
      sendMessage(val);
    }
  });

  document.addEventListener("click", e => {
    const q = e.target.closest("[data-sai-q]");
    if (q) { sendMessage(q.dataset.saiQ); return; }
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
      render();
      return;
    }
    if (e.target.closest("[data-sai-sync]")) {
      if (typeof state !== "undefined" && chat.detectedSkills.length) {
        state.skills = [...new Set([...state.skills, ...chat.detectedSkills])];
        if (typeof save === "function") save();
        location.hash = "#sonuc";
      }
    }
  });
})();
