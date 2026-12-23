// Le deuxième écran. Le téléphone garde la partie et les règles ; l'autre écran affiche et renvoie ses gestes.
import { JEU, visible } from "./moteur.js";
const LOCAL = new URLSearchParams(location.search).has("local"), CLE = "pif.lien", TELE = "#tele", ABC = "ABCDEFGHJKLMNPRSTUVWXYZ";
let net = null, pret = null;
const charge = () => (pret ??= import(LOCAL ? "./localnet.js" : "./net.js").then(async (m) => { await m.init(); net = m; }).catch((e) => { pret = null; throw e; }));
async function salon() { let c; do c = Array.from({ length: 4 }, () => ABC[Math.floor(Math.random() * ABC.length)]).join(""); while (await net.getMeta(c)); await net.createRoom(c); return c; }
const membre = (nom) => ({ name: nom, joined: Date.now() });
const garde = (c) => { try { c ? localStorage.setItem(CLE, c) : localStorage.removeItem(CLE); } catch {} };
export const garde_ = () => { try { return localStorage.getItem(CLE); } catch { return null; } };

// Côté téléphone
export function telephone({ etat, geste, change }) {
  let code = null, la = false, seq = Date.now(), prevu = 0, arrets = [], suivis = {};
  const ecrit = () => { prevu = 0; if (code) net.writeState(code, { ...visible(etat()), seq: ++seq, jeu: JEU }).catch((e) => console.error("envoi", e)); };
  const publie = () => { if (code && !prevu) prevu = setTimeout(ecrit, 80); };
  function coupe() { arrets.forEach((f) => f()); arrets = []; Object.values(suivis).forEach((f) => f()); suivis = {}; const c = code; code = null; la = false; if (c) net.leave(c).catch(() => {}); }
  async function branche(c) {
    coupe(); await net.joinRoom(c, membre("Téléphone")); await net.setHost(c); code = c;
    arrets.push(net.listenMembers(c, (m) => {
      const l = Object.entries(m || {}).filter(([u, x]) => u !== net.uid && x.name === TELE), avant = la; la = l.some(([, x]) => x.online !== false);
      for (const [u] of l) if (!suivis[u]) { let vu = null; suivis[u] = net.listenAct(c, u, (a) => { if (vu === null) { vu = a ? a.id : 0; return; } if (!a || a.id <= vu) return; vu = a.id; geste(a); }); }
      if (la) { garde(c); publie(); } if (la !== avant) change(la);
    }));
    publie();
  }
  return {
    get code() { return code; }, get la() { return la; }, publie,
    async ouvre() { await charge(); if (!code) await branche(await salon()); return code; },
    async rejoint(c) { await charge(); if (!(await net.getMeta(c))) return false; await branche(c); return true; },
    async reprend() { const c = garde_(); if (!c) return; await charge(); if (await net.getMeta(c)) await branche(c); else garde(null); },
    coupe() { coupe(); garde(null); change(false); },
  };
}
// Côté télé, tablette ou deuxième téléphone
export async function ecran({ r, recoit, code }) {
  await charge(); let c = r || (() => { try { return sessionStorage.getItem(CLE); } catch { return null; } })();
  if (!c || !(await net.getMeta(c))) c = await salon();
  try { sessionStorage.setItem(CLE, c); } catch {}
  await net.joinRoom(c, membre(TELE)); code(c);
  let dernier = 0; net.listenState(c, (s) => { if (s && s.jeu === JEU && s.seq > dernier) { dernier = s.seq; recoit(s); } });
  addEventListener("visibilitychange", () => net.setOnline(c, !document.hidden).catch(() => {}));
  let id = Date.now(), attente = null, prevu = 0;
  const part = () => { prevu = 0; if (attente) { net.sendAct(c, attente).catch((e) => console.error("geste", e)); attente = null; } };
  return (a) => { a.id = ++id; if (a.t !== "nez") { clearTimeout(prevu); prevu = 0; attente = null; net.sendAct(c, a).catch((e) => console.error("geste", e)); return; } attente = a; if (!prevu) prevu = setTimeout(part, 80); };
}
