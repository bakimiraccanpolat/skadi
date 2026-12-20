// Portal: bir soruya girince arka plan girdap gibi içeri çekilir, yalnızca o sorunun verileri kalır.
// Adres #v-<soru> olur; bu yüzden tarayıcının geri tuşu da portaldan çıkarır.
const portal = (() => {
  const calm = () => document.documentElement.dataset.motion === "off";
  const root = document.documentElement, body = document.body;
  const box = Object.assign(document.createElement("section"), { id: "portal", hidden: true });
  box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-labelledby", "portal-t");
  body.insertBefore(box, $("#back"));

  /* ---------- girdap (WebGL) ---------- */
  const FRAG = `precision highp float;
  uniform sampler2D tex; uniform vec2 res, c; uniform float p, go, time, vid, tasp; uniform vec3 c1, c2, glow;
  const vec3 NAVY = vec3(.028, .028, .085);
  vec2 cover(vec2 q) { float a = res.x / res.y; return (q - .5) * (a > tasp ? vec2(1., tasp / a) : vec2(a / tasp, 1.)) + .5; }
  vec3 img(vec2 q) { q = abs(mod(q + 1., 2.) - 1.); return vid > .5 ? texture2D(tex, q).rgb : mix(c1, c2, .5 + .5 * sin(q.x * 5. + q.y * 7.)); }
  void main() {
    vec2 uv = gl_FragCoord.xy / res, asp = vec2(res.x / res.y, 1.), d = (uv - c) * asp;
    float r = length(d), a = atan(d.y, d.x);
    float pull = smoothstep(0., .5, p), hole = 2.5 * pow(smoothstep(.06, .72, p), 2.4), still = smoothstep(.74, 1., p);
    // Dışarısı: görüntü merkeze doğru kıvrılır.
    float a2 = a + pull * 1.35 * exp(-r * 2.1 / (.4 + pull)), r2 = r + pull * .04 / (r + .2);
    vec3 col = img(cover(c + vec2(cos(a2), sin(a2)) * r2 / asp));
    float shade = uv.y < .36 ? mix(.78, .4, uv.y / .36) : mix(.4, .08, smoothstep(.36, .66, uv.y));
    col = mix(col, NAVY, shade * vid * (1. - pull * .5));
    // İçerisi: duvarları aynı görüntüden oluşan, üstümüze akan tünel.
    float z = -log(max(r, .002));
    vec3 w = img(vec2(a / 3.14159265 * 2. + z * .35 + time * .05, z * .55 + go));
    w = mix(w, w * glow * 1.7, .45) * mix(.04, 1.15, smoothstep(0., .95, r));
    float cell = (a / 6.2831853 + .5) * 96., h = fract(sin(floor(cell) * 127.1) * 43758.5453);
    float ray = smoothstep(.8, 1., fract(z * .5 + go * 1.4 + h * 7.)) * step(.5, h) * sin(3.14159 * fract(cell)) * smoothstep(.04, .5, r);
    w += ray * mix(glow, vec3(1.), .5) * .9;
    w = mix(w, NAVY * .8 + w * .13, still);
    float rr = r * (1. + .05 * sin(a * 5. + time * 6.) + .03 * sin(a * 9. - time * 8.));
    col = mix(col, w, (1. - smoothstep(hole - .05, hole + .01, rr)) * step(.002, hole));
    // Portalın parlayan ağzı
    float edge = abs(rr - hole);
    col += (exp(-edge * 14.) * glow * .45 + exp(-edge * 48.) * vec3(.35)) * smoothstep(.02, .2, p) * (1. - still);
    gl_FragColor = vec4(col, 1.);
  }`;
  const gfx = (() => {
    if (calm()) return null;
    const cv = Object.assign(document.createElement("canvas"), { className: "vortex" });
    const gl = cv.getContext("webgl", { alpha: false, antialias: false, preserveDrawingBuffer: true }); if (!gl) return null;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec2 v;void main(){gl_Position=vec4(v,0.,1.);}")); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "v"); gl.linkProgram(pr); gl.useProgram(pr); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    for (const [k, v] of [["WRAP_S", "CLAMP_TO_EDGE"], ["WRAP_T", "CLAMP_TO_EDGE"], ["MIN_FILTER", "LINEAR"], ["MAG_FILTER", "LINEAR"]]) gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_" + k], gl[v]);
    const U = {}; for (const k of ["res", "c", "p", "go", "time", "vid", "tasp", "c1", "c2", "glow"]) U[k] = gl.getUniformLocation(pr, k);
    const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
    let vid = 0, tasp = 1.78;
    return {
      cv,
      draw(p, at, go, time) {
        const k = Math.min(1, 1280 / innerWidth) * (matchMedia("(pointer:coarse)").matches ? .6 : 1), w = Math.round(innerWidth * k), h = Math.round(innerHeight * k);
        if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
        const src = null, sw = 0; // harita saydam bir katman; girdap tema renkleriyle çizilir
        // Sayfa dosyadan açılırsa tarayıcı videoyu okutmaz; o zaman tema renkleri kullanılır.
        if (sw) try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); vid = 1; tasp = sw / (src.videoHeight || src.height); } catch { vid = 0; } else vid = 0;
        gl.viewport(0, 0, w, h); gl.uniform2f(U.res, w, h); gl.uniform2f(U.c, at[0], at[1]);
        gl.uniform1f(U.p, p); gl.uniform1f(U.go, go); gl.uniform1f(U.time, time); gl.uniform1f(U.vid, vid); gl.uniform1f(U.tasp, tasp);
        gl.uniform3fv(U.c1, rgb(theme.c1)); gl.uniform3fv(U.c2, rgb(theme.btn)); gl.uniform3fv(U.glow, rgb(theme.accent));
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
    };
  })();

  /* ---------- zaman çizgisi: p = 0 ana sayfa, p = 1 içerisi ---------- */
  let p = 0, dir = 0, raf = 0, last = 0, start = 0, go = 0, id = null, inner = false, y0 = 0, from = [.5, .5], anims = [], want = "", jump = false, guard = 0;
  // Adres değişince tarayıcı sayfayı kaydırabilir; çıkan kişi girdiği yere döner.
  const stay = () => { if (Math.abs(scrollY - y0) > 1) scrollTo({ top: y0, behavior: "instant" }); };
  const ease = t => t * t * (3 - 2 * t);
  const seek = () => {
    anims.forEach(a => a.currentTime = p * 1000);
    if (!gfx) return;
    const k = ease(Math.min(1, p / .7)), at = [from[0] + (.5 - from[0]) * k, from[1] + (.5 - from[1]) * k];
    gfx.draw(p, at, go, (performance.now() - start) / 1000);
    gfx.cv.style.opacity = Math.min(1, p / .05);
  };
  const held = (el, frames, easing = "linear") => { const a = el.animate(frames, { duration: 1000, fill: "both", easing }); a.pause(); anims.push(a); };
  const blocks = () => [$("header"), ...document.querySelectorAll(".htext,.pick,.sec:not(.qs),.qs .sechead,.qs-top .horizon,.qs .panel,.news-band,footer,.d-open")];

  function arrange(q) {
    anims.forEach(a => a.cancel()); anims = [];
    const art = $(`#s-${q} .art`) || $(`#s-${q}`) || $("main"), r = art.getBoundingClientRect(), W = innerWidth, H = innerHeight;
    const keep = (v, m) => Math.min(m * .85, Math.max(m * .15, v));
    const x = keep(r.left + r.width / 2, W), y = keep(r.top + r.height / 2, H);
    from = [x / W, 1 - y / H];
    if (!calm()) blocks().forEach(el => { // yumuşak derinlik ve sönme geçişi (göz yoran sert dönme yok)
      const b = el.getBoundingClientRect(); if (b.bottom < 0 || b.top > H || !b.width) return;
      const mine = el.id === "s-" + q, t = mine ? .08 : 0;
      held(el, [
        { transform: "none", opacity: 1, offset: 0 },
        { transform: "none", opacity: 1, offset: t, easing: "cubic-bezier(.25,.6,.35,1)" },
        { transform: "scale(.95)", opacity: 0, offset: t + .42 },
        { transform: "scale(.95)", opacity: 0, offset: 1 }
      ]);
    });
    if (gfx) held($(".in", box), [{ opacity: 0, transform: "translateY(14px) scale(.985)", offset: 0 }, { opacity: 0, transform: "translateY(14px) scale(.985)", offset: .48, easing: "cubic-bezier(.2,.8,.25,1)" }, { opacity: 1, transform: "none", offset: 1 }]);
    else held(box, [{ opacity: 0 }, { opacity: 1 }]);
    held($(".portal-bar", box), [{ opacity: 0, offset: 0 }, { opacity: 0, offset: .65 }, { opacity: 1, offset: 1 }]);
  }
  // Seçilen bölümün başlığı üstteki çubuğun hemen altına gelir; bölüm yoksa sayfa en üstten başlar.
  const place = at => {
    const el = at && $("#d-" + at, box), bar = $(".portal-bar", box);
    box.scrollTop = el ? Math.max(0, el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - (bar ? bar.offsetHeight : 0) - 18) : 0;
  };
  function settle() {
    cancelAnimationFrame(raf); raf = 0; clearTimeout(guard); const inside = dir > 0; dir = 0; p = inside ? 1 : 0; seek();
    const film = $("#back video");
    if (inside) {
      body.classList.add("inside"); box.classList.add("here"); film?.pause();
      $("#portal-t").classList.add("reveal"); $("#portal-t").focus({ preventScroll: true }); wakeEmbeds(box);
      // Portal her zaman en üstten başlar. İstenen bölüm içindekiler listesinde vurgulanır; düğmesine basınca o bölüme inilir.
      // Yalnızca açıkça "şu bölüme git" diyen bağlantılar (ör. "Proje fikirlerine bak") doğrudan o bölüme iner.
      const at = want, to = jump ? at : ""; want = ""; jump = false;
      place(to); setTimeout(() => { if (id && box.classList.contains("here")) place(to); }, 160);
      if (at) $(`.toc [data-to="${at}"]`, box)?.classList.add("want");
    } else {
      anims.forEach(a => a.cancel()); anims = []; body.classList.remove("warp"); root.classList.remove("lock"); box.hidden = true; box.innerHTML = "";
      for (const el of [$("header"), $("main"), $("footer")]) el.inert = false;
      stay(); const back = $(`#s-${id} .enter`) || document.getElementById(`s-${id}`); id = null; document.title = "Skadi"; back?.focus({ preventScroll: true });
    }
  }
  function tick(now) {
    raf = 0; const ms = calm() || !gfx ? 260 : theme.portal * (dir < 0 ? .6 : 1), dt = Math.min(400, Math.max(0, now - last)); last = now;
    p = Math.min(1, Math.max(0, p + dir * dt / ms));
    go += dir * dt / 1000 * (.25 + 2.1 * Math.sin(Math.PI * Math.min(1, p)) ** 2);
    if (dir > 0 ? p >= 1 : p <= 0) settle(); else { seek(); raf = requestAnimationFrame(tick); }
  }
  function run(d) {
    dir = d; if (calm() || document.hidden) { p = d > 0 ? 1 : 0; settle(); return; }
    last = performance.now(); if (!raf) raf = requestAnimationFrame(tick);
    // Tarayıcı kare çizmeyi durdurursa geçiş yarıda kalmasın: süre dolunca sonuca atlanır.
    clearTimeout(guard); guard = setTimeout(() => { if (dir === d) { p = d > 0 ? 1 : 0; settle(); } }, theme.portal * 1.6 + 600);
  }
  // Sekme arkaya atılırsa tarayıcı kareleri durdurur; yarım kalmasın.
  document.addEventListener("visibilitychange", () => { if (document.hidden && dir) { p = dir > 0 ? 1 : 0; settle(); } });
  addEventListener("resize", () => { if (id && !dir) seek(); });

  function open(q, instant) {
    if (id === q && dir >= 0) return;
    if (id !== q) {
      if (id) { dir = -1; settle(); body.classList.remove("inside"); }
      id = q; const Q = portalInfo(q);
      box.innerHTML = `<div class="portal-bar"><button type="button" class="out">← Geri</button><span>${Q.tab}</span></div><div class="in"><h1 id="portal-t" tabindex="-1">${Q.q}</h1><p class="sum">${Q.punch}</p><nav class="toc" aria-label="Bu sayfada">${Q.parts.map(([at, t]) => `<button type="button" data-to="${at}">${t}</button>`).join("")}</nav>${Q.body()}</div>`;
      box.classList.remove("here"); box.classList.toggle("flat", !gfx); box.hidden = false; box.scrollTop = 0;
      if (gfx && !gfx.cv.isConnected) $("#back").append(gfx.cv);
      start = performance.now(); go = 0; y0 = scrollY; arrange(q);
      document.title = `${Q.q} | Skadi`;
      for (const el of [$("header"), $("main"), $("footer")]) el.inert = true;
      root.classList.add("lock"); body.classList.add("warp");
    }
    if (instant) { dir = 1; settle(); } else run(1);
  }
  function close(instant = false) {
    if (!id || dir < 0) return;
    body.classList.remove("inside"); box.classList.remove("here"); box.scrollTop = 0; $("#back video")?.play().catch(() => {});
    stay();
    if (instant) { dir = -1; settle(); } else run(-1);
  }
  // İçeriden gelindiyse geçmişte bir adım geri gider; doğrudan adresle gelindiyse sorunun yerine döner.
  const leave = () => { if (!id || dir < 0) return; if (inner) { inner = false; history.back(); } else location.hash = "s-" + id; };
  box.addEventListener("click", e => { if (e.target.closest(".out")) leave(); else detailClick(e); });
  document.addEventListener("keydown", e => {
    if (!id) return;
    if (e.key === "Escape") { e.preventDefault(); leave(); }
    if (e.key === "Tab") { // klavye odağı içeride döner
      const f = [...box.querySelectorAll("button,a[href]")], i = f.indexOf(document.activeElement), n = e.shiftKey ? i - 1 : i + 1;
      if (n < 0 || n >= f.length) { e.preventDefault(); f[n < 0 ? f.length - 1 : 0].focus(); }
    }
  });
  // Video portal açıkken yüklenirse arka plan onunla yeniden çizilir.
  new MutationObserver(() => { if (id && !dir) { seek(); if (p === 1) $("#back video")?.pause(); } }).observe($("#back"), { childList: true, subtree: true });
  // İlk girişte takılmasın diye girdabı sayfa boşken bir kez hazırlar.
  if (gfx) addEventListener("load", () => setTimeout(() => { if (!id) gfx.draw(.3, [.5, .5], 0, 0); }, 600));
  return { open, close, enter: (q, at, go) => { inner = true; want = at || ""; jump = !!go; location.hash = "v-" + q; }, get id() { return id; } };
})();
