// La roue et son plateau. Angles : -90 (gauche) à 90 (droite) ; positions : 0 à 100 dixièmes, un cran par dixième.
// La tête est photographiée droite sous 13 éclairages : on la tourne et on mélange les deux plus proches, la lumière reste en place.
import { PLAN } from "./plan.js";
import { Poupee, Yeux, borne, calme, image, poupee } from "./persos.js";
import { folie } from "./folie.js";
import { S } from "./son.js";
const PAS = 1.8, RAD = Math.PI / 180, F = PLAN.cadre, M = F / 2, ri = 285, ro = 404;
const ang = (v) => (v - 50) * PAS, pos = (a) => borne(Math.round(a / PAS) + 50, 0, 100), dixieme = (n) => (n / 10).toFixed(1).replace(".", ",");
const ZONES = [[-13.5, -8.5, 2, "#F2CB62"], [-8.5, -3.5, 3, "#E58A3C"], [-3.5, 3.5, 4, "#C9382A"], [3.5, 8.5, 3, "#E58A3C"], [8.5, 13.5, 2, "#F2CB62"]];
const BLA = ["Bonsoir.", "Rien de particulier à signaler.", "L'engrenage respire. C'est normal.", "Nous restons en direct.", "Quelqu'un a cligné. Ce n'est rien.", "Merci de ne pas nourrir la roue."];

export function creerRoue(racine, { surNez = () => {} } = {}) {
  racine.innerHTML = `<div id="plateau"><div class="sol"></div><i class="ombre o0"></i><i class="ombre o1"></i><i class="ombre o2"></i>
    <div id="roue" tabindex="0" role="slider" aria-label="Le nez" aria-valuemin="0" aria-valuemax="10" aria-valuenow="5"><img src="img/socle.webp" alt="" draggable="false"><canvas id="cible"></canvas><canvas id="toile"></canvas></div>
    <div class="garde" id="gG"></div><div class="garde" id="gD"></div><p id="dit" class="tl"></p></div><div class="tl v" id="kanji" aria-hidden="true"></div><div class="tl ch" aria-hidden="true">ちょっとTV</div>
    <div id="attente"><b aria-hidden="true">しばらくお待ちください</b><span>Les participants s'installent.</span></div>`;
  const $ = (i) => racine.querySelector("#" + i), rond = $("roue"), toile = $("toile"), cx = toile.getContext("2d"), dc = $("cible"), cc = dc.getContext("2d");
  let a = 0, v = 0, tient = false, lache = 0, cran = 50, mode = "repos", pose = null, cible = null, balaie = null, t0 = 0, sens = 1, fini = null;
  let vu = 0, bout = 0, boutV = 0, lon = 1, lonV = 0, lonC = 1, ouvre = 0, ouvreC = 0, vivant = false, choc = 0, fete = false, moue = 0, bou = [1, 0, 0, 0];
  let touche = performance.now(), gestes = 0, silence = 0, ditFin = 0, ditMot = "", duo = "", P = [];
  const T0 = new Yeux(2.5), kanji = (t) => ($("kanji").textContent = t);

  // --- les images
  const img = {}; let pret = false, recu = 0; const noms = ["socle", "eventail", "cliquet", ...PLAN.lum.flatMap((_, i) => [`tete${i}`, `yeux${i}`, `bouche${i}`])];
  function charge() {
    recu = 0; Promise.all(noms.map((n) => image(n).then(async (i) => { try { await i.decode?.(); } catch {} img[n] = i; $("attente").lastElementChild.textContent = `Les participants s'installent. ${Math.round((++recu / noms.length) * 100)} %`; })))
      .then(() => { fabriqueOmbre(); teint(); pret = true; taille(); peinsCible(); $("attente").classList.add("fini"); setTimeout(() => $("attente").hidden = true, 800); })
      .catch(() => { $("attente").lastElementChild.innerHTML = `Un participant manque à l'appel. <button class="lien" type="button">Le rappeler</button>`; $("attente").querySelector("button").onclick = charge; });
  }

  // --- la cible : peinte au dos de l'éventail, que l'on retourne peu à peu. Entre d et f, l'éventail montre encore sa face.
  let vuCache = "", D0 = -90, D1 = 90, D2 = null;
  function cache(d, f, w = null) { // w : deux volets de largeur w, ouverts par le milieu
    const k = `${d.toFixed(1)}|${f.toFixed(1)}|${w === null ? "" : w.toFixed(1)}|${cible}|${fini ? a.toFixed(1) : ""}`; D0 = d; D1 = f; D2 = w; if (k === vuCache || !pret) return; vuCache = k; peinsCible();
  }
  // Les éventails de couleur sont teints une fois, point par point. Le mélange « multiply » en direct perdait le rouge sur certains téléphones.
  const teints = {};
  function teint() {
    const c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true }), H = F / 2 + 20; c.width = F; c.height = H; x.drawImage(img.eventail, 0, 0, F, F);
    for (const [, , , coul] of ZONES) { if (teints[coul]) continue; const p = x.getImageData(0, 0, F, H), d = p.data, m = [1, 3, 5].map((i) => parseInt(coul.slice(i, i + 2), 16) / 255); for (let i = 0; i < d.length; i += 4) { d[i] *= m[0]; d[i + 1] *= m[1]; d[i + 2] *= m[2]; } const t = document.createElement("canvas"); t.width = F; t.height = H; t.getContext("2d").putImageData(p, 0, 0); teints[coul] = t; }
  }
  const secteur = (d, f, r = ri, R = ro) => { cc.beginPath(); cc.arc(0, 0, R, (d - 90) * RAD, (f - 90) * RAD); cc.arc(0, 0, r, (f - 90) * RAD, (d - 90) * RAD, true); cc.closePath(); };
  function peinsCible() {
    const q = dc.width / F; cc.setTransform(1, 0, 0, 1, 0, 0); cc.clearRect(0, 0, dc.width, dc.height); if (cible === null) return;
    const vus = D2 !== null ? [[-90 + D2, 90 - D2]] : D0 === D1 ? [[-90, 90]] : [[-90, D0], [D1, 90]];
    for (let [d, f] of vus) {
      if (f - d < 0.2) continue; cc.save(); cc.setTransform(q, 0, 0, q, M * q, M * q); secteur(d <= -90 ? -91 : d, f >= 90 ? 91 : f, ri - 12, ro + 8); cc.clip();
      cc.drawImage(img.eventail, -M, -M, F, F);
      for (const [x, y, , c] of ZONES) { const g = Math.max(-90, ang(cible + x)), h = Math.min(90, ang(cible + y)); if (h > g) { cc.save(); secteur(g, h); cc.clip(); cc.drawImage(teints[c], -M, -M); cc.restore(); } }
      cc.lineWidth = 3; cc.strokeStyle = "#1D1712"; cc.lineJoin = "round";
      for (const [x, y, n] of ZONES) { const g = Math.max(-90, ang(cible + x)), h = Math.min(90, ang(cible + y)); if (h <= g) continue; secteur(g, h, ri + 3, ro - 5); cc.stroke(); if (h - g < 5) continue; const m = ((g + h) / 2) * RAD; cc.save(); cc.translate(Math.sin(m) * 344, -Math.cos(m) * 344); cc.rotate(m); cc.fillStyle = n === 4 ? "#FFF6E2" : "#1D1712"; cc.font = `800 ${n === 4 ? 62 : 46}px "Shippori Mincho B1",Georgia,serif`; cc.textAlign = "center"; cc.textBaseline = "middle"; if (n === 4) { cc.lineWidth = 9; cc.strokeStyle = "#4A0F0A"; cc.strokeText(n, 0, 2); cc.lineWidth = 3; cc.strokeStyle = "#1D1712"; } cc.fillText(n, 0, 2); cc.restore(); }
      cc.restore();
    }
    cc.setTransform(q, 0, 0, q, M * q, M * q); cc.strokeStyle = "#3A2012"; cc.lineWidth = 7; cc.lineCap = "round";
    for (const b of D2 !== null ? [-90 + D2, 90 - D2] : D0 === D1 ? [] : [D0, D1]) if (Math.abs(b) < 89.5) { cc.beginPath(); cc.moveTo(Math.sin(b * RAD) * (ri - 14), -Math.cos(b * RAD) * (ri - 14)); cc.lineTo(Math.sin(b * RAD) * (ro + 8), -Math.cos(b * RAD) * (ro + 8)); cc.stroke(); }
    if (fini) { cc.save(); cc.rotate(a * RAD); cc.beginPath(); cc.moveTo(0, -ro - 4); cc.lineTo(-15, -ro - 32); cc.lineTo(15, -ro - 32); cc.closePath(); cc.fillStyle = "#fff"; cc.strokeStyle = "#1D1712"; cc.lineWidth = 6; cc.lineJoin = "round"; cc.stroke(); cc.fill(); cc.restore(); }
  }

  // --- ce que dit la télé. Pendant que l'équipe cherche, jamais rien qui ressemble à un indice.
  function dit(t, dur = 0) { const T = performance.now(); if (dur) ditFin = T + dur; else if (T < ditFin) return; if (t === ditMot) return; ditMot = t; $("dit").textContent = t.replace(/ ([?!»:])/g, "\u00a0$1"); }
  const vie = () => { touche = performance.now(); silence = 0; };
  function commente(T) {
    const s = (T - touche) / 1000, bouge = tient || Math.abs(v) > 6;
    if (mode === "tourne") return dit(bouge ? "Cela tourne." : BLA[Math.floor(Math.max(0, T - t0) / 6500) % BLA.length]);
    if (mode !== "joue") return; if (bouge) return dit("Cela tourne."); if (!gestes) return dit("Posez un doigt sur l'engrenage.");
    dit(s < 0.7 ? "Cela tourne." : s < 7 ? "Le silence est total." : s < 14 ? "C'est long." : s < 24 ? "Personne n'ose parler." : "Quelqu'un devrait dire quelque chose.");
    const k = s > 10 ? 1 + Math.floor((s - 10) / 13) : 0; if (k > silence) { silence = k; S.jardin(); }
  }

  // --- le doigt : on attrape la roue n'importe où et elle suit
  let av = null, tv = 0; const libre = () => mode === "tourne" || mode === "joue";
  const ou = (e) => { const b = rond.getBoundingClientRect(), q = 412 / b.width; return [(e.clientX - b.left) * q - 206, (e.clientY - b.top) * q - 206]; };
  const insiste = (f) => { S.butee(f); if (moue <= 0) { dit("Ce n'est pas la peine d'insister.", 2200); moue = 1.6; } };
  rond.onpointerdown = (e) => { if (!libre()) return; try { rond.setPointerCapture(e.pointerId); } catch {} rond.classList.add("tient"); tient = true; gestes++; v = 0; pose = null; av = ou(e); tv = e.timeStamp; vie(); };
  rond.onpointermove = (e) => {
    if (!tient || !libre()) return; vie();
    const l = e.getCoalescedEvents?.() || []; for (const c of l.length ? l : [e]) {
      const p = ou(c), d = Math.max(av[0] ** 2 + av[1] ** 2, 4900); let da = (av[0] * (p[1] - av[1]) - av[1] * (p[0] - av[0])) / d / RAD;
      if (Math.abs(a) > 90 && da * a > 0) { da *= 0.25; if (Math.abs(a) > 93 && moue <= 0) insiste(0.6); }
      a = borne(a + da, -99, 99); const dt = Math.max(1, c.timeStamp - tv) / 1000; v = v * 0.7 + (da / dt) * 0.3; tv = c.timeStamp; av = p;
    }
  };
  rond.onpointerup = rond.onpointercancel = (e) => { if (!tient) return; tient = false; rond.classList.remove("tient"); lache = performance.now(); if (e.timeStamp - tv > 70) v = 0; v = borne(v, -900, 900); if (Math.abs(v) > 520) dit("Un peu de tenue.", 2200); vie(); };
  rond.onkeydown = (e) => { const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageUp: 5, PageDown: -5 }[e.key]; if (!d || !libre()) return; e.preventDefault(); lache = performance.now(); gestes++; pose = null; v = 0; a = borne(ang(pos(a) + d), -90, 90); vie(); };

  // --- la mécanique, à pas fixe
  function pas(dt) {
    if (pose !== null && !tient) { a += (pose - a) * Math.min(1, dt * 14); v = 0; if (Math.abs(pose - a) < 0.02) { a = pose; pose = null; } }
    else if (!tient && mode !== "cherche") {
      a += v * dt; v *= Math.exp(-2.6 * dt);
      if (Math.abs(a) > 90) { const b = Math.sign(a) * 90; if (v * a > 0 && Math.abs(v) > 150) { insiste(Math.min(1, Math.abs(v) / 500)); v *= -0.2; } v += (b - a) * 500 * dt; v *= Math.exp(-14 * dt); if ((a + v * dt) * b < 8100) { a = b; v = 0; } }
      else if (Math.abs(v) < 34) { v += (Math.round(a / PAS) * PAS - a) * 420 * dt; v *= Math.exp(-18 * dt); }
    }
    const n = pos(a); if (n !== cran) { cran = n; if (mode === "joue" || (mode === "tourne" && gestes)) S.cran(n); rond.setAttribute("aria-valuenow", n / 10); if (mode === "joue" && pose === null) surNez(n); }
    const c = a - ((0.72 * PAS) / (2 * Math.PI)) * Math.sin((2 * Math.PI * a) / PAS); // elle colle à chaque cran puis saute au suivant
    const avant = vu; vu += (c - vu) * Math.min(1, dt * 55); const w = (vu - avant) / dt;
    boutV += ((vu - bout) * 760 - boutV * 17 + w * 9.35) * dt; bout += boutV * dt; // le bout du nez est en caoutchouc
    lonV += ((lonC - lon) * 420 - lonV * 26) * dt; lon += lonV * dt;
  }

  // --- le dessin
  let ombre = null;
  function fabriqueOmbre() { // silhouette floue, faite une fois
    const [, , l, h] = PLAN.tete, m = 40, s = document.createElement("canvas"), q = s.getContext("2d"); ombre = document.createElement("canvas"); ombre.width = l / 2 + m; ombre.height = h / 2 + m; s.width = l / 2; s.height = h / 2;
    q.drawImage(img.tete6, 0, 0, l / 2, h / 2); q.globalCompositeOperation = "source-in"; q.fillStyle = "#0a100d"; q.fillRect(0, 0, l, h); const c = ombre.getContext("2d"); c.globalAlpha = 0.045; for (let i = 0; i < 28; i++) { const r = 9 * Math.sqrt(i / 28), t = i * 2.4; c.drawImage(s, m / 2 + r * Math.cos(t), m / 2 + r * Math.sin(t)); }
  }
  const mets = (im, sx, l, h, x, y, al) => { if (al <= 0.004) return; cx.globalAlpha = Math.min(1, al); cx.drawImage(im, sx + 3, 3, l - 6, h - 6, x + 3, y + 3, l - 6, h - 6); }; // sans le bord, qui se verrait
  function peins() {
    const [tx, ty, l, h] = PLAN.tete, x0 = tx - M, y0 = ty - M, q = toile.width / F, coupe = 118, L = borne(lon, 0.08, 1.15);
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1; cx.clearRect(0, 0, toile.width, toile.height); cx.imageSmoothingQuality = "medium";
    const place = (dx = 0, dy = 0) => { cx.setTransform(q, 0, 0, q, (M + dx) * q, (M + dy) * q); cx.rotate(vu * RAD); };
    place(13, 20); cx.globalAlpha = 0.62; if (L > 0.6) cx.drawImage(ombre, x0 - 40, y0 - 40, l + 80, h + 80); else cx.drawImage(ombre, 0, 78, ombre.width, ombre.height - 78, x0 - 40, y0 + 116, l + 80, h - 76);
    const f = borne((vu + 90) / 15, 0, 12), i = Math.min(11, Math.floor(f)), m = f - i, deux = [[i, 1], [i + 1, m]];
    place();
    for (const [k, al] of deux) {
      if (al <= 0.004) continue; const t = img[`tete${k}`]; cx.globalAlpha = al; cx.drawImage(t, 0, coupe, l, h - coupe, x0, y0 + coupe, l, h - coupe);
      const pli = borne(bout - vu, -22, 22) * 4.6 * RAD, B = Math.max(1, Math.ceil(Math.abs(pli) / RAD / 2)), e = coupe / B, E = e * L, H = coupe * L; // le nez plie en arc de cercle, et rentre : de fines tranches, chacune un peu plus tournée
      for (let b = 0; b < B; b++) { // de la base vers le bout
        const s = b / B, p = pli * (s + 0.5 / B), j = b ? 1.5 : 0; cx.save(); cx.translate(x0 + 270 + (pli ? ((1 - Math.cos(pli * s)) / pli) * H : 0), y0 + coupe - (pli ? (Math.sin(pli * s) / pli) * H : 0)); cx.rotate(p);
        cx.drawImage(t, 200, coupe - (b + 1) * e, 140, e + j, -70, -E, 140, E + j * L); cx.restore();
      }
    }
    const [yx, yy, yl, yh] = PLAN.yeux, [bx, by, bl, bh] = PLAN.bouche, suite = T0.toi ? [4, 3, 1, 2] : [-1, 0, 1, 2], n = Math.min(2, Math.floor(T0.p)), r = T0.p - n; // -1 : déjà sur l'image
    for (const [k, al] of deux) { if (al <= 0.004) continue; const y = img[`yeux${k}`]; if (suite[n] >= 0) mets(y, suite[n] * yl, yl, yh, x0 + yx, y0 + yy, al); if (r > 0.01) mets(y, suite[n + 1] * yl, yl, yh, x0 + yx, y0 + yy, r * al); }
    for (let j = 1; j < 4; j++) if (bou[j] > 0.01) for (const [k, al] of deux) mets(img[`bouche${k}`], (j - 1) * bl, bl, bh, x0 + bx, y0 + by, bou[j] * al);
    const [kx, ky, kl, kh] = PLAN.cliquet, dir = bout < vu ? 1 : -1; cx.setTransform(q, 0, 0, q, M * q, (ky + 98) * q); cx.rotate(-dir * Math.abs(Math.sin((Math.PI * a) / 9)) * 13 * RAD); cx.globalAlpha = 1; cx.drawImage(img.cliquet, kx - M, -98); // il bute sur chaque dent
  }

  // --- la découverte : les yeux se ferment, l'éventail se retourne lentement
  let clac = 0;
  function cherche(T) {
    const t = (T - t0) / 1000; if (t < 1.5) { if (t > 0.9) dit("N'ouvrez pas encore."); return; }
    const p = Math.min(1, (t - 1.5) / 2.5), loin = -90 * sens, d1 = Math.abs(a - loin) - 4, d = p < 0.6 ? d1 * (1 - (1 - p / 0.6) ** 2) : p < 0.78 ? d1 : d1 + (180 - d1) * (1 - (1 - (p - 0.78) / 0.22) ** 2); // il s'arrête juste avant le nez
    const b = loin + sens * d; balaie = b; sens > 0 ? cache(b, 90) : cache(-90, b);
    if (T - clac > 210 - 150 * Math.min(1, p / 0.6) && p < 0.6) { clac = T; S.claquoir(p); }
    if (p >= 1) termine(true);
  }
  async function termine(anime) {
    const f = fini, p = f.pts; balaie = null; mode = "fini"; cache(0, 0); vie(); const e = `Écart de ${dixieme(f.ecart)}.`; ditFin = 0; dit(e, 1e7);
    if (!p) lonC = 0.8; // raté : le nez rentre un peu, de honte, mais il reste exactement où l'équipe l'a posé
    if (anime) { choc = 1.1; if (p >= 4 && !calme) { S.bien(p); await new Promise((r) => setTimeout(r, 380)); fete = true; await folie(duo.split("|"), f.ecart <= 1 ? "Au poil de nez !" : "En plein dans le pif !"); fete = false; choc = 0; dit("Reprenons.", 1700); setTimeout(() => mode === "fini" && fini === f && dit(e, 1e7), 1900); } else if (p) S.bien(p); else S.rate(); }
    f.ok?.();
  }
  function remet() { cible = null; vuCache = ""; fini = null; cache(-90, 90); if (pret) peinsCible(); lonC = 1; balaie = null; ouvre = ouvreC = 0; choc = 0; ditFin = 0; tient = false; rond.classList.remove("tient"); vie(); }

  // --- en route
  function taille() { const r = rond.getBoundingClientRect(), t = Math.min(F, Math.round(r.width * Math.min(devicePixelRatio || 1, 2.4))); if (t > toile.width || !taille.faite) { taille.faite = t > 0; toile.width = toile.height = dc.width = dc.height = t; vuCache = ""; if (pret) { peinsCible(); peins(); } } } // elle ne fait que grandir : la rétrécir effaçait tout, au moment même du résultat
  let hier = 0, reste = 0;
  function boucle(T) {
    if (!vivant) return; const dt = Math.min(0.05, Math.max(0, (T - hier) / 1000)); hier = T; reste += dt; requestAnimationFrame(boucle); if (fete) { reste = 0; return; }
    if (mode === "cherche") cherche(T);
    if (mode === "montre" && ouvre !== ouvreC) { ouvre = calme ? ouvreC : ouvre + Math.sign(ouvreC - ouvre) * Math.min(Math.abs(ouvreC - ouvre), dt * 5); const w = 90 * (1 - ouvre); w > 89.9 ? cache(-90, 90) : cache(0, 0, w); }
    while (reste >= 1 / 240) { pas(1 / 240); reste -= 1 / 240; }
    const seul = (T - touche) / 1000, vit = Math.min(1, Math.abs(v) / 320), bouge = tient || vit > 0.1; if (Math.abs(v) > 6 && !tient) vie();
    const fixe = !bouge && seul > 5 && !calme && ["joue", "tourne", "fini", "fixe"].includes(mode) && (gestes > 0 || mode !== "joue"), ferme = mode === "cherche"; choc -= dt;
    T0.veut = fixe; P.forEach((p, i) => { p.y.veut = fixe && seul > 11 + 2.5 * i; }); if (bouge) for (const o of [T0, ...P.map((p) => p.y)]) if (o.toi) o.t = 0;
    T0.avance(dt, bouge ? 16 : 7, ferme); moue -= dt; const k = moue > 0 || (mode === "fini" && fini && !fini.pts) ? 3 : vit > 0.55 || choc > 0 ? 2 : bouge ? 1 : 0; for (let j = 0; j < 4; j++) bou[j] += ((j === k ? 1 : 0) - bou[j]) * Math.min(1, dt * 11);
    if (pret) peins(); P.forEach((p, i) => p.dessine(dt, T, { angle: balaie ?? vu, ferme: ferme || (mode === "montre" && ouvreC > 0), choc: choc > 0, vite: 6 + i * 3 })); commente(T);
  }
  new ResizeObserver(taille).observe(rond); charge(); remet(); mode = "repos";
  return {
    get nez() { return pos(a); }, get mode() { return mode; }, get cible() { return cible; }, get dit() { return ditMot; }, get pret() { return pret; }, get occupe() { return tient || performance.now() - lache < 500; },
    marche(on) { if (on && !vivant) { vivant = true; hier = performance.now(); requestAnimationFrame(boucle); } vivant = on; },
    equipes(g, d) { if (duo === `${g}|${d}`) return; duo = `${g}|${d}`; $("gG").innerHTML = poupee(g, 0); $("gD").innerHTML = poupee(d, 1); P = [$("gG"), $("gD")].map((e) => new Poupee(e.firstElementChild)); },
    repos(k = "本日放送") { mode = "tourne"; gestes = 0; t0 = performance.now(); remet(); kanji(k); },
    elan(x) { if (!calme) v = x; },
    // le médium regarde la cible : le nez rentre, les équipes ferment les yeux, l'éventail s'ouvre tant que le doigt appuie
    montre(c, deux) { remet(); mode = "montre"; v = 0; pose = null; a = 0; cible = c; cache(-90, 90); lonC = 0.12; kanji("極秘"); dit(deux ? "L'autre ne regarde pas." : "Les autres ne regardent pas.", 1e7); },
    regarde(o) { if (mode !== "montre") return; ouvreC = o ? 1 : 0; balaie = o ? ang(cible) : null; ditFin = 0; dit(o ? `La cible est à ${dixieme(cible)}.` : "Personne n'a rien vu.", 1e7); },
    joue(n) { remet(); mode = "joue"; gestes = 0; v = 0; pose = null; a = vu = bout = ang(n); cran = n; kanji("長考中"); },
    suis(n) { if (mode === "joue" && !tient && performance.now() - lache > 500 && n !== pos(a)) { pose = ang(n); v = 0; gestes++; vie(); } },
    fixe(n) { remet(); mode = "fixe"; v = 0; pose = null; a = ang(n); cran = n; kanji("特別得点"); dit("Le nez ne bougera plus.", 1e7); },
    revele(n, c, pts, ecart, vite) { return new Promise((ok) => { remet(); v = 0; pose = null; a = ang(n); cran = n; cible = c; fini = { pts, ecart, ok }; vuCache = ""; cache(-90, 90); sens = a > 0 ? 1 : -1; kanji("発表"); if (vite || calme) { bout = vu = a; termine(!vite); return; } mode = "cherche"; t0 = performance.now(); clac = 0; dit("Fermez les yeux."); S.suspense(); }); },
  };
}
