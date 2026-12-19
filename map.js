// Arka plan: yavaşça kayan eş yükselti çizgileri (topoğrafik harita).
// "Haritasız başladın" cümlesinin görseli. Tamamen kodla çizilir, dışarıdan görsel yüklenmez.
function startMap(box) {
  const cv = document.createElement("canvas"), ctx = cv.getContext("2d");
  cv.setAttribute("aria-hidden", "true"); box.replaceChildren(cv);
  const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const STEP = 16, LEVELS = 14;
  let w = 0, h = 0, cols = 0, rows = 0, field, t = Math.random() * 100, last = 0, raf = 0;

  // Değer gürültüsü: birkaç katmanlı, yumuşak tepeler.
  const hash = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
  const ease = v => v * v * (3 - 2 * v);
  const noise = (x, y) => {
    const X = Math.floor(x), Y = Math.floor(y), u = ease(x - X), v = ease(y - Y);
    return (hash(X, Y) * (1 - u) + hash(X + 1, Y) * u) * (1 - v) + (hash(X, Y + 1) * (1 - u) + hash(X + 1, Y + 1) * u) * v;
  };
  const height = (x, y) => noise(x / 9 + t, y / 9) * .62 + noise(x / 4 - t * .6, y / 4 + 30) * .28 + noise(x / 2 + 50, y / 2 - t) * .1;

  function size() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    w = innerWidth; h = innerHeight;
    cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + "px"; cv.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(w / STEP) + 1; rows = Math.ceil(h / STEP) + 1; field = new Float32Array(cols * rows);
  }
  const ink = getComputedStyle(document.documentElement).getPropertyValue("--ink").trim() || "#1c2740";

  function draw() {
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) field[j * cols + i] = height(i * STEP / 22, j * STEP / 22);
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = ink; ctx.lineCap = "round";
    for (let l = 1; l < LEVELS; l++) {
      const lv = l / LEVELS, major = l % 4 === 0;
      ctx.globalAlpha = major ? .16 : .085; ctx.lineWidth = major ? 1.3 : 1;
      ctx.beginPath();
      for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
        const a = field[j * cols + i], b = field[j * cols + i + 1], c = field[(j + 1) * cols + i + 1], d = field[(j + 1) * cols + i];
        const k = (a > lv) | (b > lv) << 1 | (c > lv) << 2 | (d > lv) << 3;
        if (k === 0 || k === 15) continue;
        const x = i * STEP, y = j * STEP, f = (p, q) => (lv - p) / (q - p);
        const T = [x + STEP * f(a, b), y], R = [x + STEP, y + STEP * f(b, c)], B = [x + STEP * f(d, c), y + STEP], L = [x, y + STEP * f(a, d)];
        const seg = (p, q) => { ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); };
        switch (k) {
          case 1: case 14: seg(L, T); break;
          case 2: case 13: seg(T, R); break;
          case 3: case 12: seg(L, R); break;
          case 4: case 11: seg(R, B); break;
          case 6: case 9: seg(T, B); break;
          case 7: case 8: seg(L, B); break;
          case 5: seg(L, T); seg(R, B); break;
          case 10: seg(T, R); seg(L, B); break;
        }
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  // Saniyede birkaç kare yeterli: çizgiler çok yavaş akar, bilgisayarı yormaz.
  function loop(now) {
    raf = 0; if (!cv.isConnected) return;
    if (theme.back === "harita" && document.documentElement.dataset.motion !== "off" && !document.hidden && now - last > 90) { t += (now - last) / 1000 * .018; last = now; draw(); }
    raf = requestAnimationFrame(loop);
  }
  size(); draw();
  addEventListener("resize", () => { size(); draw(); });
  if (!still) raf = requestAnimationFrame(loop);
}
