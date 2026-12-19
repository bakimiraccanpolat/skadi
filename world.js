// Arka plan filmi: klasörde video.mp4 varsa onu oynatır, yoksa bloklardan oluşan karlı bir dünyada koşar.
// Dünya tamamen kodla üretilir; hiçbir oyunun görseli kullanılmaz.
const VIDEO = "video.mp4?v=4"; // videoyu değiştirince sayıyı artırın, eski kopya görünmesin

function startFilm(box) {
  const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const v = Object.assign(document.createElement("video"), { src: VIDEO, muted: true, loop: true, playsInline: true, autoplay: !still });
  v.setAttribute("aria-hidden", "true");
  v.addEventListener("loadeddata", () => box.replaceChildren(v), { once: true });
  v.addEventListener("error", () => { if (box.isConnected) runWorld(box, still); }, { once: true });
  v.load();
}

const World = (() => {
  const hash = (x, z) => { let n = Math.imul(x, 374761393) + Math.imul(z, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
  const ease = t => t * t * (3 - 2 * t), step = (a, b, x) => ease(Math.min(1, Math.max(0, (x - a) / (b - a))));
  const noise = (x, z) => {
    const X = Math.floor(x), Z = Math.floor(z), u = ease(x - X), w = ease(z - Z);
    return (hash(X, Z) * (1 - u) + hash(X + 1, Z) * u) * (1 - w) + (hash(X, Z + 1) * (1 - u) + hash(X + 1, Z + 1) * u) * w;
  };
  const path = z => Math.sin(z * .021) * 16 + Math.sin(z * .053) * 5;
  const GRASS = 0, SNOW = 1, WATER = 2, PINE = 3, SEA = 5;
  const ground = (x, z) => {
    const d = Math.abs(x - path(z));
    const low = 8 + Math.sin(z * .04) * 2, hill = 3 + noise(x / 34, z / 34) * 12 + noise(x / 11, z / 11) * 4;
    return Math.max(SEA, Math.floor(low + (hill - low) * step(3, 16, d) + step(22, 75, d) * noise(x / 26 + 9, z / 26) * 38));
  };
  const N = 256, M = N - 1, tag = new Float64Array(N * N).fill(NaN), H = new Int16Array(N * N), K = new Uint8Array(N * N);
  function cell(x, z) {
    const i = (x & M) | (z & M) << 8, t = x * 1e7 + z;
    if (tag[i] === t) return i;
    let h = ground(x, z), k = h <= SEA ? WATER : h > 14 || noise(x / 18 + 40, z / 18) > .56 ? SNOW : GRASS;
    // Her 7x7 alanda en fazla bir çam var.
    for (let gx = Math.floor((x - 2) / 7); gx <= Math.floor((x + 2) / 7); gx++) for (let gz = Math.floor((z - 2) / 7); gz <= Math.floor((z + 2) / 7); gz++) {
      if (hash(gx + 71, gz - 33) > .5) continue;
      const tx = gx * 7 + Math.floor(hash(gx, gz + 5) * 7), tz = gz * 7 + Math.floor(hash(gx + 5, gz) * 7), r = Math.max(Math.abs(x - tx), Math.abs(z - tz));
      if (r > 2 || Math.abs(tx - path(tz)) < 5) continue;
      const g = ground(tx, tz); if (g <= SEA || g > 24) continue;
      const top = g + [8, 5, 3][r]; if (top > h) { h = top; k = PINE; }
    }
    tag[i] = t; H[i] = h; K[i] = k; return i;
  }
  return { hash, noise, path, cell, ground, H, K, GRASS, SNOW, WATER, PINE };
})();

function runWorld(box, still) {
  const { hash, noise, path, cell, ground, H, K, SNOW, WATER, PINE } = World;
  const cv = document.createElement("canvas"), ctx = cv.getContext("2d"); cv.setAttribute("aria-hidden", "true");
  box.replaceChildren(cv);
  const FAR = 92, FOG = [240, 222, 220];
  let w = 0, h = 0, img, px, z0 = 40, camY = 12, last = 0, run = 0, seen = true, raf = 0;
  const size = () => { const r = box.getBoundingClientRect(); h = 156; w = Math.max(80, Math.min(340, Math.round(h * r.width / Math.max(1, r.height)))); cv.width = w; cv.height = h; img = ctx.createImageData(w, h); px = new Uint32Array(img.data.buffer); };
  const put = (i, r, g, b, light, t) => {
    const f = Math.min(1, Math.max(0, (t - 26) / (FAR - 30))) ** 1.4;
    r = r * light; g = g * light; b = b * light;
    px[i] = 255 << 24 | Math.min(255, b + (FOG[2] - b) * f) << 16 | Math.min(255, g + (FOG[1] - g) * f) << 8 | Math.min(255, r + (FOG[0] - r) * f);
  };
  const grain = (a, b, c) => .9 + hash(Math.floor(a * 4) + c * 31, Math.floor(b * 4) - c * 17) * .16;

  function draw() {
    const x0 = path(z0) + .5, ang = Math.atan2(path(z0 + 9) - path(z0), 9) * .8, sin = Math.sin(ang), cos = Math.cos(ang);
    const eye = camY + Math.abs(Math.sin(run * 5.2)) * .34, f = h * .82, hor = Math.round(h * .46 + Math.sin(run * 5.2) * .8), sway = Math.sin(run * 2.6) * .1, ox = x0 + cos * sway;
    const sunX = Math.round(w * .74 - ang * f), sunY = Math.round(h * .17);
    for (let c = 0; c < w; c++) {
      const u = (c - w / 2) / f; let dx = sin + cos * u, dz = cos - sin * u;
      if (!dx) dx = 1e-6; if (!dz) dz = 1e-6;
      let cx = Math.floor(ox), cz = Math.floor(z0); const sx = dx > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1, ix = Math.abs(1 / dx), iz = Math.abs(1 / dz);
      let mx = (dx > 0 ? cx + 1 - ox : ox - cx) * ix, mz = (dz > 0 ? cz + 1 - z0 : z0 - cz) * iz, t = 0, side = 0, buf = h;
      while (t < FAR && buf > 0) {
        const i = cell(cx, cz), hh = H[i], k = K[i], out = Math.min(mx, mz);
        if (t > .05) { // yan yüz
          const y = Math.max(0, Math.ceil(hor + (eye - hh) * f / t));
          if (y < buf) {
            const along = side ? ox + dx * t : z0 + dz * t, light = side ? .86 : .72;
            for (let q = y; q < buf; q++) {
              const wy = eye - (q - hor) * t / f, deep = hh - wy, g = light * grain(along, wy, 3);
              if (k === PINE) deep < .3 ? put(q * w + c, 246, 248, 255, light + .12, t) : put(q * w + c, 62, 112, 92, g, t);
              else if (deep < .3) k === SNOW ? put(q * w + c, 250, 251, 255, light + .12, t) : put(q * w + c, 126, 176, 106, g, t);
              else if (deep < 3) put(q * w + c, 156, 122, 98, g, t);
              else put(q * w + c, 150, 154, 168, g, t);
            }
            buf = y;
          }
        }
        if (eye > hh) { // üst yüz
          const y = Math.max(0, Math.ceil(hor + (eye - hh) * f / out));
          for (let q = y; q < buf; q++) {
            const d = (eye - hh) * f / (q - hor + .001), wx = ox + dx * d, wz = z0 + dz * d, g = grain(wx, wz, 1);
            if (k === WATER) put(q * w + c, 122, 172, 220, .94 + .1 * hash(Math.floor(wx * 2), Math.floor(wz * 2 + run * 2)), d);
            else if (k === SNOW || k === PINE) put(q * w + c, 246, 248, 255, .97 + (g - .98) * .3, d);
            else put(q * w + c, 142, 194, 116, g + .04, d);
          }
          if (y < buf) buf = y;
        }
        t = out; if (mx < mz) { mx += ix; cx += sx; side = 0; } else { mz += iz; cz += sz; side = 1; }
      }
      for (let q = 0; q < buf; q++) { // gökyüzü, güneş, bulutlar
        const a = Math.min(1, Math.max(0, q / hor)) ** 1.3; let r = 150 + (FOG[0] - 150) * a, g = 186 + (FOG[1] - 186) * a, b = 236 + (FOG[2] - 236) * a;
        if (Math.abs(c - sunX) < 9 && Math.abs(q - sunY) < 9) { r = 255; g = 244; b = 205; }
        else if (q < hor - 5) { const d = 34 * f / (hor - q); if (d < 620 && noise(Math.floor((ox + dx * d) / 9) * .42, Math.floor((z0 + dz * d + run * 3) / 9) * .42) > .62) { const m = .85 * (1 - d / 640); r += (255 - r) * m; g += (255 - g) * m; b += (255 - b) * m; } }
        px[q * w + c] = 255 << 24 | b << 16 | g << 8 | r;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function loop(now) {
    raf = 0; if (!cv.isConnected) { io.disconnect(); ro.disconnect(); return; }
    if (seen && !document.hidden && now - last > 30) {
      const dt = Math.min(.08, (now - last) / 1000); last = now; run += dt; z0 += dt * 8.5;
      let top = 0; for (let q = 0; q < 4; q++) top = Math.max(top, ground(Math.floor(path(z0 + q)), Math.floor(z0 + q)));
      camY += (top + 2.7 - camY) * Math.min(1, dt * 6); draw();
    }
    if (seen) raf = requestAnimationFrame(loop);
  }
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !still && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } });
  const ro = new ResizeObserver(() => { size(); draw(); });
  size(); draw(); ro.observe(box); io.observe(box);
}
