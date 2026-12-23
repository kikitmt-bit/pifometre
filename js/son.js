// Tous les bruits sont fabriqués ici, sans fichier son. Le choix « son coupé » est gardé sur l'appareil.
let ac = null, bruit = null, actif = true, dernier = 0;
try { actif = localStorage.getItem("pif.son") !== "non"; } catch {}
export const sonActif = () => actif;
export function regleSon(v) { actif = v; try { localStorage.setItem("pif.son", v ? "oui" : "non"); } catch {} }
export function reveil() {
  if (!ac) try { ac = new AudioContext(); bruit = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch {}
  ac?.resume?.().catch?.(() => {});
}
addEventListener("pointerdown", reveil, { capture: true }); addEventListener("keydown", reveil, { capture: true });
export const vibre = (m) => { if (ac) try { navigator.vibrate?.(m); } catch {} };
const pret = () => ac && actif && ac.state === "running";
function env(g, t, dur, vol) { g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); }
function souffle(f, dur, vol, q = 2, f2 = f, dans = 0) {
  if (!pret()) return; const t = ac.currentTime + dans, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = bruit; b.type = "bandpass"; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + dur); env(g, t, dur, vol);
  s.connect(b).connect(g).connect(ac.destination); s.start(t, Math.random() * 0.4, dur + 0.02);
}
function note(f, dur, vol, type = "triangle", f2 = f, dans = 0) {
  if (!pret()) return; const t = ac.currentTime + dans, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur); env(g, t, dur, vol); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.02);
}
const suite = (l, pas, dur, vol, type, dans = 0) => l.forEach((f, i) => f && note(f, dur, vol, type, f, dans + i * pas));
export const S = {
  cran(gros, haut) { const t = performance.now(); if (t - dernier < (gros ? 9 : 17)) return; dernier = t; if (gros) { souffle(2400 + haut * 9, 0.032, 0.42, 3); note(200 + haut * 1.1, 0.045, 0.17, "square", 115); vibre(13); } else { souffle(3300 + haut * 9, 0.014, 0.17, 4); vibre(5); } },
  butee() { note(110, 0.12, 0.3, "sine", 60); vibre(30); },
  renifle() { souffle(900, 0.32, 0.5, 1.2, 2600); souffle(900, 0.4, 0.6, 1.2, 3000, 0.5); vibre([60, 340, 90]); },
  tambour(f) { souffle(240, 0.05, 0.3 + 0.5 * f, 1.4); },
  atchoum() { souffle(700, 0.12, 0.7, 0.8, 1500); souffle(3200, 0.55, 1, 0.7, 500, 0.1); suite([523, 659, 784, 1047], 0.09, 0.35, 0.2, "triangle", 0.25); vibre([30, 40, 220]); },
  bien(n) { suite([440, n > 2 ? 660 : 554], 0.12, 0.3, 0.2, "triangle"); vibre([40, 50, 60]); },
  rate() { note(330, 0.9, 0.16, "sawtooth", 95); vibre(260); },
  touche() { note(520, 0.05, 0.1, "square", 380); },
  point() { note(880, 0.12, 0.14, "triangle", 1320); },
  generique() { suite([392, 392, 0, 523, 494, 523, 659, 0, 784], 0.13, 0.22, 0.13, "square"); suite([98, 0, 131, 0, 98, 0, 131, 0, 196], 0.13, 0.2, 0.2, "sawtooth"); },
  fin() { suite([523, 523, 523, 698, 880, 784, 880, 1047], 0.15, 0.4, 0.16, "square"); suite([131, 0, 131, 175, 0, 196, 0, 262], 0.15, 0.3, 0.2, "sawtooth"); },
};
