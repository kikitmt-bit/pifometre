// Le flash info. Chaque dépêche : i = il faut l'indice, q = il faut un prénom, e = il faut un écart ; t le titre, s la suite.
// LA RÈGLE : le présentateur prend tout au sérieux. Jamais de point d'exclamation, jamais de clin d'œil.
const DEPECHES = [
  { i: 1, t: "« {i} » : la cuisine se divise", s: "Les deux moitiés ne se parlent plus." },
  { i: 1, q: 1, t: "« {i} » : {q} maintient sa déclaration", s: "Personne ne l'avait demandé." },
  { i: 1, t: "« {i} » : {un} sort du silence", s: "Retour au silence aussitôt après." },
  { i: 1, t: "« {i} » : le chat n'a pas souhaité réagir", s: "Il était pourtant aux premières loges." },
  { i: 1, t: "« {i} » : une minute de silence sera observée", s: "Elle a commencé sans prévenir." },
  { i: 1, t: "« {i} » : les prix pourraient doubler", s: "Personne n'en vendait." },
  { i: 1, t: "« {i} » : un expert change d'avis", s: "Il refuse de dire lequel il avait avant." },
  { i: 1, t: "« {i} » : la mairie n'était pas au courant", s: "Elle l'est maintenant. Elle le regrette." },
  { i: 1, t: "« {i} » : une photo circule", s: "Elle est floue. Elle circule quand même." },
  { i: 1, q: 1, t: "« {i} » : les proches de {q} demandent du calme", s: "Ils sont dans la pièce." },
  { i: 1, t: "« {i} » : le dossier est classé", s: "Il a été rangé dans le bac à légumes." },
  { e: 1, t: "Un nez retrouvé à {e} de sa cible", s: "Il va bien. Il ne souhaite pas de visites." },
  { t: "« {g} » ou « {d} » : la frontière reste introuvable", s: "Les recherches reprendront après le repas." },
  { t: "« {g} » ou « {d} » : les experts quittent la salle", s: "L'un d'eux a oublié son parapluie." },
  { t: "La roue a tourné, confirment des proches", s: "Elle pourrait recommencer d'une minute à l'autre." },
  { q: 1, t: "Silence remarqué de {q}", s: "Aucun commentaire. Le silence continue." },
  { t: "Un engrenage respirerait, selon {un}", s: "La chaîne dément. L'engrenage aussi." },
  { t: "Rien à signaler au rayon des légumes", s: "Nos équipes restent sur place toute la nuit." },
];
export const COMBIEN = DEPECHES.length;
export function depeche({ indice, qui, g, d, ecart, un, deja = [], rand = Math.random }) {
  const ok = (n) => { const x = DEPECHES[n]; return (!x.i || indice) && (!x.q || qui) && (!x.e || ecart !== "0,0"); }, tous = DEPECHES.map((_, n) => n).filter(ok);
  let l = tous.filter((n) => !deja.includes(n)); if (!l.length) l = tous;
  const avec = l.filter((n) => DEPECHES[n].i); if (avec.length && rand() < 0.8) l = avec; // l'indice écrit fait les meilleurs titres
  const n = l[Math.floor(rand() * l.length)], net = (t) => String(t).replace(/[«»]/g, "").trim(), mots = { i: net(indice || ""), q: qui, g: net(g), d: net(d), e: ecart, un };
  const t = DEPECHES[n].t.replace(/\{(\w+)\}/g, (_, k) => mots[k]);
  return { n, titre: t[0].toUpperCase() + t.slice(1), sous: DEPECHES[n].s };
}
