// Les visages. Une image fixe, et par-dessus une bande de regards et de paupières (voir tools/atelier/photos.py).
import { PLAN } from "./plan.js";
export const calme = matchMedia("(prefers-reduced-motion:reduce)").matches;
export const borne = (x, a, b) => Math.max(a, Math.min(b, x));
const cache = {};
export const image = (n) => (cache[n] ??= new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete cache[n]; non(new Error(n)); }; i.src = `img/${n}.webp`; }));
const pc = ([x, y, l, h], [L, H]) => `left:${(x / L) * 100}%;top:${(y / H) * 100}%;width:${(l / L) * 100}%;height:${(h / H) * 100}%`;
export const buste = (id, cls = "") => `<img class="buste ${cls}" src="img/persos/${id}.webp" alt="" draggable="false">`;
// assis sur son coussin ; cote : 0 à gauche, 1 à droite
export const poupee = (id, cote, cls = "") => `<div class="poupee ${cls}" data-p="${id}" data-cote="${cote}" data-genre="assis"><img src="img/coussin${cote}.webp" alt="" draggable="false"><i></i><div class="corps">${buste(id)}<canvas style="${pc(PLAN.persos[id].yeux, PLAN.assis)}"></canvas></div></div>`;
export const grosPlan = (id) => `<div class="gros" data-p="${id}" data-genre="gros"><img src="img/persos/${id}-gros.webp" alt="" draggable="false"><canvas style="${pc(PLAN.persos[id].gros, PLAN.gros)}"></canvas></div>`;
export const presentateur = () => `<div class="gros presentateur" data-genre="journal"><img src="img/journal.webp" alt="" draggable="false"><canvas style="${pc(PLAN.jyeux, PLAN.journal)}"></canvas><canvas style="${pc(PLAN.jbouche, PLAN.journal)}"></canvas></div>`;

// Paupières lentes. p : 0 ouverte à 3 fermée. toi : le regard se pose sur la personne qui tient l'écran ; il ne change que les yeux fermés.
export class Yeux {
  constructor(repos = 3) { this.p = 0; this.but = 0; this.toi = this.veut = false; this.t = repos; this.tenu = 0; }
  avance(dt, vite = 6, ferme = false) {
    this.t -= dt; if ((this.toi !== this.veut || this.t < 0 || ferme) && this.but === 0) this.but = 3;
    if (this.p < this.but) this.p = Math.min(this.but, this.p + dt * vite); else if (this.p > this.but) this.p = Math.max(this.but, this.p - dt * vite * 0.8);
    if (this.but === 3 && this.p >= 3 && !ferme) { this.tenu += dt; if (this.tenu > 0.1) { this.tenu = 0; this.toi = this.veut; this.but = 0; this.t = 2.6 + Math.random() * 4.6; } }
  }
}
function fondu(c, bande, l, h, suite, p) { // suite : quatre images, de l'œil ouvert à l'œil fermé
  const n = Math.min(2, Math.floor(p)), f = p - n, d = c.getContext("2d"), cle = `${suite[n]}|${suite[n + 1]}|${f.toFixed(2)}`; if (cle === c.cle) return; c.cle = cle;
  d.globalAlpha = 1; d.clearRect(0, 0, l, h); if (suite[n] >= 0) d.drawImage(bande, suite[n] * l, 0, l, h, 0, 0, l, h);
  if (f > 0.01 && suite[n + 1] >= 0) { d.globalAlpha = f; d.drawImage(bande, suite[n + 1] * l, 0, l, h, 0, 0, l, h); }
}
export class Poupee {
  constructor(el) {
    this.el = el; this.id = el.dataset.p; this.cote = +el.dataset.cote || 0; this.genre = el.dataset.genre; this.y = new Yeux(1.5 + Math.random() * 3); this.r = 3; this.salut = 0; this.parle = 0; this.t = Math.random() * 9;
    const Z = this.genre === "assis" ? PLAN.persos[this.id].yeux : this.genre === "gros" ? PLAN.persos[this.id].gros : PLAN.jyeux, n = this.genre === "assis" ? `persos/${this.id}-yeux` : this.genre === "gros" ? `persos/${this.id}-gros-yeux` : "journal-yeux";
    this.c = el.querySelector("canvas"); [, , this.l, this.h] = Z; this.c.width = this.l; this.c.height = this.h; image(n).then((i) => (this.bande = i)).catch(() => {});
    if (this.genre === "journal") { this.b = el.querySelectorAll("canvas")[1]; [, , this.bl, this.bh] = PLAN.jbouche; this.b.width = this.bl; this.b.height = this.bh; image("journal-bouche").then((i) => (this.levres = i)).catch(() => {}); }
  }
  // angle : où est le nez à suivre ; ferme, choc, salue : comme leur nom l'indique
  dessine(dt, T, { angle = null, ferme = false, choc = false, salue = false, vite = 6 } = {}) {
    this.y.avance(dt, vite, ferme); if (!this.bande) return;
    if (this.genre === "assis") {
      const r = (borne(angle ?? (this.cote ? -90 : 90), -90, 90) + 90) / 30; this.r += (r - this.r) * Math.min(1, dt * 5);
      fondu(this.c, this.bande, this.l, this.h, [choc ? 17 : this.y.toi ? 14 : this.cote * 7 + Math.round(this.r), 15, 15, 16], this.y.p);
      this.salut += ((salue ? 1 : 0) - this.salut) * Math.min(1, dt * 2.2); const s = calme ? 0 : Math.sin(T / 1900 + this.cote * 2) * 0.006, q = this.salut;
      this.el.lastElementChild.style.transform = `scale(${1 - s * 0.5},${(1 + s) * (1 - 0.13 * q)}) skewX(${(this.cote ? 1 : -1) * 3 * q}deg)`; // elles respirent, et s'inclinent
    } else fondu(this.c, this.bande, this.l, this.h, [this.genre === "gros" ? (this.y.toi ? -1 : 2) : this.y.toi ? -1 : 2, 0, 0, 1], this.y.p);
    if (this.levres) { // la bouche du présentateur : lente, jamais tout à fait en rythme
      const o = this.parle > 0 ? Math.max(0, Math.sin(T / 74) * 0.7 + Math.sin(T / 131) * 0.6) : 0; this.parle -= dt; const k = o < 0.15 ? 0 : o < 0.7 ? 1 : 2; if (k !== this.k) { this.k = k; const d = this.b.getContext("2d"); d.clearRect(0, 0, this.bl, this.bh); if (k) d.drawImage(this.levres, (k - 1) * this.bl, 0, this.bl, this.bh, 0, 0, this.bl, this.bh); }
    }
  }
}
// Fait vivre les personnages posés dans une page (hors de la roue, qui s'occupe des siens). Sur leur coussin, elles s'observent, puis vous regardent.
const vivants = new Set(); let court = 0, hier = 0;
export function vivre(racine) {
  const l = [...racine.querySelectorAll("[data-genre]")].map((e) => { const p = new Poupee(e); p.y.toi = p.y.veut = p.genre !== "assis"; vivants.add(p); return p; });
  if (l.length && !court) { hier = performance.now(); court = requestAnimationFrame(boucle); } return l;
}
function boucle(T) {
  const dt = Math.min(0.05, (T - hier) / 1000); hier = T;
  for (const p of vivants) {
    if (!p.el.isConnected) { vivants.delete(p); continue; }
    if ((p.t -= dt) < 0) { p.t = p.genre === "assis" ? (p.y.veut ? 5 : 4) + Math.random() * 6 : p.y.veut ? 1.8 : 5 + Math.random() * 5; p.y.veut = !p.y.veut; } // le regard s'en va, et revient
    p.dessine(dt, T, { vite: p.genre === "assis" ? 6 : 4.5 });
  }
  court = vivants.size ? requestAnimationFrame(boucle) : 0;
}
