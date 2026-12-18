// Sitenin görünümü. Tasarım panelindeki "Ayarları kopyala" çıktısını buraya yapıştırınca kalıcı olur.
const THEME = {
  s1: "#dfe6f8", s2: "#fae5da",
  c1: "#dfe6f8", c2: "#f3e6f1", c3: "#fae5da", angle: 135, shape: "linear", move: true,
  hero: "#27324d", paper: "#ffffff", ink: "#27324d", btn: "#4b5c93", accent: "#f2b093",
  radius: 22, font: "modern", popup: "center", dim: 40, speed: 260, slide: 900, wait: 7,
  back: "kar", glass: 45, // arkadaki görüntü ve üstteki yüzeylerin saydamlığı (%)
  texts: {}, // tek tek taşınan ya da biçimlendirilen yazılar
};

const FONTS = {
  modern: '"Segoe UI Variable Display","Segoe UI",system-ui,sans-serif',
  klasik: 'Georgia,"Times New Roman",serif',
  yuvarlak: '"Trebuchet MS","Segoe UI",sans-serif',
  guclu: '"Arial Black","Segoe UI Black",sans-serif',
  elyazisi: '"Segoe Print","Bradley Hand",cursive',
};
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
const textOn = c => contrast(c, "#ffffff") >= contrast(c, "#101820") ? "#ffffff" : "#101820";

function applyTheme(t) {
  const r = document.documentElement, set = (k, v) => r.style.setProperty(k, v);
  set("--grad", t.shape === "radial" ? `radial-gradient(circle at 75% 85%, ${t.c3}, ${t.c2} 45%, ${t.c1} 90%)` : `linear-gradient(${t.angle}deg, ${t.c1}, ${t.c2} 55%, ${t.c3})`);
  for (const k of ["s1", "s2", "c1", "c2", "c3", "hero", "paper", "ink", "btn", "accent"]) set("--" + k, t[k]);
  set("--on-btn", textOn(t.btn)); set("--on-accent", textOn(t.accent));
  set("--radius", t.radius + "px"); set("--head", FONTS[t.font]); set("--dim", t.dim + "%"); set("--speed", t.speed + "ms"); set("--slide", t.slide + "ms");
  set("--solid", 100 - t.glass + "%"); r.dataset.back = t.back;
  r.dataset.popup = t.popup; r.dataset.move = t.move ? "on" : "off";
}

/* ---------- tek tek düzenlenen yazılar ---------- */
// Konum geniş ve dar ekran için ayrı saklanır; masaüstünde taşınan yazı telefonda dağılmaz.
const sizeClass = () => innerWidth < 760 ? "dar" : "genis";
const PROPS = ["color", "fontSize", "fontFamily", "fontWeight", "fontStyle", "textAlign", "translate", "display", "position", "zIndex"];
const touched = new Set();

function textKey(el) {
  if (el.dataset.t) return "t:" + el.dataset.t;
  const path = []; let n = el;
  while (n && n !== document.body) { path.unshift([...n.parentNode.children].indexOf(n)); n = n.parentNode; }
  return `${el.closest("main") ? document.body.dataset.view : "*"}:${path.join(".")}`;
}
function findText(key) {
  const i = key.indexOf(":"), scope = key.slice(0, i), rest = key.slice(i + 1);
  if (scope === "t") return document.querySelector(`[data-t="${CSS.escape(rest)}"]`);
  if (scope !== "*" && scope !== document.body.dataset.view) return null;
  return rest.split(".").reduce((n, c) => n && n.children[+c], document.body) || null;
}
function applyTexts() {
  touched.forEach(el => PROPS.forEach(p => el.style[p] = "")); touched.clear();
  for (const [key, v] of Object.entries(theme.texts)) {
    const el = findText(key); if (!el) continue;
    touched.add(el);
    if (v.size) el.style.fontSize = parseFloat(getComputedStyle(el).fontSize) * v.size / 100 + "px";
    if (v.color) el.style.color = v.color;
    if (v.font) el.style.fontFamily = FONTS[v.font];
    if (v.weight) el.style.fontWeight = v.weight;
    if (v.italic) el.style.fontStyle = "italic";
    if (v.align) el.style.textAlign = v.align;
    const at = v[sizeClass()];
    if (at) {
      if (getComputedStyle(el).display === "inline") el.style.display = "inline-block";
      el.style.translate = `${at[0]}vw ${at[1]}px`;
      if (getComputedStyle(el).position === "static") el.style.position = "relative";
      el.style.zIndex = 2;
    }
  }
}

let theme = { ...THEME };
try { theme = { ...THEME, ...JSON.parse(localStorage.getItem("skadi-tema") || "{}") }; } catch { /* bozuk kayıt */ }
applyTheme(theme);
// Arka plan katmanı: dağlar, kar ve ışıklar. Hangisinin görüneceğini theme.back belirler.
document.addEventListener("DOMContentLoaded", () => {
  const back = document.getElementById("back"); if (!back) return;
  back.innerHTML = `<div class="lights"><i></i><i></i><i></i></div>
    <svg class="peaks" viewBox="0 0 1440 600" preserveAspectRatio="xMidYMax slice">
      <path class="p1" d="M0 600V330L130 235 230 300 400 120 520 250 640 180 800 330 960 130 1090 260 1210 190 1440 340V600Z"/>
      <path class="cap" d="M400 120 338 186 372 200 398 178 430 206 456 181ZM960 130 896 206 934 212 962 188 990 214 1024 194Z"/>
      <path class="p2" d="M0 600V430L170 320 310 420 480 290 660 440 820 340 1010 450 1180 300 1330 400 1440 350V600Z"/>
      <path class="p3" d="M0 600V520L220 430 420 510 640 440 880 530 1110 450 1290 520 1440 470V600Z"/></svg>
    <div class="snow">${Array.from({ length: 36 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--s:${3 + i % 5}px;--d:${12 + (i * 7) % 14}s;--w:${-(i * 11) % 26}s;--x:${(i % 2 ? 1 : -1) * (10 + i % 30)}px"></i>`).join("")}</div>`;
});
document.addEventListener("skadi:render", applyTexts);
addEventListener("resize", applyTexts);
