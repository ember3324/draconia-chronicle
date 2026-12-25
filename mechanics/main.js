// The drawings, the line that runs through every chapter, and what appears as you scroll. No libraries.
const still = matchMedia("(prefers-reduced-motion:reduce)").matches, TAU = Math.PI * 2;
document.documentElement.classList.add("js");
const at = (r, deg, x = 0, y = 0) => [x + r * Math.cos(deg * TAU / 360), y + r * Math.sin(deg * TAU / 360)], f = n => +n.toFixed(1), xy = p => p.map(f).join(" ");
let i = 0;      // each stroke starts a little after the one before it
const path = (d, c = "") => `<path class="d ${c}" pathLength="1" style="--i:${i++ % 24}" d="${d}"/>`;
const line = (a, b, c) => path(`M${xy(a)}L${xy(b)}`, c);
const poly = (p, c, shut) => path("M" + p.map(xy).join("L") + (shut ? "Z" : ""), c);
const circle = (r, c = "", x = 0, y = 0) => path(`M${f(x + r)} ${f(y)}A${r} ${r} 0 1 1 ${f(x - r)} ${f(y)}A${r} ${r} 0 1 1 ${f(x + r)} ${f(y)}`, c);
const arc = (r, a, b, c, x = 0, y = 0) => path(`M${xy(at(r, a, x, y))}A${r} ${r} 0 ${Math.abs(b - a) > 180 ? 1 : 0} ${b > a ? 1 : 0} ${xy(at(r, b, x, y))}`, c);
const dot = (x, y, r = 5, c = "f") => `<circle class="o ${c}" style="--i:${i++ % 24}" cx="${f(x)}" cy="${f(y)}" r="${r}"/>`;
const text = (s, x, y, a = "") => `<text class="o" x="${f(x)}" y="${f(y)}" ${a}>${s}</text>`;
const g = (inner, c, style = "") => `<g class="${c}" style="${style}">${inner}</g>`;
const run = (d, dur, r = 7, c = "f", more = "") => `<circle class="${c}" r="${r}"><animateMotion dur="${dur}s" repeatCount="indefinite" path="${d}" ${more}/></circle>`;
const range = n => [...Array(n).keys()];
const ticks = (r, n, len, c = "t") => path(range(n).map(k => `M${xy(at(r, k * 360 / n))}L${xy(at(r + (k % 5 ? len : len * 2), k * 360 / n))}`).join(""), c);

const DRAW = {
  orrery: () => circle(440) + ticks(440, 72, 12) + g(circle(330, "g") + dot(330, 0, 9) + circle(20, "g", 330), "r", "--s:70s") + g(circle(230) + dot(-230, 0, 6, "fa") + circle(14, "a", -230), "r back", "--s:44s")
    + g(circle(130, "a") + dot(0, 130, 5), "r", "--s:26s") + range(3).map(k => { const d = "M-430 0A430 130 0 1 1 430 0A430 130 0 1 1 -430 0"; return g(path(d, k ? "t" : "g") + run(d, 18 + k * 7), "", `transform:rotate(${k * 60 + 15}deg)`); }).join("") + dot(0, 0, 11, "fa") + circle(34, "a"),
  sky: () => circle(480, "t") + circle(400, "t") + g(circle(300, "t") + dot(300, 0, 5), "r", "--s:160s") + g(ticks(400, 90, 10), "r back", "--s:260s") + g(circle(190, "g t") + dot(190, 0, 4), "r", "--s:110s"),
  // who goes where in a fight
  paths: () => ["M-430 260Q-120 -260 60 20", "M-460 -80Q-200 200 60 20", "M430 330Q260 -80 60 20", "M440 -260Q160 -330 60 20"].map((d, k) => path(d, k % 2 ? "g" : "") + run(d, 5 + k, 7, k % 2 ? "f" : "fa")).join("")
    + `<g transform="translate(60 20)">${range(3).map(k => `<circle class="beat a" style="--w:${k * 1.5}s" r="150"/>`).join("")}</g>` + circle(24, "a", 60, 20),
  compass: () => circle(420) + circle(400, "t") + g(range(8).map(k => poly([at(390, k * 45), at(90, k * 45 + 22.5), at(90, k * 45 - 22.5)], k % 2 ? "t" : "g", true)).join(""), "r", "--s:120s") + g(ticks(250, 60, 10) + circle(250), "r back", "--s:90s") + circle(130, "a") + `<circle class="beat a" r="400"/>`,
  // three answers: over it, into it, back at it
  shield: () => circle(420, "t") + ["M-460 -120C-200 -120 -120 -330 60 -330S300 -120 460 -120", "M-460 0L-40 0", "M-460 120C-100 120 40 120 40 200S-100 290 -460 290"].map((d, k) => path(d, ["", "g", "a"][k]) + run(d, 4 + k * .7)).join("") + arc(150, -80, 80, "g b", -150) + arc(190, -70, 70, "", -150) + arc(230, -60, 60, "t", -150),
  heart: () => { const d = "M-480 0H-300L-260 -40L-220 0H-160L-120 -230L-60 240L-20 0H60L90 -60L120 0H200L225 -26L250 0H480"; return path(d, "a b") + run(d, 5, 9) + circle(300, "t") + circle(420, "t") + ticks(420, 60, 10); },
  links: () => range(5).map(k => { const [x, y] = [(k - 2) * 170, k % 2 ? 70 : -70]; return circle(125, k % 2 ? "g b" : "b", x, y) + arc(100, k * 60, k * 60 + 250, "a", x, y) + `<circle class="blink a b" style="--w:${k * .5}s" cx="${x}" cy="${y}" r="125"/>` + dot(x, y); }).join("") + run("M-340 -70L-170 70L0 -70L170 70L340 -70", 5, 10),
  nine: () => { const n = ["Con", "Str", "Dex", "Per", "Cha", "Agi", "Int", "Faith", "Mana"], p = n.map((_, k) => at(360, k * 40 - 90)); return circle(360) + p.map((q, k) => line(q, p[(k + 4) % 9], k % 3 ? "t" : "g") + circle(30, "a", ...q) + `<circle class="blink fa" style="--w:${k * .55}s" cx="${f(q[0])}" cy="${f(q[1])}" r="11"/>` + text(n[k], ...at(442, k * 40 - 90))).join("") + g(circle(150, "g") + ticks(150, 36, 10), "r"); },
  pulse: () => range(4).map(k => `<circle class="beat a" style="--w:${k * 1.1}s" r="360"/>`).join("") + range(9).map(k => circle(70 + k * 42, k % 3 ? "t" : "g")).join("") + dot(0, 0, 12, "fa"),
  lift: () => line([-440, 330], [440, 330]) + range(5).map(k => { const d = `M${(k - 2) * 90} 330L${(k - 2) * 150} -260`; return path(d, k == 2 ? "g b" : "a") + run(d, 2.6 + k * .4); }).join("") + poly([[-400, -260], [400, -260], [330, -390], [-330, -390]], "", true) + arc(420, 200, 340, "t"),
  aim: () => circle(400) + circle(260, "t") + circle(110, "a") + ticks(400, 72, -12) + line([-470, 0], [-70, 0]) + line([70, 0], [470, 0]) + line([0, -470], [0, -70]) + line([0, 70], [0, 470]) + g([0, 120, 240].map(a => arc(330, a, a + 70, "g b")).join(""), "r", "--s:24s") + dot(0, 0, 7, "fa") + path("M-480 340L480 -340", "g") + run("M-480 340L480 -340", 2.2, 8),
  eye: () => path("M-470 0Q0 -430 470 0Q0 430 -470 0Z") + path("M-470 0Q0 -330 470 0Q0 330 -470 0Z", "t") + g(ticks(130, 60, 22, "g"), "r", "--s:60s") + circle(200, "a") + circle(120, "g") + dot(0, 0, 46, "fa") + range(9).map(k => line(at(250, -150 + k * 15), at(440, -150 + k * 15), "t")).join(""),
  ripple: () => range(5).map(k => `<circle class="beat a" style="--w:${k * .9}s" r="400"/>`).join("") + range(24).map(k => { const p = at(420, k * 15); return path(`M${xy(p)}Q${xy(at(250, k * 15 + 14))} ${xy(at(110, k * 15 + 4))}`, k % 4 ? "t" : "g") + dot(...p, 4); }).join("") + circle(70, "a b"),
  // the same runner, a moment later, and later
  leap: () => { const d = "M-470 280Q-330 -120 -190 180Q-60 -260 90 60Q230 -380 460 -220"; return path(d, "a b") + path("M-470 300H-120V200H140V80H480", "t") + [[-335, 90], [-190, 180], [-50, -70], [90, 60], [252, -230], [460, -220]].map((p, k) => circle(24 + k * 7, k % 2 ? "t" : "g", ...p)).join("") + run(d, 3, 11) + run(d, 3, 8, "fa", 'begin="-2.85s"') + run(d, 3, 5, "fa", 'begin="-2.7s"'); },
  // twelve futures, one chosen
  futures: () => { const all = range(12).map(k => { const y = -400 + k * 73; return [`M-440 0C-240 0 -260 ${f(y * .45)} -90 ${f(y * .5)}S180 ${f(y)} 430 ${f(y)}`, y]; });
    return all.map(([d, y], k) => path(d, k == 4 ? "g b" : "t") + dot(430, y, k == 4 ? 11 : 5, k == 4 ? "f" : "fa")).join("") + [4, 1, 7, 10].map((k, n) => run(all[k][0], n ? 6 + n : 4, n ? 5 : 9, n ? "fa" : "f")).join("") + circle(34, "a", -440) + circle(300, "t") + circle(420, "t"); },
  halo: () => circle(300, "g b") + circle(270, "t") + g(range(36).map(k => line(at(320, k * 10), at(k % 3 ? 370 : 460, k * 10), k % 3 ? "t" : "g")).join(""), "r", "--s:140s") + g(circle(180, "a") + ticks(180, 24, 10), "r back"),
  // two orders, two different places
  roads: () => { const a = "M-440 300C-200 300 -120 40 0 0S220 -260 440 -300", b = "M-440 -300C-200 -300 -120 -40 0 0S220 260 440 300"; return path(a, "g b") + path(b, "b") + run(a, 5, 10) + run(b, 5, 10, "fa") + circle(80, "a") + circle(110, "t") + [[-440, 300], [-440, -300], [440, 300], [440, -300]].map(p => circle(36, "g", ...p) + dot(...p, 7)).join(""); },
  crown: () => range(3).map(k => { const h = 90 + k * 40, d = `M-420 0A420 ${h} 0 1 1 420 0A420 ${h} 0 1 1 -420 0`; return g(path(d, k == 1 ? "a b" : "a") + run(d, 7 + k * 2, 8, "fa"), "", `transform:rotate(${k * 9 - 9}deg)`); }).join("") + g(ticks(300, 9, 60, "g") + circle(300, "t"), "r", "--s:100s"),
  triangle: () => { const a = [-90, 30, 150], p = a.map(d => at(310, d)); return circle(310, "t") + p.map((q, k) => { const d = `M${xy(q)}Q${xy(at(330, a[k] + 60))} ${xy(p[(k + 1) % 3])}`; return path(d, "g b") + `<path class="flow" d="${d}"/>` + run(d, 3, 11) + circle(74, "a", ...q) + circle(64, "t", ...q); }).join("") + text("DPS", 0, -422) + text("Tanks", 290, 278) + text("Magic and tricks", -270, 278) + g(circle(90) + ticks(90, 24, 8), "r", "--s:40s"); },
  sigil: () => circle(420, "g b") + circle(385, "g") + g([0, 1].map(k => poly(range(3).map(j => at(385, j * 120 + k * 60 - 90)), "a", true)).join("") + range(6).map(k => circle(40, "g", ...at(385, k * 60 - 30))).join(""), "r", "--s:50s") + g(poly(range(8).map(j => at(210, j * 135)), "", true) + circle(210), "r back", "--s:36s") + `<circle class="beat a" r="420"/>`,
  // five tiers of a skill, and what they ask of you
  blueprint: () => range(13).map(k => line([-420 + k * 70, -420], [-420 + k * 70, 420], "t") + line([-420, -420 + k * 70], [420, -420 + k * 70], "t")).join("") + range(5).map(k => circle(70 * (k + 1), k == 4 ? "g b" : k % 2 ? "" : "a") + dot(...at(70 * (k + 1), -60 + k * 25), 8)).join("") + g(line([0, 0], [350, 0], "g") + dot(350, 0, 9), "r", "--s:18s") + line([-460, 0], [460, 0]) + line([0, -460], [0, 460]),
  d20: () => { const o = range(6).map(k => at(390, k * 60 - 90)), t = [-90, 30, 150].map(a => at(215, a)); return poly(o, "b", true) + poly(t, "g b", true) + t.map((q, k) => [0, 1, 5].map(j => line(q, o[(k * 2 + j) % 6])).join("")).join("") + text("20", 0, 12, 'style="font-size:130px"') + g(circle(450, "t") + dot(450, 0), "r", "--s:50s") + circle(480, "t"); },
  moons: () => range(7).map(k => { const [x, y] = at(400, 180 + k * 30, 0, 160), w = f(Math.cos(k * TAU / 12) * 46); return circle(46, "", x, y) + `<path class="o fa soft" style="--i:${k * 3}" d="M${f(x)} ${f(y - 46)}A46 46 0 0 1 ${f(x)} ${f(y + 46)}A${Math.abs(w)} 46 0 0 ${w > 0 ? 0 : 1} ${f(x)} ${f(y - 46)}"/>`; }).join("") + arc(400, 180, 360, "t", 0, 160)
    + range(26).map(k => `<circle class="blink fa" style="--w:${f(k * .37 % 5)}s" cx="${(k * 197) % 560 - 280}" cy="${(k * 131) % 300 - 100}" r="${2 + k % 3}"/>`).join(""),
  // the half circle a pre-brace covers
  arc: () => range(4).map(k => arc(170 + k * 60, -180, 0, k == 1 ? "g b" : "", 0, 160)).join("") + range(13).map(k => line(at(170, -180 + k * 15, 0, 160), at(350, -180 + k * 15, 0, 160), "t")).join("") + line([-400, 160], [400, 160]) + [-150, -90, -35].map((a, k) => run(`M${xy(at(560, a, 0, 160))}L${xy(at(352, a, 0, 160))}L${xy(at(520, a + 24, 0, 160))}`, 2.4 + k * .5, 8, "fa")).join("") + dot(0, 160, 10),
  // how far a dodge carries you: five squares, five landings
  dodge: () => { const x = k => -410 + k * 100; let o = range(10).map(k => line([x(k) - 50, 10], [x(k) - 50, 110], "t")).join("") + line([-460, 10], [440, 10], "t") + line([-460, 110], [440, 110], "t") + dot(x(0), 60, 16, "fa");
    ["1 to 3", "4 to 5", "6", "7", "8"].forEach((n, k) => { const e = x(k + 1), d = `M${x(0)} 60Q${(x(0) + e) / 2} ${-70 - k * 90} ${e} 60`; o += path(d, k == 4 ? "g b" : "a") + dot(e, 60, 9) + text(n, e, 148); if (k == 4) o += run(d, 2.6, 11); }); return o + text("Agility", x(6) + 30, 148, 'style="opacity:.7"'); },
  // four lanes, each faster than the one above it
  speed: () => ["Slow action", "Action", "Action plus / Reaction", "Reaction plus"].map((n, k) => { const y = -110 + k * 84, d = `M-480 ${y}H480`, c = ["#8b94ad", "#7f9cf0", "#a9c4ff", "#ff6a4d"][k], many = [3, 5, 9, 15][k];
    return `<g style="stroke:${c};--gold:${c}">${path(d)}${range(many).map(j => line([-480 + j * 960 / many, y - 9], [-480 + j * 960 / many, y + 9], "t")).join("")}${run(d, [9, 5, 2.6, 1.1][k], 11)}</g>` + text(n, -480, y - 29, 'style="text-anchor:start"'); }).join(""),
};
const VIEW = {dodge: "-480 -260 940 433", speed: "-490 -165 980 350"};

const seen = new IntersectionObserver(es => es.forEach(({target: s, isIntersecting: here}) => { s.classList.toggle("on", here); if (here) s.classList.add("in"); here && !still ? s.unpauseAnimations() : s.pauseAnimations(); }), {rootMargin: "0px 0px -8% 0px"});
for (const s of document.querySelectorAll(".dia")) { i = 0; s.setAttribute("viewBox", VIEW[s.dataset.kind] ?? "-500 -500 1000 1000"); s.innerHTML = DRAW[s.dataset.kind](); seen.observe(s); }
const come = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); come.unobserve(e.target); } }), {rootMargin: "0px 0px -10% 0px"});
for (const group of document.querySelectorAll(".steps,tbody,.gallery,.cards")) [...group.children].forEach((e, k) => { e.dataset.in = ""; e.style.setProperty("--n", Math.min(k, 8)); });
document.querySelectorAll(".body > h2, .side, .box").forEach(e => { e.dataset.in = ""; });
document.querySelectorAll("[data-in], .hero").forEach(e => come.observe(e));
// the drawings lie nearer than the paintings: they give way a little to the pointer
if (!still && matchMedia("(hover:hover)").matches) addEventListener("pointermove", e => { for (const d of document.querySelectorAll(":is(.hero,.cover)>.dia.on")) { d.style.setProperty("--mx", (e.clientX / innerWidth * 2 - 1).toFixed(2)); d.style.setProperty("--my", (e.clientY / innerHeight * 2 - 1).toFixed(2)); } }, {passive: true});

// One line runs down every chapter: along the margin, across above each heading, on along the other margin. Scrolling draws it.
const threads = [...document.querySelectorAll(".body")].map(body => { const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.setAttribute("class", "thread"); svg.setAttribute("aria-hidden", "true"); body.prepend(svg); return {body, svg}; });
// Handwritten notes and side pictures that reach past a heading are walked around: the line keeps to their left until it is clear of them.
function lay(t) {
  const w = t.body.clientWidth, h = t.body.clientHeight, end = h - 40, out = Math.min(26, (document.documentElement.clientWidth - w) / 2 - 7), L = -out, R = w + out;
  const things = []; for (const e of t.body.querySelectorAll(".note, .side")) {
    if (getComputedStyle(e).float != "right") continue;
    let y = 0; for (let p = e; p && p != t.body; p = p.offsetParent) y += p.offsetTop;
    const x = Math.max(e.offsetLeft - 22, Math.min(w, 656) + 16), last = things.at(-1), top = y - 16, bot = y + e.offsetHeight + 16;
    if (last && top - last.bot < 60) { last.bot = Math.max(bot, last.bot); last.x = Math.min(x, last.x); } else things.push({x, top, bot});
  }
  const heads = [...t.body.querySelectorAll(":scope > h2")].map(e => e.offsetTop - 26).filter(y => y >= 40), P = [[L, 0]]; let x = L, by = null; t.marks = [];
  const go = (to, y) => { P.push([x, y], [to, y]); x = to; }, clear = y => { if (by && by.bot < y - 40) { go(R, by.bot); by = null; } };
  heads.forEach((y, k) => {
    clear(y);
    const o = things.find(o => y > o.top - 40 && y < o.bot + 8);
    if (x == L) { t.marks.push([x, y]); go(o ? o.x : R, y); by = o; }
    else {
      if (!by && o && o.top < y - 8) { go(o.x, Math.max(o.top, P.at(-1)[1] + 34)); }      // down the right margin into a note: step inside above it
      t.marks.push([x, y]); go(L, y); by = null;
    }
  });
  if (x != L) clear(end);
  P.push([x, end]);
  let d = `M${P[0]}`; t.turns = [];
  for (let k = 1; k < P.length - 1; k++) {
    const [a, b, c] = [P[k - 1], P[k], P[k + 1]], ab = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]), bc = Math.abs(c[0] - b[0]) + Math.abs(c[1] - b[1]), r = Math.min(16, ab / 2, bc / 2), to = (q, n) => n ? [b[0] + (q[0] - b[0]) * r / n, b[1] + (q[1] - b[1]) * r / n] : b;
    d += `L${to(a, ab)}Q${b} ${to(c, bc)}`; if (b[1] == c[1] && b[0] != c[0]) t.turns.push([b[1], Math.abs(c[0] - b[0])]);
  }
  d += `L${P.at(-1)}`; t.svg.innerHTML = `<path class="ghost" d="${d}"/><path class="live" d="${d}"/>` + t.marks.map(([a, b]) => `<circle cx="${a}" cy="${b - 16}" r="5"/>`).join("");
  t.live = t.svg.querySelector(".live"); t.len = t.live.getTotalLength(); t.live.style.strokeDasharray = t.len; t.dots = [...t.svg.querySelectorAll("circle")];
  const wide = t.turns.reduce((s, q) => s + q[1], 0); t.turns.forEach(q => { q[1] *= (t.len - end) / wide; });
}
const where = document.querySelector(".where"), ground = document.querySelector(".ground"), far = [...document.querySelectorAll(".far")], chaps = [...document.querySelectorAll(".chap")]; let now, due;
function scroll() {
  due = 0; const eye = innerHeight * .72;
  for (const t of threads) {
    const b = t.body.getBoundingClientRect(); if (!t.live || b.top > innerHeight || b.bottom < -200) continue;
    // the drawn end stays at the reader's eye: the height walked, plus the crossings (each drawn over 120 px of scrolling)
    const y = Math.max(0, eye - b.top), over = t.turns.reduce((s, q) => s + q[1] * Math.min(1, Math.max(0, (y - q[0]) / 120)), 0);
    t.live.style.strokeDashoffset = still ? 0 : Math.max(0, t.len - y - over); t.dots.forEach((c, k) => c.classList.toggle("lit", still || t.marks[k][1] < y));
  }
  const c = chaps.filter(c => c.getBoundingClientRect().top < innerHeight * .5).pop();
  if (c != now) { now = c; where.classList.toggle("show", !!c); where.firstChild.textContent = c ? c.dataset.title : "Contents"; where.setAttribute("aria-label", "Contents" + (c ? ", now in " + c.dataset.title : "")); const art = c?.dataset.far, on = art && (far.find(e => e.dataset.k == art) ?? far.find(e => !e.classList.contains("on")));      // the chapter's own painting stays behind its words, far away
    if (on && on.dataset.k != art) { on.dataset.k = art; on.src = art; } far.forEach(e => e.classList.toggle("on", e == on)); ground.style.setProperty("--tint", c ? c.style.getPropertyValue("--a") : "#8fb0ff"); }
}
const ask = () => { due ||= requestAnimationFrame(scroll); };
const size = new ResizeObserver(es => { for (const e of es) lay(threads.find(t => t.body == e.target)); ask(); }); threads.forEach(t => size.observe(t.body));
let was = scrollY; addEventListener("scroll", () => { if (Math.abs(scrollY - was) > 12) { where.classList.toggle("down", scrollY > was); was = scrollY; } ask(); }, {passive: true}); scroll();
