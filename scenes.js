// Soruların çizimleri. Hepsi SVG; hareketler style.css içindeki "çizimler" bölümünde.
// Kahramanımız bereli, atkılı bir çöp adam. Başlangıç noktası (0,0) kalçasıdır, ayakları 90 aşağıdadır.
const SCENES = (() => {
  const at = (x, y, s) => `<g transform="translate(${x} ${y})">${s}</g>`;
  const mv = (c, s, delay) => `<g class="a ${c}"${delay ? ` style="animation-delay:${delay}s"` : ""}>${s}</g>`;
  const line = (d, c = "") => `<path class="ink ${c}" d="${d}"/>`;
  const word = (x, y, t, c = "") => `<text x="${x}" y="${y}" class="${c}">${t}</text>`;
  const FACES = {
    saskin: `<g class="a brow"><path class="ink thin" d="M-21-57q8-8 16-2M6-59q8-6 16 2"/></g><g class="a blink"><circle class="eye" cx="-11" cy="-41" r="8.5"/><circle class="eye" cx="13" cy="-41" r="8.5"/><circle class="dot" cx="-9" cy="-41" r="3.4"/><circle class="dot" cx="15" cy="-41" r="3.4"/></g><g transform="translate(3 -19)"><ellipse class="dot a gasp" rx="6" ry="8"/></g>`,
    dertli: `<path class="ink thin" d="M-20-50l14-6M8-56l14 6"/><g class="a blink"><circle class="dot" cx="-11" cy="-42" r="4"/><circle class="dot" cx="13" cy="-42" r="4"/></g><path class="ink thin" d="M-9-17q5-7 11-3t11-2"/>`,
    mutlu: `<path class="ink thin" d="M-19-53q7-5 13-1M8-54q7-4 13 1"/><g class="a blink"><circle class="dot" cx="-11" cy="-42" r="4"/><circle class="dot" cx="13" cy="-42" r="4"/></g><path class="ink thin" d="M-12-25q13 14 26 0"/>`,
  };
  const head = (face, c = "nod") => at(0, -78, mv(c, `<circle class="skin" cy="-36" r="34"/>${FACES[face]}<path class="hat" d="M-35-50C-34-84 34-84 35-50Z"/><rect class="cuff" x="-39" y="-57" width="78" height="13" rx="6"/><circle class="cuff" cy="-83" r="9"/>`));
  const scarf = `<path class="hat" d="M-13-80h26v11h-26z"/>${at(-7, -71, mv("flap", '<path class="hat" d="M-6 0h12l-3 30h-12z"/>'))}`;
  const arm = (d, c) => at(0, -62, mv(c, line(d)));
  const STAND = line("M0 0L-19 90h-9M0 0L19 90h9");
  const RUN = mv("legA", line("M0 0L10 46L-8 88h10")) + mv("legB", line("M0 0L10 46L-8 88h10"));
  const man = (x, y, { face = "saskin", body = "sway", legs = STAND, arms = arm("M0 0L-30 26L-34 58", "armA") + arm("M0 0L30 26L34 58", "armB"), nod } = {}) =>
    at(x, y, legs + mv(body, line("M0 0V-76") + arms + scarf + head(face, nod)));
  const floor = (y = 370) => `<path class="ink soft" d="M30 ${y}H610"/>`;
  const mark = (x, y, s, d, c = "float") => at(x, y, mv(c, word(0, 0, s, "ask"), d));
  const wrap = (label, s) => `<svg viewBox="0 0 640 420" role="img" aria-label="${label}">${s}</svg>`;

  /* ---------- robotun açtığı mavi pencereler ---------- */
  const win = (x, y, w, h, d, inner) => at(x, y, mv("pop", `<rect class="win" x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="7"/><path class="bar" d="M${-w / 2} ${-h / 2 + 14}H${w / 2}"/><circle class="lit" cx="${-w / 2 + 9}" cy="${-h / 2 + 7}" r="2.5"/><circle class="lit" cx="${-w / 2 + 17}" cy="${-h / 2 + 7}" r="2.5"/><g transform="translate(${-w / 2} ${-h / 2 + 14})">${inner}</g>`, d - 4.4));
  const code = `<path class="neon type" d="M10 13H58M18 25H74M18 37H50M10 49H66"/>`;
  const chart = `<g class="lit"><rect class="a grow" x="12" y="20" width="10" height="30"/><rect class="a grow" style="animation-delay:.2s" x="28" y="10" width="10" height="40"/><rect class="a grow" style="animation-delay:.4s" x="44" y="26" width="10" height="24"/><rect class="a grow" style="animation-delay:.6s" x="60" y="4" width="10" height="46"/></g>`;
  const wave = `<path class="neon" d="M8 34L22 18L34 38L48 12L60 30L76 20"/>`;
  const list = `<path class="neon" d="M10 14l4 4 7-9M28 14H66M10 30l4 4 7-9M28 30H58M10 46l4 4 7-9M28 46H70"/>`;
  const gear = `<g transform="translate(34 28)"><g class="a spin"><circle class="neon" r="11"/><path class="neon" d="M0-18V-11M0 11V18M-18 0H-11M11 0H18M-13-13L-8-8M8 8L13 13M13-13L8-8M-8 8L-13 13"/></g></g>`;
  const robot = at(520, 370, mv("hover", `<path class="metal" d="M-34-8h68l8 8h-84z"/><path class="ink" d="M0-8V-34"/>
    <rect class="metal" x="-48" y="-146" width="96" height="112" rx="16"/><rect class="screen" x="-26" y="-122" width="52" height="34" rx="6"/><path class="neon type" d="M-18-112H8M-18-104H16M-18-96H2"/>
    <path class="ink" d="M0-146V-158"/><g transform="translate(0 -158)">${mv("scan", `<rect class="metal" x="-42" y="-66" width="84" height="66" rx="16"/><rect class="screen" x="-32" y="-52" width="64" height="32" rx="12"/><g class="a blink"><circle class="lit" cx="-14" cy="-36" r="7"/><circle class="lit" cx="14" cy="-36" r="7"/></g><path class="ink" d="M0-66V-80"/><circle class="lit a pulse" cy="-85" r="6"/>`)}</g>
    <g transform="translate(-48 -118)">${mv("typeA", line("M0 0L-34 20L-66 2"))}</g><g transform="translate(-48 -100)">${mv("typeB", line("M0 0L-30 22L-62 -4"))}</g>`));

  const crate = (x, y, t, c = "") => `<g transform="translate(${x} ${y})"><rect class="box ${c}" x="-46" y="-52" width="92" height="52" rx="6"/>${word(0, -19, t, "tag")}</g>`;
  const small = (x, y, flip, d) => `<g transform="translate(${x} ${y}) scale(${flip ? -.5 : .5} .5)"><g class="a bounce" style="animation-delay:${d}s">${RUN}${line("M0 0V-76M0-62L26-40L44-58M0-62L-26-44L-34-18")}<circle class="skin" cy="-114" r="34"/><circle class="dot" cx="14" cy="-118" r="4"/></g></g>`;
  const step = n => `<path class="stair" d="M${130 + n * 100} ${370 - n * 52}h400v${n * 52}h-400z"/>`;

  return {
    yz: wrap("Bereli çöp adam masada şaşkınlıkla salınıyor, karşısındaki robot peş peşe mavi pencereler açıyor", floor()
      + line("M84 290H150M92 290V370M142 290V370M84 290V206")
      + man(118, 284, { body: "rock", legs: line("M0 0L58 2L60 86h12"), arms: arm("M0 0L30 34L76 18", "armB") + arm("M0 0L22 40L68 24", "armA") })
      + line("M176 246H440M196 246V370M420 246V370")
      + win(300, 66, 88, 72, 0, code) + win(396, 112, 88, 72, .9, chart) + win(264, 158, 84, 70, 1.8, wave) + win(402, 30, 70, 54, 2.7, gear) + win(352, 196, 84, 72, 3.4, list) + win(318, 22, 60, 40, 4, "")
      + robot + at(176, 120, mv("drop", '<path class="sweat" d="M0 0q8 12 0 17q-8-5 0-17"/>')) + mark(196, 60, "?", .4)),
    is: wrap("Çöp adam kapalı bir kapının önünde başını kaşıyor, yandaki kapı aralanıyor", floor()
      + `<path class="door" d="M70 370V150h110v220z"/><circle class="dot" cx="162" cy="266" r="6"/><rect class="box" x="92" y="184" width="66" height="30" rx="5"/>${word(125, 205, "DOLU", "tag")}`
      + `<path class="glow" d="M450 370V150h110v220z"/><path class="ray a pulse" d="M450 370L390 400H600L560 370Z"/><g transform="translate(450 370)"><g class="a ajar"><path class="door" d="M0 0V-220h110V0z"/><circle class="dot" cx="92" cy="-104" r="6"/></g></g>`
      + man(310, 280, { face: "saskin", nod: "look", arms: arm("M0 0L-30 26L-34 58", "armA") + arm("M0 0L44-14L34-58", "scratch") }) + mark(372, 110, "?", .3)),
    alan: wrap("Çöp adam üç yönü gösteren tabelanın önünde hangisine gideceğini bilemiyor", floor()
      + line("M430 370V70") + [["YAPAY ZEKÂ", 96, 1, 0], ["GÜVENLİK", 166, -1, .5], ["YAZILIM", 236, 1, 1]].map(([t, y, s, d]) => at(430, y, mv("wobble", `<path class="sign" d="${s > 0 ? "M-60-26H96L122 0L96 26H-60z" : "M60-26H-96L-122 0L-96 26H60z"}"/>${word(s * 24, 7, t, "tag big")}`, d))).join("")
      + man(180, 280, { nod: "look" }) + mark(98, 110, "?", 0) + mark(250, 80, "?", .8) + mark(276, 170, "?", 1.5)),
    ders: wrap("Çöp adam çantasını açıyor, içinden sandığından çok şey çıkıyor", floor()
      + man(180, 280, { face: "mutlu", arms: arm("M0 0L34 26L92 34", "armB") + arm("M0 0L-28 22L-20 54", "armA") })
      + [["{ }", 330, 0], ["SQL", 420, .8], ["∑", 480, 1.6], ["0101", 370, 2.4], ["git", 450, 3.2]].map(([t, x, d]) => at(x, 280, mv("rise2", `<rect class="box" x="-38" y="-24" width="76" height="48" rx="9"/>${word(0, 8, t, "tag big")}`, d))).join("")
      + `<path class="bag" d="M310 370V290q0-22 22-22h140q22 0 22 22v80z"/><path class="ink" d="M366 268q0-34 36-34t36 34M310 312h184M402 304v22"/>`),
    geri: wrap("Çöp adam koşuyor, çevresindeki herkes ise farklı yönlere gidiyor", floor()
      + `<path class="ink soft dash" d="M30 392H610"/>` + at(30, 0, mv("goR", small(40, 320, 0, 0))) + at(30, 0, mv("goL", small(40, 320, 1, .2), -2)) + at(30, 0, mv("goR", small(40, 320, 0, .1), -4.5)) + at(30, 0, mv("goL", small(40, 320, 1, .3), -6))
      + man(320, 276, { body: "lean", legs: `<g class="a bounce">${RUN}</g>`, arms: arm("M0 0L-26 24L-2 46", "swingA") + arm("M0 0L-26 24L-2 46", "swingB") }) + mark(392, 96, "?", .2)),
    teknoloji: wrap("Çöp adam sallanan kutu yığınının önünde, elinde tek bir kutu var", floor()
      + crate(400, 370, "Python") + crate(500, 370, "SQL") + crate(590, 370, "Git") + at(0, 0, crate(450, 318, "Java") + crate(548, 318, "React")) + at(496, 266, mv("wobble", crate(0, 0, "Docker"))) + at(502, 214, mv("wobble", crate(0, 0, "AWS"), .4))
      + man(190, 280, { arms: arm("M0 0L30 32L84 12", "armB") + arm("M0 0L24 40L80 22", "armA") }) + at(294, 246, mv("float", crate(0, 0, "1", "hot"))) + mark(110, 90, "?", .5)),
    sinif: wrap("Çöp adam dört basamaklı merdivenin ikinci basamağında, tepede bir bayrak var", floor()
      + [1, 2, 3, 4].map(n => `<path class="stair${n === 2 ? " hot" : ""}" d="M${100 + n * 100} 370V${370 - n * 46}H${n === 4 ? 620 : 200 + n * 100}V370z"/>${word(150 + n * 100, 400 - n * 46, n + ".", "tag big")}`).join("")
      + line("M590 186V70") + at(590, 72, mv("wave2", '<path class="hat" d="M0 0L-62 18L0 38z"/>'))
      + `<g transform="translate(350 188)"><g class="a hop">${man(0, 0, { face: "mutlu", nod: "look", arms: arm("M0 0L-30 26L-34 58", "armA") + arm("M0 0L46-12L68-56", "waveHi") })}</g></g>`),
    yurtdisi: wrap("Çöp adam bavuluyla duruyor, bir kâğıt uçak dünyanın çevresinde dönüyor", floor()
      + `<circle class="sea" cx="440" cy="196" r="112"/><g class="ink soft2"><ellipse cx="440" cy="196" rx="46" ry="112"/><path d="M328 196H552M342 140H538M342 252H538M440 84V308"/></g>`
      + at(440, 196, mv("orbit", '<path class="plane" d="M-8-158l62 24-62 22 12-22z"/><path class="ink thin" d="M4-134H54M-30-132q-30 6-52 22"/>'))
      + man(170, 280, { nod: "look", arms: arm("M0 0L30 26L58 74", "armB") + arm("M0 0L-30 26L-34 58", "armA") }) + `<rect class="bag" x="196" y="300" width="72" height="70" rx="9"/><path class="ink" d="M214 300v-10h36v10M196 326h72"/>` + mark(246, 110, "?", .4)),
  };
})();
