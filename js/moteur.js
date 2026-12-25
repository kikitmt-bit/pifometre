// Les règles du jeu, sans écran ni réseau. Positions en dixièmes : 0 (tout à gauche) à 100 (tout à droite).
import { THEMES } from "./themes.js";
import { depeche } from "./journal.js";
export const JEU = "pifometre", VERSION = 1;
// Deux équipes sont tirées au sort à chaque partie. id : le nom de leurs images dans img/persos.
export const EQUIPES = [
  { id: "rape", nom: "Les Râpes", de: "des Râpes", un: "une râpe", mot: "Vexées. Ne souhaitent pas en parler." },
  { id: "biscotte", nom: "Les Biscottes", de: "des Biscottes", un: "une biscotte", mot: "Fragiles. Elles avaient prévenu." },
  { id: "oeuf", nom: "Les Œufs", de: "des Œufs", un: "un œuf", mot: "Sortis de l'eau. Encore sous le choc." },
  { id: "glacon", nom: "Les Glaçons", de: "des Glaçons", un: "un glaçon", mot: "Ne pourront pas rester longtemps." },
  { id: "eponge", nom: "Les Éponges", de: "des Éponges", un: "une éponge", mot: "Ont tout absorbé. Même ça." },
  { id: "rouleau", nom: "Les Rouleaux", de: "des Rouleaux", un: "un rouleau", mot: "Bientôt au bout." },
  { id: "patate", nom: "Les Patates", de: "des Patates", un: "une patate", mot: "Ont germé pendant l'attente." },
  { id: "tirebouchon", nom: "Les Tire-bouchons", de: "des Tire-bouchons", un: "un tire-bouchon", mot: "Lèvent les bras depuis 1983." },
];
export const LOTS = [
  { id: "pince", nom: "une pince à linge", mot: "Une seule. D'habitude, elles vont par lot." },
  { id: "concombre", nom: "un demi-concombre", mot: "L'autre moitié n'a pas souhaité venir." },
  { id: "cuillere", nom: "une cuillère", mot: "Elle était comme ça en arrivant." },
  { id: "cle", nom: "une clé", mot: "Nous ignorons ce qu'elle ouvre. N'insistez pas." },
  { id: "bouton", nom: "un bouton", mot: "La chemise suivra. Ou pas." },
];
export const equipe = (st, e) => EQUIPES[(st.duo || [0, 7])[e]] || EQUIPES[e];
export const CARTES = 7; // tous ensemble : 7 thèmes, plus un par plein centre
const PLAGE = [3, 8, 13]; // écart maximum (en dixièmes) pour 4, 3 et 2 points

export const lire = (i) => { const [g, d] = THEMES[i].replace(/^\*/, "").split("|"); return { g, d, piquant: THEMES[i][0] === "*" }; };
export const virgule = (n) => (n / 10).toFixed(1).replace(".", ",");
export const points = (e) => (e <= 1 ? 5 : e <= PLAGE[0] ? 4 : e <= PLAGE[1] ? 3 : e <= PLAGE[2] ? 2 : 0);
export const neuf = () => ({ jeu: JEU, v: VERSION, seq: 0, phase: "accueil", mode: "equipes", but: 10, enfants: false, noms: [[], []], duo: [0, 1] });
export const autre = (st) => 1 - st.tour;
export const parie = (st) => st.mode === "equipes";
export const deux = (st) => (st.noms.flat().length || st.nb) === 2; // pour dire « l'autre » et pas « les autres »
// À 2 ou 3, pas d'équipes : il n'y aurait personne pour chercher la cible, ou personne pour parier. Les prénoms sont facultatifs, mais c'est tous ou aucun.
export function manque(st) {
  const [a, b] = st.noms.map((l) => l.length);
  return st.mode === "equipes" && a + b && Math.min(a, b) < 2 ? (a + b < 4 ? `Encore ${4 - a - b} prénom${a + b < 3 ? "s" : ""}, ou aucun` : "Deux prénoms au moins par équipe") : "";
}
export function medium(st, eq = st.tour) { const l = st.mode === "ensemble" ? st.noms.flat() : st.noms[eq]; return l.length ? l[st.passe[eq] % l.length] : null; }

function convoque(st, rand) { // deux équipes jamais vues à l'instant
  const l = EQUIPES.map((_, i) => i).filter((i) => !(st.duo || []).includes(i)), a = l.splice(Math.floor(rand() * l.length), 1)[0]; st.duo = [a, l[Math.floor(rand() * l.length)]];
}
function pioche(st, vus, rand) {
  const ok = THEMES.map((_, i) => i).filter((i) => !(st.enfants && lire(i).piquant) && !(st.choix || []).includes(i));
  let l = ok.filter((i) => !vus.has(i));
  if (l.length < 2) { ok.forEach((i) => vus.delete(i)); l = ok; }
  const a = l.splice(Math.floor(rand() * l.length), 1)[0], b = l[Math.floor(rand() * l.length)];
  vus.add(a); vus.add(b);
  return [a, b];
}
function manche(st, vus, rand) {
  st.manche++; st.choix = pioche(st, vus, rand); st.change = true; st.theme = null; st.indice = ""; st.pari = 0; st.res = null;
  st.cible = 3 + Math.floor(rand() * 95); st.nez = 50; st.phase = "passe";
}
const nettoie = (n) => String(n).replace(/\s+/g, " ").trim().slice(0, 14);

// Applique une action ; renvoie faux si elle n'a pas de sens maintenant (double appui, écran en retard).
export function joue(st, a, { rand = Math.random, vus = new Set() } = {}) {
  const P = st.phase, hors = P === "accueil" || P === "equipes";
  switch (a.t) {
    case "mode": if (!hors) return false; st.mode = a.v === "ensemble" ? "ensemble" : "equipes"; if ([2, 3, 4].includes(a.nb)) st.nb = a.nb; st.phase = "equipes"; return true;
    case "convoque": if (!hors) return false; convoque(st, rand); return true;
    case "accueil": st.phase = "accueil"; return true;
    case "option": if (!hors) return false; if ([10, 15, 20].includes(a.but)) st.but = a.but; if (typeof a.enfants === "boolean") st.enfants = a.enfants; return true;
    case "ajoute": { if (!hors) return false; const n = nettoie(a.n), tous = st.noms.flat(); if (!n || tous.length >= 12 || tous.some((x) => x.toLowerCase() === n.toLowerCase())) return false; st.noms[st.noms[1].length < st.noms[0].length ? 1 : 0].push(n); return true; }
    case "enleve": if (!hors) return false; st.noms = st.noms.map((l) => l.filter((n) => n !== a.n)); return true;
    case "bascule": { if (!hors) return false; const e = st.noms[0].includes(a.n) ? 0 : st.noms[1].includes(a.n) ? 1 : -1; if (e < 0) return false; st.noms[e] = st.noms[e].filter((n) => n !== a.n); st.noms[1 - e].push(a.n); return true; }
    case "melange": { if (!hors) return false; const l = st.noms.flat(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } const m = Math.ceil(l.length / 2), s = rand() < 0.5 ? 0 : 1; st.noms = s ? [l.slice(m), l.slice(0, m)] : [l.slice(0, m), l.slice(m)]; return true; }
    case "lance":
      if ((!hors && P !== "fin") || manque(st)) return false;
      st.tour = P === "fin" && st.premier === 0 ? 1 : 0; st.premier = st.tour; st.score = [0, 0]; if (st.mode === "equipes") st.score[1 - st.tour] = 1; // qui commence en second part avec un point
      if (P !== "fin") st.passe = [0, 0]; st.manche = 0; st.hist = []; st.reste = CARTES; st.subite = 0; st.gagnant = null; st.flash = null; st.journal = 0; manche(st, vus, rand); return true;
    case "medium": if (P !== "passe") return false; st.phase = "theme"; return true;
    case "autres": if (P !== "theme" || !st.change) return false; st.change = false; st.choix = pioche(st, vus, rand); return true;
    case "theme": if (P !== "theme" || !st.choix.includes(a.i)) return false; st.theme = a.i; st.phase = "cible"; return true;
    case "indice": if (P !== "cible") return false; st.indice = String(a.v || "").replace(/\s+/g, " ").trim().slice(0, 50); st.phase = "vise"; return true;
    case "nez": if (P !== "vise" || !(a.v >= 0 && a.v <= 100) || a.v === st.nez) return false; st.nez = Math.round(a.v); return true;
    case "valide": if (P !== "vise") return false; if (parie(st)) st.phase = "pari"; else compte(st); return true;
    case "corrige": if (P !== "pari") return false; st.phase = "vise"; return true;
    case "pari": if (P !== "pari" || ![-1, 1].includes(a.v)) return false; st.pari = a.v; compte(st); return true;
    case "suite": if (P === "flash") { st.flash = null; manche(st, vus, rand); return true; } if (P !== "revele") return false; suite(st, vus, rand); return true;
    case "refaire": if (!["passe", "theme", "cible", "vise", "pari"].includes(P)) return false; st.manche--; manche(st, vus, rand); return true;
    case "saute": if (P !== "passe") return false; st.passe[quiPasse(st)]++; return true;
  }
  return false;
}
const quiPasse = (st) => (st.mode === "ensemble" ? 0 : st.tour);

function compte(st) {
  const e = Math.abs(st.cible - st.nez), p = points(e), eq = st.tour, r = { ecart: e, pts: p, pari: 0, avant: [...st.score] };
  if (st.mode === "ensemble") { // plein centre : 3 points, mais un thème de plus
    r.pts = p >= 4 ? p - 1 : p; r.bonus = p >= 4; st.score[0] += r.pts; st.reste += (r.bonus ? 1 : 0) - 1; r.fin = st.reste <= 0;
  } else {
    st.score[eq] += p;
    if (p < 4 && Math.sign(st.cible - st.nez) === st.pari) { r.pari = 1; st.score[1 - eq]++; }
    const [a, b] = st.score;
    if (st.subite) st.subite--;
    if (st.subite === 0 && Math.max(a, b) >= st.but) { if (a !== b) { st.gagnant = a > b ? 0 : 1; r.fin = true; } else { st.subite = 2; r.egalite = true; } }
    r.rejoue = !r.fin && !st.subite && p >= 4 && st.score[eq] < st.score[1 - eq]; // la remontée
  }
  st.res = r;
  st.hist.push({ eq, qui: medium(st, quiPasse(st)), theme: st.theme, indice: st.indice, cible: st.cible, nez: st.nez, ecart: e, pts: r.pts });
  st.phase = "revele";
}
function suite(st, vus, rand) {
  const r = st.res;
  st.passe[quiPasse(st)]++;
  if (r.fin) { let l = Math.floor(rand() * LOTS.length); if (l === st.lot) l = (l + 1) % LOTS.length; st.lot = l; st.phase = "fin"; return; }
  if (st.mode === "equipes" && !r.rejoue) st.tour = 1 - st.tour;
  if (st.manche - (st.journal || 0) >= 2 && rand() < 0.6) { flash(st, rand); return; } // un flash info de temps en temps, jamais deux de suite
  manche(st, vus, rand);
}
function flash(st, rand) {
  const h = st.hist.at(-1), { g, d } = lire(h.theme), l = EQUIPES.map((_, i) => i).filter((i) => !(st.duo || []).includes(i)), t = l[Math.floor(rand() * l.length)];
  const { n, titre, sous } = depeche({ indice: h.indice, qui: h.qui, g, d, ecart: virgule(h.ecart), un: EQUIPES[t].un, deja: st.depeches || [], rand });
  st.depeches = [...(st.depeches || []), n].slice(-12); st.flash = { titre, sous, temoin: t, heure: 60 + Math.floor(rand() * 39) }; st.journal = st.manche; st.phase = "flash";
}
export const moyenne = (l) => (l.length ? l.reduce((s, h) => s + h.ecart, 0) / l.length : null);
export function bilan(st) {
  const h = st.hist, tri = [...h].sort((a, b) => a.ecart - b.ecart), par = {};
  for (const x of h) if (x.qui) (par[x.qui] ??= []).push(x);
  const clair = Object.entries(par).map(([n, l]) => [n, moyenne(l)]).sort((a, b) => a[1] - b[1]);
  return { meilleur: tri[0], pire: tri.length > 1 ? tri.at(-1) : null, clair: clair.length > 1 ? clair[0] : null };
}
// Ce qui part vers le deuxième écran : jamais la cible avant la découverte.
export function visible(st) {
  const v = { ...st }; delete v.choix; if (st.phase !== "fin") v.hist = (st.hist || []).map((h) => ({ eq: h.eq, ecart: h.ecart }));
  if (st.phase !== "revele" && st.phase !== "fin") delete v.cible;
  return v;
}
