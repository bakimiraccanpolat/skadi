// Sitenin görünümü. Tasarım panelindeki "Ayarları kopyala" çıktısını buraya yapıştırınca kalıcı olur.
const THEME = {
  s1: "#14102e", s2: "#384175",
  c1: "#050611", c2: "#09091a", c3: "#070714", angle: 160, shape: "linear", move: false,
  hero: "#faf9ff", paper: "#111224", ink: "#f6f5ff", btn: "#c5b4ff", accent: "#8ce1ff",
  radius: 18, font: "modern", popup: "center", dim: 40, speed: 240, slide: 900, wait: 7, portal: 1350,
  back: "uzay", glass: 8, // arkadaki görüntü ve üstteki yüzeylerin saydamlığı (%)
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
  r.dataset.tone = lum(t.paper) < .3 ? "dark" : "light";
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

// Tasarım panelinde kaydedilen tema yalnızca aynı tema sürümündeyse kullanılır. Eski sürümlerden kalan kayıtlar
// (açık renkli tema, video ya da harita arka planı) uzay temasını ezmesin diye silinir. Tema değişince sayıyı artırın.
const THEME_V = 2;
let theme = { ...THEME };
try {
  const saved = JSON.parse(localStorage.getItem("skadi-tema") || "null");
  if (saved && saved.v === THEME_V) theme = { ...THEME, ...saved };
  else if (saved) localStorage.removeItem("skadi-tema");
} catch { /* bozuk kayıt ya da gizli mod */ }
if (!["uzay", "harita", "isiklar", "bos"].includes(theme.back)) theme.back = "harita"; // eski kayıtlarda video ya da dağlar seçili olabilir
applyTheme(theme);
document.addEventListener("DOMContentLoaded", () => {
  const back = document.getElementById("back");
  back.insertAdjacentHTML("afterbegin", '<div class="lights"><i></i><i></i><i></i></div><div class="map"></div>');
  const map = back.querySelector(".map");
  const check = () => {
    if (theme.back === "harita" && !map.firstChild) startMap(map);
  };
  new MutationObserver(check).observe(document.documentElement, { attributes: true, attributeFilter: ["data-back"] });
  check();
});
document.addEventListener("skadi:render", applyTexts);
addEventListener("resize", applyTexts);
