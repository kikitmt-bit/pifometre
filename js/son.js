// Tous les bruits sont fabriqués ici, sans fichier son : bois, bambou, koto, tambour, et l'écho d'une pièce vide. Le choix « son coupé » est gardé sur l'appareil.
let ac = null, sec = null, salle = null, tout = null, bruit = null, actif = true, dernier = 0; const cordes = {};
try { actif = localStorage.getItem("pif.son") !== "non"; } catch {}
export const sonActif = () => actif;
export function regleSon(v) { actif = v; if (!v) S.coupe(); try { localStorage.setItem("pif.son", v ? "oui" : "non"); } catch {} }
export function reveil() {
  if (!ac) try {
    ac = new (self.AudioContext || self.webkitAudioContext)({ latencyHint: "interactive" }); const n = ac.sampleRate;
    bruit = ac.createBuffer(1, n, n); const d = bruit.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const im = ac.createBuffer(2, n * 1.3, n); for (let c = 0; c < 2; c++) { const e = im.getChannelData(c); let m = 0; for (let i = 0; i < e.length; i++) { m += (Math.random() * 2 - 1 - m) * 0.35; e[i] = m * (1 - i / e.length) ** 3.2; } }
    const lim = ac.createDynamicsCompressor(); lim.threshold.value = -10; lim.connect(ac.destination); tout = ac.createGain(); tout.connect(lim);
    sec = ac.createGain(); sec.connect(tout); const cv = ac.createConvolver(); cv.buffer = im; salle = ac.createGain(); salle.gain.value = 0.5; salle.connect(cv).connect(tout);
  } catch { ac = null; }
  if (ac && ac.state !== "running") ac.resume().catch(() => {});
}
addEventListener("pointerdown", reveil, { capture: true }); addEventListener("keydown", reveil, { capture: true });
export const vibre = (m) => { if (ac) try { navigator.vibrate?.(m); } catch {} };
const pret = () => ac && actif && ac.state === "running";
function sortie(vol, dur, echo, t) { const g = ac.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0006, t + dur); g.connect(sec); if (echo) { const e = ac.createGain(); e.gain.value = echo; g.connect(e).connect(salle); } return g; }
function corps(f, f2, dur, vol, echo = 0, dans = 0, type = "sine", glisse = 0.09) { if (!pret()) return; const t = ac.currentTime + dans, o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + Math.min(dur, glisse)); o.connect(sortie(vol, dur, echo, t)); o.start(t); o.stop(t + dur + 0.02); }
function choc(f, q, dur, vol, echo = 0, dans = 0) { if (!pret()) return; const t = ac.currentTime + dans, s = ac.createBufferSource(), b = ac.createBiquadFilter(); s.buffer = bruit; b.type = "bandpass"; b.frequency.value = f; b.Q.value = q; s.connect(b).connect(sortie(vol, dur, echo, t)); s.start(t, Math.random() * 0.8, dur + 0.02); }
function koto(f, vol, dans = 0, dur = 1.6) { // une corde pincée
  if (!pret()) return; const n = ac.sampleRate, k = Math.round(f);
  if (!cordes[k]) { const b = (cordes[k] = ac.createBuffer(1, n * 1.8, n)), d = b.getChannelData(0), P = Math.round(n / f), l = Float32Array.from({ length: P }, (_, i) => (Math.random() * 2 - 1) * (i < P * 0.6 ? 1 : 0.3)); for (let i = 0, j = 0; i < d.length; i++) { const s = (j + 1) % P; d[i] = l[j]; l[j] = (l[j] * 0.52 + l[s] * 0.48) * 0.9965; j = s; } }
  const t = ac.currentTime + dans, s = ac.createBufferSource(); s.buffer = cordes[k]; s.playbackRate.setValueAtTime(1.012, t); s.playbackRate.exponentialRampToValueAtTime(1, t + 0.05); s.connect(sortie(vol, dur, 0.5, t)); s.start(t); s.stop(t + dur);
}
const bois = (vol, dans = 0, echo = 0.5) => { choc(2300, 6, 0.02, vol, echo, dans); corps(1180, 1040, 0.07, vol * 0.5, echo, dans); corps(2050, 1900, 0.035, vol * 0.2, echo, dans); };
const taiko = (vol, dans = 0) => { corps(92, 48, 1.3, 0.8 * vol, 0.8, dans); choc(170, 0.9, 0.14, 0.75 * vol, 0.6, dans); };
export const S = {
  // un cran : bambou sec ; tous les cinq : bois plein ; au milieu : grave
  cran(n) {
    const t = performance.now(), gros = n % 5 === 0; if (t - dernier < (gros ? 9 : 16)) return; dernier = t; vibre(n === 50 ? 22 : gros ? 13 : 5); if (!pret()) return;
    if (n === 50) { choc(900, 2, 0.03, 0.7, 0.4); corps(262, 214, 0.26, 0.55, 0.5); corps(655, 560, 0.09, 0.2, 0.3); }
    else if (gros) { choc(1700, 2.5, 0.022, 0.75, 0.25); corps(560 + n * 1.2, 455 + n, 0.085, 0.42, 0.28); corps(1420, 1180, 0.035, 0.14, 0.1); }
    else { choc(3000 + n * 6, 4, 0.012, 0.75, 0.05); corps(1500 + n * 3, 1150, 0.018, 0.13); }
  },
  butee(f = 1) { vibre(35); corps(104, 58, 0.55, 0.85 * f, 0.6); choc(240, 1, 0.09, 0.8 * f, 0.4); },
  jardin() { choc(1100, 5, 0.03, 0.35, 1.6); corps(415, 330, 0.16, 0.22, 1.6); choc(900, 5, 0.03, 0.1, 1, 0.21); corps(410, 335, 0.1, 0.06, 1, 0.21); }, // le bambou du jardin, quand plus personne n'ose parler
  tambour() { vibre([30, 90, 50]); taiko(1); },
  suspense() { vibre([30, 500, 30]); taiko(1); taiko(0.7, 0.75); },
  claquoir(p) { vibre(8); bois(0.3 + 0.5 * p); },
  bien(n) { vibre([20, 50, 30]); bois(0.9); koto(440, 0.5, 0.06); koto(n > 2 ? 659 : 523, 0.45, 0.2); },
  rate() { vibre(200); bois(0.5); koto(196, 0.55, 0.1); koto(185, 0.5, 0.42, 1.8); corps(410, 330, 0.16, 0.16, 1.6, 1.5); choc(1100, 5, 0.03, 0.26, 1.6, 1.5); },
  touche() { bois(0.28, 0, 0.15); },
  point() { for (const [r, v, d] of [[1, 0.14, 1.4], [2.71, 0.05, 0.8]]) corps(1046 * r, 1045 * r, d, v, 0.6); },
  cloche() { for (const [r, v, d] of [[1, 0.2, 3.2], [2.71, 0.09, 2], [5.15, 0.05, 1.1]]) corps(523 * r, 522 * r, d, v, 0.7); },
  generique() { let t = 0, d = 0.34; for (let i = 0; i < 9; i++) { bois(0.35 + i * 0.05, t); t += d; d *= 0.76; } taiko(1, t + 0.12); vibre([20, 1300, 60]); }, // les claquoirs du théâtre, de plus en plus serrés
  fin() { [294, 440, 392, 330, 294, 220, 294].forEach((f, i) => koto(f, 0.5, i * 0.42, 1.7)); taiko(0.9, 3); this.cloche(); },
  journal() { [587, 587, 880, 784].forEach((f, i) => corps(f, f, 0.5, 0.2, 0.4, [0, 0.16, 0.32, 0.62][i], "triangle")); taiko(0.6, 0.32); },
  // la voix du présentateur : grave, égale, incompréhensible
  voix(duree = 2.2) {
    if (!pret()) return; const V = [[700, 1150], [480, 1750], [330, 2100], [470, 900], [340, 760], [420, 1450]]; let t = 0.02, f = 112;
    while (t < duree) { const [a, b] = V[Math.floor(Math.random() * V.length)], d = 0.09 + Math.random() * 0.09, T = ac.currentTime + t, o = ac.createOscillator(), g = ac.createGain(); f += (104 + Math.random() * 16 - f) * 0.6; o.type = "sawtooth"; o.frequency.setValueAtTime(f, T); o.frequency.linearRampToValueAtTime(f * 0.97, T + d);
      g.gain.setValueAtTime(0.0001, T); g.gain.linearRampToValueAtTime(0.34, T + 0.02); g.gain.setValueAtTime(0.34, T + d - 0.03); g.gain.linearRampToValueAtTime(0.0001, T + d); for (const [x, q] of [[a, 7], [b, 9]]) { const k = ac.createBiquadFilter(); k.type = "bandpass"; k.frequency.value = x; k.Q.value = q; o.connect(k).connect(g); } g.connect(sec); g.connect(salle); o.start(T); o.stop(T + d + 0.01); t += d + (Math.random() < 0.18 ? 0.16 : 0.015); }
  },
  toux() { for (const [d, v] of [[0, 0.5], [0.24, 0.32]]) { choc(620, 1.2, 0.11, v, 1.4, d); corps(170, 95, 0.1, v * 0.4, 1, d, "triangle"); } },
  folie() { // une seconde et demie de salle de jeux
    vibre([40, 40, 40, 40, 40, 40, 40, 40, 200]); [523, 659, 784, 1047, 784, 1047, 1319, 1568, 1319, 1568, 2093, 1568, 2093, 2637, 2093, 2637].forEach((f, i) => corps(f, f, 0.13, 0.11, 0.2, i * 0.1, "square")); for (let i = 0; i < 8; i++) { choc(i % 2 ? 5200 : 180, i % 2 ? 0.8 : 1, i % 2 ? 0.06 : 0.12, i % 2 ? 0.35 : 0.8, 0.1, i * 0.2); corps(i % 2 ? 196 : 131, i % 2 ? 196 : 131, 0.18, 0.16, 0, i * 0.2, "sawtooth"); } for (let i = 0; i < 26; i++) choc(3500 + Math.random() * 3000, 9, 0.03, 0.4, 0.1, 0.2 + Math.random() * 1.4);
  },
  coupe() { if (!ac) return; const t = ac.currentTime; tout.gain.cancelScheduledValues(t); tout.gain.setValueAtTime(0, t); tout.gain.setValueAtTime(1, t + 0.25); if (actif) setTimeout(() => this.toux(), 620); }, // tout s'arrête net ; quelqu'un tousse
};
