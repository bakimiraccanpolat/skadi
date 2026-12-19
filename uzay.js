// Gökyüzü katmanlarını yalnız ekran boyutu değiştiğinde çiz.
(() => {
  const root = document.documentElement, back = document.querySelector("#back");
  const motion = document.querySelector(".motion");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = false;
  try { paused = localStorage.getItem("skadi-durgun") === "1"; } catch {}
  const sync = () => {
    const off = paused || reduced.matches;
    root.dataset.motion = off ? "off" : "on";
    motion.hidden = reduced.matches;
    motion.title = off ? "Hareketi başlat" : "Hareketi durdur";
    motion.setAttribute("aria-label", motion.title);
  };
  motion.addEventListener("click", () => {
    paused = !paused;
    try { localStorage.setItem("skadi-durgun", paused ? "1" : "0"); } catch {}
    sync();
  });
  reduced.addEventListener("change", sync);
  sync();

  const sky = document.createElement("div");
  sky.className = "sky";
  sky.innerHTML = '<canvas></canvas><canvas></canvas><i></i><i></i>';
  back.append(sky);
  function star(g, x, y, r, color) {
    g.save();
    g.translate(x, y);
    const halo = g.createRadialGradient(0, 0, 0, 0, 0, 9*r);
    halo.addColorStop(0, "#fff");
    halo.addColorStop(.09, color);
    halo.addColorStop(.22, color + "50");
    halo.addColorStop(1, color + "00");
    g.fillStyle = halo;
    g.fillRect(-9*r, -9*r, 18*r, 18*r);
    g.fillStyle = "#fffc";
    g.beginPath();
    for (let i=0; i<4; i++) {
      g.lineTo(0, -r*6);
      g.quadraticCurveTo(0, 0, r*5, 0);
      g.rotate(Math.PI/2);
    }
    g.fill();
    g.restore();
  }
  const points = [];
  const lines = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const path = document.createElementNS(lines.namespaceURI, "path");
  lines.append(path);
  sky.append(lines);
  function draw() {
    points.length = 0;
    path.removeAttribute("d");
    let seed = 1267;
    const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
    const w = sky.clientWidth, h = sky.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(2, devicePixelRatio, Math.sqrt(4200000/(w*h)));
    const [far, near] = [...sky.querySelectorAll("canvas")].map(cv => {
      cv.width = w * ratio; cv.height = h * ratio;
      const g = cv.getContext("2d");
      g.scale(ratio, ratio);
      return g;
    });
    const colors = ["#b5ccff","#ffe4bf","#d0bfff","#a2b9ff","#f7f6ff"];
    for (let i=0; i<w*h/535; i++) {
      const x = random()*w, y = random()*h;
      const g = random() < .26 ? near : far;
      const color = colors[Math.floor(random()*colors.length)];
      const size = random()**5;
      const quiet = Math.abs(x/w-.5) < (w < 700 ? .42 : .31) && y/h < .61;
      if (g === far && size > .21) points.push([x, y]);
      g.globalAlpha = (.32+random()*.68)*(quiet ? .5 : 1);
      if (size > .925 && !quiet) star(g, x, y, .65+random()*1.25, color);
      else {
        g.beginPath();
        g.arc(x, y, .38+size*.94, 0, Math.PI*2);
        g.fillStyle = color;
        g.fill();
      }
    }
    near.globalAlpha = 1;
    for (const [x,y,r] of [[.125,.36,2.25],[.82,.19,2.1],[.91,.54,1.9],[.23,.61,1.65]]) {
      if (w > 700) star(near, w*x, h*y, r, x>.9 ? "#ffd9b1" : "#cfc2ff");
    }
  }
  new ResizeObserver(draw).observe(sky);
  // İmlece en yakın yıldızları kısa süreliğine bir takımyıldız gibi bağla.
  let fade, frame;
  function trace(x, y) {
    frame = 0;
    const rect = sky.getBoundingClientRect();
    x -= rect.left; y -= rect.top;
    const distance = ([a,b]) => (x-a)**2 + (y-b)**2;
    const group = points.filter(p => distance(p)<155**2).sort((a,b) => distance(a)-distance(b)).slice(0,5);
    const angle = ([a,b]) => Math.atan2(b-y,a-x);
    group.sort((a,b) => angle(a)-angle(b));
    path.setAttribute("d", group.length > 1 ? "M"+group.join("L") : "");
    lines.classList.add("tracing");
    clearTimeout(fade);
    fade = setTimeout(() => lines.classList.remove("tracing"), 620);
  }
  document.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse" || root.dataset.motion === "off" || theme.back !== "uzay" || document.body.classList.contains("warp")) return;
    if (!frame && e.target.closest(".hero") && !e.target.closest("a,ul") && (e.clientX < innerWidth*.21 || e.clientX > innerWidth*.79 || e.clientY < innerHeight*.21)) {
      frame = requestAnimationFrame(() => trace(e.clientX, e.clientY));
    }
    sky.style.setProperty("--dx", (0.5-e.clientX/innerWidth)*28+"px");
    sky.style.setProperty("--dy", (0.5-e.clientY/innerHeight)*22+"px");
  }, {passive:true});
  const scroll = () => document.body.classList.toggle("scrolled", scrollY > 50);
  addEventListener("scroll", scroll, {passive:true});
  scroll();
})();
