// La roue et son plateau. Angles : -90 (gauche) à 90 (droite) ; positions : 0 à 100 dixièmes, un cran par dixième.
import { OBJETS, humeur } from "./objets.js";
import { S } from "./son.js";
const PAS = 1.8, RAD = Math.PI / 180, CX = 200, CY = 262, ri = 142, ro = 186;
const calme = matchMedia("(prefers-reduced-motion:reduce)").matches;
const ang = (v) => (v - 50) * PAS, pos = (a) => Math.max(0, Math.min(100, Math.round(a / PAS) + 50));
const pt = (a, r) => [Math.sin(a * RAD) * r, -Math.cos(a * RAD) * r].map((n) => n.toFixed(2)).join(" ");
const arc = (a, b, r, R) => `M${pt(a, R)}A${R} ${R} 0 0 1 ${pt(b, R)}L${pt(b, r)}A${r} ${r} 0 0 0 ${pt(a, r)}Z`;
const ZONES = [[-13.5, -8.5, 2, "#FFE08A"], [-8.5, -3.5, 3, "#FF9E3D"], [-3.5, 3.5, 4, "#FFF9EC"], [3.5, 8.5, 3, "#FF9E3D"], [8.5, 13.5, 2, "#FFE08A"]];
const PLACES = { rape: [50, 128, 0.92], tirebouchon: [350, 128, 0.92], ail: [43, 449, 0.95], oeuf: [358, 449, 0.95] };

function dessin() {
  let dents = ""; for (let i = 0; i < 40; i++) { const a = i * 9; dents += (i ? "L" : "M") + pt(a - 3.2, 112) + "L" + pt(a - 2, 127) + "L" + pt(a + 2, 127) + "L" + pt(a + 3.2, 112); }
  const oeil = (x) => `<g class="o" transform="translate(${x} -12)"><circle r="25" fill="url(#blanc)"/><path d="M-23 -4Q-17 -3 -14 -7M-22 6Q-17 5 -14 9M23 -3Q18 -3 15 -8M22 7Q17 6 15 10" fill="none" stroke="#C94A3E" stroke-width="1.1" opacity=".6"/><g class="p"><circle r="12.5" fill="url(#iris)" stroke="#20130F" stroke-width="2"/><circle r="6" fill="#0E0708"/></g><g clip-path="url(#oc)"><rect class="l" x="-29" y="-83" width="58" height="56" fill="#D9913A"/><path class="l2" d="M-30 0H30" stroke="#5A2A12" stroke-width="3"/></g><circle r="25" fill="none" stroke="#5A2A12" stroke-width="3.5"/><path d="M-21 20Q0 38 21 20" fill="none" stroke="#8A4B1C" stroke-width="2" opacity=".6"/><path d="M-26 -21Q0 -42 26 -21" fill="none" stroke="#8A4B1C" stroke-width="2" opacity=".5"/></g>`;
  const rayures = Array.from({ length: 9 }, (_, i) => `<path d="M${i * 50 - 6} 0H${i * 50 + 19}L${i * 50 + 24} 440H${i * 50 - 11}Z"/>`).join("");
  return `<defs>
    <radialGradient id="mur" cx=".5" cy=".42" r=".8"><stop offset="0" stop-color="#E8503A"/><stop offset=".5" stop-color="#B4203F"/><stop offset="1" stop-color="#4A0E3A"/></radialGradient>
    <linearGradient id="deg" gradientUnits="userSpaceOnUse" x1="-186" x2="186" y1="0" y2="0"><stop offset="0" stop-color="#6CC8F0"/><stop offset=".5" stop-color="#FFF6E4"/><stop offset="1" stop-color="#FF9CC0"/></linearGradient>
    <radialGradient id="peau" cx=".36" cy=".3" r=".82"><stop offset="0" stop-color="#FFE7AE"/><stop offset=".5" stop-color="#F6BE5A"/><stop offset="1" stop-color="#C4702A"/></radialGradient>
    <linearGradient id="laiton" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE48A"/><stop offset=".55" stop-color="#E8A92C"/><stop offset="1" stop-color="#9C5A12"/></linearGradient>
    <radialGradient id="blanc" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#FFF3E2"/><stop offset="1" stop-color="#D9B49C"/></radialGradient>
    <radialGradient id="iris"><stop offset=".3" stop-color="#D3EE5E"/><stop offset="1" stop-color="#3F8A2A"/></radialGradient>
    <linearGradient id="pif" x1="0" x2="1"><stop offset="0" stop-color="#FF8A73"/><stop offset=".45" stop-color="#F2503F"/><stop offset="1" stop-color="#A8242B"/></linearGradient>
    <clipPath id="oc"><circle r="25"/></clipPath></defs>
  <rect width="400" height="470" fill="url(#mur)"/><g fill="#3A0A30" opacity=".16">${rayures}</g>
  <path d="M0 128H400V142H0Z" fill="#E98A3A"/><path d="M0 128H400V132H0Z" fill="#FFC07A"/><path d="M0 142H400V150H0Z" fill="#3A0A30" opacity=".45"/>
  <g class="perso" data-o="rape"></g><g class="perso" data-o="tirebouchon"></g>
  <g id="afficheur" transform="translate(200 40)"><rect x="-84" y="-21" width="168" height="44" rx="9" fill="#2A0A1E" stroke="#F3D9B0" stroke-width="3"/><text id="affiche" text-anchor="middle" y="8" font-size="19"></text></g>
  <g transform="translate(${CX} ${CY})">
    <path d="${arc(-92.5, 92.5, ri - 7, ro + 6)}" fill="#2A0F1C"/><path d="${arc(-90, 90, ri, ro)}" fill="#511335"/>
    <g id="cible"></g><path id="cache" fill="url(#deg)"/><g id="traits" stroke="#2A0F1C" stroke-linecap="round"></g>
    <ellipse cx="7" cy="15" rx="130" ry="128" fill="#2A0416" opacity=".45"/>
    <g id="cliquet"><path d="M-9 0L-4 -31Q0 -37 4 -31L9 0Z" fill="#C9D6D6" stroke="#2A0F1C" stroke-width="3.5" stroke-linejoin="round"/><circle r="11" fill="#D8402F" stroke="#2A0F1C" stroke-width="3.5"/></g>
    <g id="tete"><path d="${dents}Z" fill="url(#laiton)" stroke="#2A0F1C" stroke-width="4" stroke-linejoin="round"/></g>
    <circle r="101" fill="#8E4E14"/><circle r="97" fill="url(#peau)"/><path d="M-85 -60A104 104 0 0 1 -29 -100" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".55"/>
    <g id="face">
      <g fill="#D8402F" opacity=".32"><ellipse cx="-62" cy="32" rx="18" ry="13"/><ellipse cx="62" cy="32" rx="18" ry="13"/></g>
      <g fill="none" stroke="#8A4B1C" stroke-width="2.2" stroke-linecap="round" opacity=".55"><path d="M-62 -62Q-45 -74 -27 -69M-54 -73Q-42 -81 -29 -78M62 -62Q45 -74 27 -69M54 -73Q42 -81 29 -78"/><path d="M-34 26Q-50 40 -46 60M34 26Q50 40 46 60"/><path d="M-10 86Q0 81 10 86"/></g><circle cx="52" cy="50" r="3.4" fill="#6B3412"/>
      <g id="sourc" fill="none" stroke="#5A2A12" stroke-width="7" stroke-linecap="round"><path/><path/></g>
      <path id="levre" fill="none" stroke="#B72E45" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"/><path id="bouche" fill="#2A0A10" stroke="#5E1224" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><path id="quenottes" fill="#FFF6E0"/>
      ${oeil(-44)}${oeil(44)}
    </g>
    <path id="repere" stroke="#fff" stroke-width="5" stroke-linecap="round" visibility="hidden"/>
    <g id="pique"><path id="nez" fill="url(#pif)" stroke="#5E1224" stroke-width="3.5" stroke-linejoin="round"/><path id="reflet" fill="none" stroke="#FFD0C2" stroke-width="5" stroke-linecap="round" opacity=".8"/><g fill="#5E1224"><ellipse cx="-7" cy="11" rx="4.4" ry="3.2"/><ellipse cx="7" cy="11" rx="4.4" ry="3.2"/></g></g>
  </g>
  <path d="M0 440H400V470H0Z" fill="#12909C"/><path d="M0 440H400V446H0Z" fill="#7CE0DC"/>
  <g class="perso" data-o="ail"></g><g class="perso" data-o="oeuf"></g>
  <path d="M-20 -10H150L-20 330Z" fill="#fff" opacity=".07" pointer-events="none"/>`;
}

export function creerRoue(svg, toile, { surNez = () => {} } = {}) {
  svg.setAttribute("viewBox", "0 0 400 470"); svg.innerHTML = dessin();
  const $ = (i) => svg.querySelector("#" + i), cx = toile.getContext("2d");
  const persos = [...svg.querySelectorAll(".perso")].map((g) => { const o = g.dataset.o, [x, y, s] = PLACES[o]; g.innerHTML = `<g>${OBJETS[o]()}</g>`; humeur(g, "neutre"); return { o, g, c: g.firstChild, x, y, s, iris: [...g.querySelectorAll(".iris")], yeux: [...g.querySelectorAll(".oeil")], bras: [...g.querySelectorAll(".bras")], t: 1 + Math.random() * 4, h: 0, saut: 0, b: 0, ix: 0, iy: 0 }; });
  let a = 0, v = 0, tient = false, lache = 0, cran = 0, mode = "repos", pose = null, cible = null, balaie = null, t0 = 0, sens = 1, fini = null, son = true;
  let vu = 0, bout = 0, boutV = 0, lon = 1, lonV = 0, lonC = 1, sag = 0, ech = 1, ouvre = 0, ouvreC = 0, joie = 0, vivant = false, paup = 0.2, clin = 2;
  let sorti = [], bo = { w: 26, c: 16, o: 0, y: 52 };
  const yeux = [...svg.querySelectorAll(".o")].map((e, i) => ({ x: i ? 44 : -44, p: e.querySelector(".p"), l: e.querySelector(".l"), l2: e.querySelector(".l2"), px: 0, py: 10, vx: 0, vy: 0, ax: 0, ay: 0 }));

  function dessineCible() {
    $("cible").innerHTML = cible === null ? "" : ZONES.map(([d, f, p, c]) => { d = Math.max(-90, ang(cible + d)); f = Math.min(90, ang(cible + f)); if (f <= d) return ""; const m = (d + f) / 2, [x, y] = pt(m, 164).split(" ");
      return `<path d="${arc(d, f, ri, ro)}" fill="${c}" stroke="#2A0F1C" stroke-width="2.5"/>${f - d > 6 ? `<text transform="translate(${x} ${y}) rotate(${m})" text-anchor="middle" dy=".36em" font-size="${p === 4 ? 27 : 20}" fill="${p === 4 ? "#D8263F" : "#2A0F1C"}">${p}</text>` : ""}`; }).join("");
  }
  let vuCache = "";
  function cache(d, f) {
    const k = d.toFixed(1) + f.toFixed(1); if (k === vuCache) return; vuCache = k;
    $("cache").setAttribute("d", f - d > 0.2 ? arc(d, f, ri, ro) : "");
    let s = ""; for (let i = 0; i <= 20; i++) { const x = -90 + i * 9; if (i && i < 20 && x > d && x < f) s += `<path d="M${pt(x, ro - 3)}L${pt(x, ro - (i === 10 ? 22 : i % 2 ? 8 : 15))}" stroke-width="${i % 2 ? 2.5 : 4}"/>`; }
    $("traits").innerHTML = s;
  }
  function affiche(t, allume) { const e = $("affiche"); e.textContent = t; e.setAttribute("fill", allume ? "#FFE08A" : "#A8586B"); }
  const tous = (h) => persos.forEach((p) => humeur(p.g, h));

  // --- confettis
  function confettis(k) {
    if (calme) return; const r = toile.getBoundingClientRect(), s = svg.getBoundingClientRect(), q = s.width / 400, d = Math.min(2, devicePixelRatio || 1); toile.width = r.width * d; toile.height = r.height * d; cx.setTransform(d, 0, 0, d, 0, 0);
    const X = s.left - r.left + (CX + Math.sin(a * RAD) * 160) * q, Y = s.top - r.top + (CY - Math.cos(a * RAD) * 160) * q, C = ["#FFE08A", "#FF5F8F", "#6CC8F0", "#FFF9EC", "#FFB340"];
    sorti = Array.from({ length: k }, (_, i) => { const b = (a * 0.6 + (Math.random() - 0.5) * 95) * RAD, f = (150 + Math.random() * 430) * Math.max(1, q); return { x: X, y: Y, vx: Math.sin(b) * f, vy: -Math.cos(b) * f, r: Math.random() * 6, w: (Math.random() - 0.5) * 14, t: (5 + Math.random() * 6) * Math.max(1, q * 0.8), c: C[i % 5], v: 1.5 + Math.random() }; });
  }
  function dessineConf(dt) {
    if (!sorti.length) return; cx.clearRect(0, 0, toile.width, toile.height);
    for (const p of sorti) { p.vy += 620 * dt; p.vx *= 1 - 1.3 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.w * dt; p.v -= dt; cx.save(); cx.globalAlpha = Math.max(0, Math.min(1, p.v * 2)); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c; const h = Math.abs(Math.cos(p.r * 2)); cx.fillRect(-p.t / 2, (-p.t / 3) * h, p.t, p.t * 0.7 * h + 1); cx.restore(); }
    sorti = sorti.filter((p) => p.v > 0); if (!sorti.length) cx.clearRect(0, 0, toile.width, toile.height);
  }

  // --- le doigt : on attrape la roue n'importe où et elle suit
  let av = null, tv = 0;
  const libre = () => mode === "tourne" || mode === "joue";
  const ou = (e) => { const b = svg.getBoundingClientRect(), q = 400 / b.width; return [(e.clientX - b.left) * q - CX, (e.clientY - b.top) * q - CY]; };
  svg.onpointerdown = (e) => { if (!libre()) return; svg.classList.remove("clavier"); try { svg.setPointerCapture(e.pointerId); } catch {} tient = true; v = 0; pose = null; av = ou(e); tv = e.timeStamp; };
  svg.onpointermove = (e) => {
    if (!tient || !libre()) return;
    const l = e.getCoalescedEvents?.() || []; for (const c of l.length ? l : [e]) {
      const p = ou(c), d = Math.max(av[0] ** 2 + av[1] ** 2, 4900); let da = (av[0] * (p[1] - av[1]) - av[1] * (p[0] - av[0])) / d / RAD;
      if (Math.abs(a) > 90 && da * a > 0) da *= 0.25;
      a = Math.max(-99, Math.min(99, a + da)); const dt = Math.max(1, c.timeStamp - tv) / 1000; v = v * 0.7 + (da / dt) * 0.3; tv = c.timeStamp; av = p;
    }
  };
  svg.onpointerup = svg.onpointercancel = (e) => { if (!tient) return; tient = false; lache = performance.now(); if (e.timeStamp - tv > 70) v = 0; v = Math.max(-900, Math.min(900, v)); };
  svg.onkeydown = (e) => { const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageUp: 5, PageDown: -5 }[e.key]; if (!d || !libre()) return; e.preventDefault(); svg.classList.add("clavier"); lache = performance.now(); pose = null; v = 0; a = Math.max(-90, Math.min(90, ang(pos(a) + d))); };

  // --- la mécanique, à pas fixe
  function pas(dt, T) {
    if (pose !== null && !tient) { a += (pose - a) * Math.min(1, dt * 14); v = 0; if (Math.abs(pose - a) < 0.02) { a = pose; pose = null; } }
    else if (!tient && mode !== "cherche") {
      a += v * dt; v *= Math.exp(-2.6 * dt);
      if (Math.abs(a) > 90) { const b = Math.sign(a) * 90; if (v * a > 0 && Math.abs(v) > 150) { if (son) S.butee(); v *= -0.2; } v += (b - a) * 500 * dt; v *= Math.exp(-14 * dt); if ((a + v * dt) * b < 8100) { a = b; v = 0; } }
      else if (Math.abs(v) < 34) { v += (Math.round(a / PAS) * PAS - a) * 420 * dt; v *= Math.exp(-18 * dt); }
    }
    const n = pos(a); if (n !== cran) { const gros = Math.floor(n / 5) !== Math.floor(cran / 5) || n % 5 === 0; cran = n; if (son && mode !== "repos") S.cran(gros, n); svg.setAttribute("aria-valuenow", n / 10); if (mode === "joue" && pose === null) surNez(n); }
    let c = a - ((0.72 * PAS) / (2 * Math.PI)) * Math.sin((2 * Math.PI * a) / PAS); // elle colle à chaque cran puis saute au suivant
    if (mode === "cherche" && !calme) c += Math.sin(T / 21) * 0.7;
    if (joie > 0) { joie -= dt; c += Math.sin(T / 70) * 4 * Math.min(1, joie); }
    const avant = vu; vu += (c - vu) * Math.min(1, dt * 55); const w = (vu - avant) / dt;
    boutV += ((vu + sag - bout) * (sag ? 170 : 760) - boutV * (sag ? 7 : 17) + w * (sag ? 7 : 17) * 0.55) * dt; bout += boutV * dt; // le nez est en caoutchouc
    lonV += ((lonC - lon) * 420 - lonV * 13) * dt; lon += lonV * dt;
    const co = Math.cos(vu * RAD), si = Math.sin(vu * RAD);
    for (const y of yeux) { // les pupilles roulent dans les yeux
      const X = co * y.x + si * 12, Y = si * y.x - co * 12, nx = (X - y.ax) / dt, ny = (Y - y.ay) / dt; if (y.nx !== undefined) { y.vx -= (nx - y.nx) * 0.55; y.vy -= (ny - y.ny) * 0.55; } y.nx = nx; y.ny = ny; y.ax = X; y.ay = Y;
      if (balaie !== null) { const [tx, ty] = pt(balaie, 11).split(" ").map(Number); y.vx += (tx - y.px) * 300 * dt; y.vy += (ty - y.py) * 300 * dt; y.vx *= Math.exp(-16 * dt); y.vy *= Math.exp(-16 * dt); }
      else { y.vy += 520 * dt; y.vx *= Math.exp(-2.5 * dt); y.vy *= Math.exp(-2.5 * dt); }
      y.px += y.vx * dt; y.py += y.vy * dt; const d = Math.hypot(y.px, y.py); if (d > 11) { const ux = y.px / d, uy = y.py / d, vn = y.vx * ux + y.vy * uy; y.px = ux * 11; y.py = uy * 11; if (vn > 0) { y.vx -= 1.55 * vn * ux; y.vy -= 1.55 * vn * uy; } }
    }
  }
  function dessine(T, dt) {
    const rot = `rotate(${vu.toFixed(2)}) scale(${ech.toFixed(3)})`; $("tete").setAttribute("transform", rot); $("face").setAttribute("transform", rot); $("pique").setAttribute("transform", rot);
    const b = (bout - vu) * RAD, L = 166 * Math.max(0.2, lon), tx = Math.sin(b) * L, ty = -Math.cos(b) * L, k = tx * 0.22, e = 17 + Math.max(-4, Math.min(5, (1 - lon) * 30)), m = ty * 0.53;
    $("nez").setAttribute("d", `M${-e} 3C${-e} ${m / 2} ${k - 9} ${m} ${tx - 6} ${ty}A6 6 0 0 1 ${tx + 6} ${ty}C${k + 9} ${m} ${e} ${m / 2} ${e} 3A${e} 17 0 0 1 ${-e} 3Z`);
    $("reflet").setAttribute("d", `M-8 ${-12}Q-7 ${m * 0.6} ${k * 0.75 - 3} ${m * 0.95}`);
    const dir = v < 0 || (!v && a < 0) ? -1 : 1; $("cliquet").setAttribute("transform", `translate(0 153) rotate(${(-dir * Math.abs(Math.sin((Math.PI * a) / 9)) * 16).toFixed(1)})`);
    const h = mode === "fini" && fini; clin -= dt; let lp = mode === "cherche" ? 0.45 : h && !h.pts ? 0.4 : mode === "montre" ? 0.05 : 0.2; if (clin < 0 && !tient) { lp = 1; if (clin < -0.13) clin = 2 + Math.random() * 3; } paup += (lp - paup) * Math.min(1, dt * 28);
    const co = Math.cos(vu * RAD), si = Math.sin(vu * RAD);
    for (const y of yeux) { y.p.setAttribute("transform", `translate(${(y.px * co + y.py * si).toFixed(1)} ${(-y.px * si + y.py * co).toFixed(1)})`); const q = -83 + paup * 54; y.l.setAttribute("y", q.toFixed(1)); y.l2.setAttribute("transform", `translate(0 ${(q + 56).toFixed(1)})`); }
    const vit = Math.min(1, Math.abs(v) / 320), q = mode === "cherche" ? { w: 13, c: -3, o: 0, y: 54 } : h ? (h.pts >= 4 ? { w: 34, c: 10, o: 50, y: 44 } : h.pts ? { w: 32, c: 12, o: 24, y: 47 } : { w: 22, c: -20, o: 0, y: 66 }) : tient || vit > 0.1 ? { w: 11 + vit * 6, c: -9 - vit * 11, o: 20 + vit * 27, y: 56 } : { w: 25, c: 15, o: 0, y: 51 };
    for (const i in q) bo[i] += (q[i] - bo[i]) * Math.min(1, dt * 16);
    const d = `M${-bo.w} ${bo.y}Q0 ${bo.y + bo.c} ${bo.w} ${bo.y}Q0 ${bo.y + bo.c + bo.o} ${-bo.w} ${bo.y}Z`, dent = Math.min(bo.o * 0.42, 14); $("levre").setAttribute("d", d); $("bouche").setAttribute("d", d); $("quenottes").setAttribute("d", dent > 3 ? `M${-bo.w * 0.8} ${bo.y + bo.c * 0.25 + 1}Q0 ${bo.y + bo.c * 0.9 + 2} ${bo.w * 0.8} ${bo.y + bo.c * 0.25 + 1}Q0 ${bo.y + bo.c + dent + 3} ${-bo.w * 0.8} ${bo.y + bo.c * 0.25 + 1}Z` : "");
    const s = h && !h.pts ? 6 : tient ? -5 : 0; const [g, r] = $("sourc").children; const by = -46 - vit * 5; g.setAttribute("d", `M-66 ${by + s}Q-46 ${by - 11} -24 ${by - s}`); r.setAttribute("d", `M66 ${by + s}Q46 ${by - 11} 24 ${by - s}`);
    // les spectateurs suivent le nez des yeux
    const X = CX + Math.sin(balaie === null ? vu * RAD : balaie * RAD) * 165, Y = CY - Math.cos(balaie === null ? vu * RAD : balaie * RAD) * 165;
    for (const p of persos) {
      const hx = p.x, hy = p.y - 70 * p.s, dd = Math.hypot(X - hx, Y - hy) || 1, f = Math.min(1, dt * 9); p.ix += (((X - hx) / dd) * 4.6 - p.ix) * f; p.iy += (((Y - hy) / dd) * 3 - p.iy) * f; const tr = `translate(${p.ix.toFixed(1)} ${p.iy.toFixed(1)})`; if (tr !== p.tr) { p.tr = tr; p.iris.forEach((i) => i.setAttribute("transform", tr)); }
      p.t -= dt; const ferme = p.t < 0; if (p.t < -0.14) p.t = 2 + Math.random() * 5; if (ferme !== p.f) { p.f = ferme; p.yeux.forEach((o, i) => o.setAttribute("transform", `translate(${i ? 14 : -14} -5) scale(1 ${ferme ? 0.12 : 1})`)); }
      const saute = p.saut > 0 && !calme ? Math.abs(Math.sin((p.saut -= dt) * 11)) * 13 * Math.min(1, p.saut) : 0, resp = calme ? 0 : Math.sin(T / 700 + p.x) * 1.2, tremble = mode === "cherche" && !calme ? Math.sin(T / 24 + p.x) * 1.3 : 0;
      p.c.setAttribute("transform", `translate(${(p.x + tremble).toFixed(1)} ${(p.y - saute).toFixed(1)}) rotate(${(resp + p.h).toFixed(2)}) scale(${p.s})`);
      if (p.bras.length) { p.b += ((p.saut > 0 || (h && h.pts >= 3) ? 1 : mode === "cherche" ? 0.25 : 0) - p.b) * Math.min(1, dt * 8); p.bras[0].setAttribute("transform", `rotate(${(p.b * 118).toFixed(1)} -10 -58)`); p.bras[1].setAttribute("transform", `rotate(${(-p.b * 118).toFixed(1)} 10 -58)`); }
    }
  }
  let tamb = 0;
  function cherche(T) {
    const t = (T - t0) / 1000;
    if (t < 1.15) { const s = Math.max(0, Math.sin((t * 2 * Math.PI) / 0.55)); lonC = 1 - 0.12 * s; ech = 1 + 0.035 * s; return; }
    lonC = 1; ech = 1; const p = Math.min(1, (t - 1.15) / 2.1), loin = -90 * sens, d1 = Math.abs(a - loin) - 4;
    const d = p < 0.6 ? d1 * (1 - (1 - p / 0.6) ** 2) : p < 0.76 ? d1 : d1 + (180 - d1) * (1 - (1 - (p - 0.76) / 0.24) ** 2);
    balaie = loin + sens * d; sens > 0 ? cache(balaie, 90) : cache(-90, balaie);
    if (son && T - tamb > 62 && p < 0.78) { tamb = T; S.tambour(p); }
    if (p >= 1) termine(true);
  }
  function termine(anime) {
    balaie = null; mode = "fini"; ech = 1; cache(0, 0); const p = fini.pts; affiche(`Écart ${(fini.ecart / 10).toFixed(1).replace(".", ",")}`, true);
    $("repere").setAttribute("d", `M${pt(a, ro - 5)}L${pt(a, ro + 13)}`); $("repere").setAttribute("visibility", "visible"); lonC = p ? 0.8 : 0.86; if (!p) sag = (a < 0 ? -1 : 1) * 34;
    tous(p ? "joie" : "triste");
    if (anime) { if (p >= 4) { boutV = 900; lonV = 14; joie = 1.6; if (son) S.atchoum(); confettis(130); } else if (p) { lonV = 7; joie = 0.7; if (son) S.bien(p); confettis(p > 2 ? 50 : 20); } else if (son) S.rate(); if (p) persos.forEach((o) => { o.saut = p >= 4 ? 1.7 : 0.7; }); }
    const f = fini.ok; fini.ok = null; f && f();
  }
  function remet() { cible = null; vuCache = ""; dessineCible(); cache(-90, 90); $("repere").setAttribute("visibility", "hidden"); sag = 0; lonC = 1; ech = 1; balaie = null; fini = null; ouvre = ouvreC = 0; persos.forEach((p) => { p.saut = 0; }); tous("neutre"); }

  let hier = 0, reste = 0;
  function image(T) {
    if (!vivant) return; const dt = Math.min(0.05, Math.max(0, (T - hier) / 1000)); hier = T; reste += dt;
    if (mode === "cherche") cherche(T);
    if (mode === "montre" && ouvre !== ouvreC) { ouvre += Math.sign(ouvreC - ouvre) * Math.min(Math.abs(ouvreC - ouvre), dt * 5); const w = 90 * (1 - ouvre); cache2(w); }
    while (reste >= 1 / 240) { pas(1 / 240, T); reste -= 1 / 240; }
    dessine(T, dt); dessineConf(dt); requestAnimationFrame(image);
  }
  function cache2(w) { if (w <= 0.1) return cache(0, 0); vuCache = ""; const d = arc(-90, -90 + w, ri, ro) + arc(90 - w, 90, ri, ro); $("cache").setAttribute("d", d); $("traits").innerHTML = ""; if (w > 89.9) cache(-90, 90); } // deux volets

  remet(); affiche("LE PIFOMÈTRE", false);
  return {
    get nez() { return pos(a); }, get mode() { return mode; }, get occupe() { return tient || performance.now() - lache < 500; },
    marche(on) { if (on && !vivant) { vivant = true; hier = performance.now(); requestAnimationFrame(image); } vivant = on; },
    muet(m) { son = !m; },
    repos() { mode = "tourne"; remet(); affiche("LE PIFOMÈTRE", false); },
    elan(x) { if (!calme) v = x; },
    // le médium regarde la cible : deux volets s'ouvrent tant que le doigt appuie
    montre(c) { remet(); mode = "montre"; tient = false; v = 0; cible = c; dessineCible(); cache(-90, 90); a = 0; lonC = 0.62; affiche("CHUT !", true); },
    regarde(o) { if (mode !== "montre") return; ouvreC = o ? 1 : 0; balaie = o ? ang(cible) : null; tous(o ? "suspense" : "neutre"); affiche(o ? `Cible ${(cible / 10).toFixed(1).replace(".", ",")}` : "CHUT !", true); if (calme) { ouvre = ouvreC; cache2(o ? 0 : 90); } },
    joue(n, douce) { if (mode !== "joue") { remet(); mode = "joue"; v = 0; } pose = ang(n); if (!douce) { a = vu = bout = pose; cran = n; } affiche("À VOUS !", true); },
    suis(n) { if (mode === "joue" && !tient && performance.now() - lache > 500 && n !== pos(a)) { pose = ang(n); v = 0; } },
    fixe(n) { remet(); mode = "fixe"; tient = false; v = 0; a = ang(n); cran = n; affiche("LES PARIS !", true); },
    revele(n, c, pts, ecart, vite) { return new Promise((ok) => { remet(); tient = false; v = 0; pose = null; a = ang(n); cran = n; cible = c; dessineCible(); fini = { pts, ecart, ok }; sens = a > 0 ? 1 : -1; if (vite || calme) { bout = vu = a; return termine(!vite); } mode = "cherche"; t0 = performance.now(); tous("suspense"); affiche("SUSPENSE…", true); if (son) S.renifle(); }); },
  };
}
