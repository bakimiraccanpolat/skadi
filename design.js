// Tasarım paneli: yalnızca bu bilgisayarda ya da adrese ?tasarim eklenince görünür.
(() => {
  if (!["localhost", "127.0.0.1"].includes(location.hostname) && !location.search.includes("tasarim")) return;
  const PRESETS = {
    "Uzay": { back: "uzay" },
    "Harita": { back: "harita", s1: "#e6ecf5", s2: "#f7e6dc", c1: "#f5f1e9", c2: "#f1ece2", c3: "#f6efe5", hero: "#1c2740", ink: "#1c2740", btn: "#22345a", accent: "#e9774a" },
    "Nane": { s1: "#d9efe5", s2: "#f4f0d3", c1: "#d9efe5", c2: "#eaf3dc", c3: "#f4f0d3", hero: "#1f3b36", ink: "#1f3b36", btn: "#37705f", accent: "#f0c987" },
    "Lavanta": { s1: "#e6dff7", s2: "#d9e9f7", c1: "#e6dff7", c2: "#e3e4f8", c3: "#d9e9f7", hero: "#332a52", ink: "#332a52", btn: "#65529c", accent: "#f3b6c8" },
    "Şeftali": { s1: "#fde2d6", s2: "#fbf0cf", c1: "#fde2d6", c2: "#fceadb", c3: "#fbf0cf", hero: "#4a2c2a", ink: "#4a2c2a", btn: "#a04c43", accent: "#f7c873" },
    "Buz": { s1: "#d8ecf5", s2: "#e9ecf2", c1: "#d8ecf5", c2: "#e2eff5", c3: "#e9ecf2", hero: "#1c3648", ink: "#1c3648", btn: "#2c6689", accent: "#f5c3a2" },
  };
  const FONT_NAMES = { modern: "Modern", klasik: "Klasik", yuvarlak: "Yumuşak", guclu: "Güçlü", elyazisi: "El yazısı" };
  const ROWS = [
    ...(!SHOW_SPEAKERS ? [] : [["Giriş sahneleri", [["s1", "1. sahne zemini", "color"], ["s2", "2. sahne zemini", "color"], ["wait", "Sahnede kalma", [3, 20, 1, " sn"]], ["slide", "Geçiş süresi", [200, 2000, 100, " ms"]]]]]),
    ["Arka plan", [["back", "Arkadaki görüntü", { uzay: "Yıldızlar", harita: "Harita çizgileri", isiklar: "Yumuşak ışıklar", bos: "Yalnızca renk" }], ["glass", "Saydamlık", [0, 90, 5, "%"]]]],
    ["Renkler", [["hero", "Giriş yazısı", "color"], ["paper", "Kart zemini", "color"], ["ink", "Kart yazısı", "color"], ["btn", "Düğmeler", "color"], ["accent", "Vurgu", "color"]]],
    ["Arka plan renkleri", [["c1", "Başlangıç rengi", "color"], ["c2", "Orta renk", "color"], ["c3", "Bitiş rengi", "color"], ["shape", "Geçiş türü", { linear: "Düz", radial: "Dairesel" }], ["angle", "Geçiş açısı", [0, 360, 5, "°"]], ["move", "Yavaşça hareket etsin", "check"]]],
    ["Biçim", [["font", "Başlık yazı tipi", FONT_NAMES], ["radius", "Köşe yuvarlaklığı", [0, 48, 1, "px"]]]],
    ["Portal", [["portal", "Giriş süresi", [900, 4000, 100, " ms"]]]],
    ["Açılır pencere", [["popup", "Nereden açılsın", { center: "Ortada", bottom: "Alttan", side: "Yandan" }], ["speed", "Açılma süresi", [0, 800, 20, " ms"]], ["dim", "Arka plan karartma", [0, 90, 5, "%"]]]],
  ];
  const TEXT_ROWS = [["color", "Renk", "color"], ["size", "Boyut", [40, 250, 5, "%"]], ["font", "Yazı tipi", { "": "Değiştirme", ...FONT_NAMES }], ["weight", "Kalınlık", { "": "Değiştirme", 300: "İnce", 400: "Normal", 700: "Kalın", 900: "Çok kalın" }], ["align", "Hizalama", { "": "Değiştirme", left: "Sola", center: "Ortaya", right: "Sağa" }], ["italic", "İtalik", "check"]];
  const input = (a, k, type) => {
    if (type === "color") return `<input type="color" data-${a}="${k}">`;
    if (type === "check") return `<input type="checkbox" data-${a}="${k}">`;
    if (Array.isArray(type)) return `<span><output data-${a}o="${k}" data-u="${type[3]}"></output><input type="range" data-${a}="${k}" min="${type[0]}" max="${type[1]}" step="${type[2]}"></span>`;
    return `<select data-${a}="${k}">${Object.entries(type).map(([v, t]) => `<option value="${v}">${t}</option>`).join("")}</select>`;
  };
  const rows = (a, list) => list.map(([k, l, t]) => `<label><span>${l}</span>${input(a, k, t)}</label>`).join("");
  const open = document.createElement("button");
  open.type = "button"; open.className = "d-open"; open.title = "Tasarımı düzenle";
  open.setAttribute("aria-label", open.title);
  open.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 7h3m5 0h8M4 17h8m5 0h3"/><circle cx="9.5" cy="7" r="2.5"/><circle cx="14.5" cy="17" r="2.5"/></svg>';
  const box = document.createElement("aside");
  box.className = "d-box"; box.hidden = true; box.setAttribute("aria-label", "Tasarım paneli");
  box.innerHTML = `<div class="d-head"><b>Tasarım</b><span><button type="button" data-undo disabled>Geri al</button> <button type="button" data-close>Kapat</button></span></div>
    <button type="button" class="d-edit" data-edit aria-pressed="false">Yazı seç ve taşı</button>
    <div class="d-text" hidden><p class="d-hint"></p><div class="d-sel" hidden><p class="d-name"></p>${rows("x", TEXT_ROWS)}<button type="button" data-clear>Bu yazıyı eski haline getir</button></div></div>
    <div class="d-pre">${Object.entries(PRESETS).map(([n, p]) => { const t = { ...THEME, ...p }; return `<button type="button" data-preset="${n}"><i style="background:linear-gradient(135deg,${t.s1} 50%,${t.s2} 50%)"></i>${n}</button>`; }).join("")}</div>
    <p class="d-warn" role="status"></p>
    ${ROWS.map(([h, r]) => `<fieldset><legend>${h}</legend>${rows("k", r)}</fieldset>`).join("")}
    <div class="d-foot"><button type="button" data-try>Örnek pencere aç</button><button type="button" data-copy>Ayarları kopyala</button><button type="button" data-zero>Her şeyi sıfırla</button></div>
    <textarea readonly hidden aria-label="Kopyalanacak ayarlar"></textarea>`;
  document.body.append(box, open);
  const q = s => box.querySelector(s);

  /* ---------- kayıt ve geri alma ---------- */
  const past = []; let last = 0;
  function change(t, fresh) {
    const now = Date.now();
    if (fresh || now - last > 600) { past.push(theme); if (past.length > 60) past.shift(); }
    last = now; put(t);
  }
  function put(t) {
    theme = t; try { localStorage.setItem("skadi-tema", JSON.stringify({ ...theme, v: THEME_V })); } catch { /* gizli mod */ }
    sync();
  }
  const undo = () => { if (past.length) { last = 0; put(past.pop()); } };

  /* ---------- yazı seçme ve taşıma ---------- */
  let editing = false, selKey = null, drag = null;
  const PICK = "h1,h2,h3,[data-t],p,a,b,button,legend,li,figcaption,small";
  const pickable = t => { if (!(t instanceof Element) || t.closest(".d-box,.d-open,[data-noedit]")) return null; const el = t.closest(PICK); return el && el.closest("main,header,footer") ? el : null; };
  const hex = c => { const m = c.match(/[\d.]+/g); return c.startsWith("rgb") && m ? "#" + m.slice(0, 3).map(n => Math.round(+n).toString(16).padStart(2, "0")).join("") : "#27324d"; };
  const setText = (p, fresh) => change({ ...theme, texts: { ...theme.texts, [selKey]: { ...theme.texts[selKey], ...p } } }, fresh);

  function setEditing(on) {
    editing = on; if (!on) selKey = null;
    document.documentElement.toggleAttribute("data-editing", on);
    q("[data-edit]").setAttribute("aria-pressed", on);
    q("[data-edit]").textContent = on ? "Yazı düzenlemeyi bitir" : "Yazı seç ve taşı";
    document.dispatchEvent(new CustomEvent("skadi:edit", { detail: on }));
    sync();
  }
  document.addEventListener("pointerdown", e => {
    if (!editing || e.button) return;
    const el = pickable(e.target); if (!el) return;
    e.preventDefault(); document.activeElement?.blur();
    selKey = textKey(el); sync();
    const at = theme.texts[selKey]?.[sizeClass()] || [0, 0];
    drag = { x: e.clientX, y: e.clientY, at, moved: false, id: e.pointerId };
  }, true);
  document.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 4) return;
    const fresh = !drag.moved; drag.moved = true; if (!fresh) last = Date.now();
    setText({ [sizeClass()]: [+(drag.at[0] + dx / innerWidth * 100).toFixed(2), Math.round(drag.at[1] + dy)] }, fresh);
  }, true);
  for (const n of ["pointerup", "pointercancel"]) document.addEventListener(n, () => drag = null, true);
  // Düzenlerken bağlantılar ve düğmeler çalışmasın, yalnızca seçilsin.
  document.addEventListener("click", e => { if (editing && pickable(e.target)) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  document.addEventListener("dragstart", e => { if (editing) e.preventDefault(); }, true);
  document.addEventListener("keydown", e => {
    if (box.hidden || e.target.matches?.("input,select,textarea")) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); undo(); return; }
    if (!editing) return;
    if (e.key === "Escape") { if (selKey) { selKey = null; sync(); } else setEditing(false); return; }
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!d || !selKey) return;
    e.preventDefault(); const n = e.shiftKey ? 10 : 1, at = theme.texts[selKey]?.[sizeClass()] || [0, 0];
    setText({ [sizeClass()]: [+(at[0] + d[0] * n / innerWidth * 100).toFixed(2), at[1] + d[1] * n] });
  });

  /* ---------- panel ---------- */
  function sync() {
    applyTheme(theme); applyTexts();
    box.querySelectorAll("[data-k]").forEach(i => i.type === "checkbox" ? i.checked = theme[i.dataset.k] : i.value = theme[i.dataset.k]);
    box.querySelectorAll("[data-ko]").forEach(o => o.value = theme[o.dataset.ko] + o.dataset.u);
    document.querySelectorAll("[data-picked]").forEach(x => x.removeAttribute("data-picked"));
    const el = selKey && findText(selKey), v = selKey && theme.texts[selKey] || {};
    q(".d-text").hidden = !editing; q(".d-sel").hidden = !el;
    q(".d-hint").textContent = el ? "Sürükleyerek taşı. Ok tuşlarıyla ince ayar yapabilirsin." : "Sitede bir yazıya tıkla.";
    if (el) {
      el.setAttribute("data-picked", "");
      q(".d-name").textContent = "Seçili: " + el.textContent.trim().slice(0, 44);
      const now = { color: v.color || hex(getComputedStyle(el).color), size: v.size || 100, font: v.font || "", weight: v.weight || "", align: v.align || "", italic: !!v.italic };
      box.querySelectorAll("[data-x]").forEach(i => i.type === "checkbox" ? i.checked = now[i.dataset.x] : i.value = now[i.dataset.x]);
      q("[data-xo=size]").value = now.size + "%";
    }
    q("[data-undo]").disabled = !past.length;
    const w = [];
    if (Math.min(...["s1", "s2", "c1", "c2", "c3"].map(k => contrast(theme.hero, theme[k]))) < 4.5) w.push("Giriş yazısı arka planda zor okunuyor.");
    if (contrast(theme.ink, theme.paper) < 7) w.push("Kart yazısı kart zemininde zor okunuyor.");
    q(".d-warn").textContent = w.join(" ");
  }
  const toggle = on => { box.hidden = !on; open.hidden = on; if (!on) setEditing(false); (on ? q("[data-edit]") : open).focus(); };
  open.onclick = () => toggle(true);
  box.addEventListener("input", e => {
    const i = e.target, val = i.type === "checkbox" ? i.checked : i.type === "range" ? +i.value : i.value;
    if (i.dataset.k) change({ ...theme, [i.dataset.k]: val });
    if (i.dataset.x && selKey) setText({ [i.dataset.x]: val });
  });
  box.addEventListener("click", async e => {
    const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
    if (d.preset) { const { font, radius, popup: p, dim, speed, slide, wait, texts, angle, shape, move, back, glass, portal: w, ...colors } = { ...THEME, ...(d.preset === "Uzay" ? {} : { paper: "#fffdf9", back: "harita" }), ...PRESETS[d.preset] }; change({ ...theme, ...colors, back }, true); }
    if ("edit" in d) setEditing(!editing);
    if ("undo" in d) undo();
    if ("close" in d) toggle(false);
    if ("zero" in d) change({ ...THEME }, true);
    if ("clear" in d && selKey) { const texts = { ...theme.texts }; delete texts[selKey]; change({ ...theme, texts }, true); }
    if ("try" in d) popup("Örnek pencere", "<p>Sitedeki bütün açılır pencereler böyle görünecek.</p>");
    if ("copy" in d) {
      const a = q("textarea"); a.value = JSON.stringify(theme, null, 2); a.hidden = false; a.select();
      try { await navigator.clipboard.writeText(a.value); b.textContent = "Kopyalandı"; } catch { b.textContent = "Alttaki metni kopyala"; }
      setTimeout(() => b.textContent = "Ayarları kopyala", 2000);
    }
  });
  document.addEventListener("skadi:render", () => { selKey = null; sync(); });
  sync();
})();
