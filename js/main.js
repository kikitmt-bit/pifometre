import { creerRoue } from "./roue.js";
import { portrait } from "./objets.js";
import { EQUIPES, VERSION, bilan, joue, lire, medium, moyenne, neuf, virgule } from "./moteur.js";
import { THEMES } from "./themes.js";
import { S, regleSon, sonActif } from "./son.js";
import { ecran, garde_, telephone } from "./lien.js";
import { qrSvg } from "./qr.js";

const $ = (i) => document.getElementById(i), params = new URLSearchParams(location.search), ECRAN = params.has("ecran");
const h = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const lit = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, note = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const SITE = LOCALE() ? location.origin + location.pathname.replace(/[^/]*$/, "") : "https://kikitmt-bit.github.io/pifometre/";
function LOCALE() { return /^(localhost|127\.)/.test(location.hostname); }

// --- l'état de la partie : gardé sur le téléphone, rien ne se perd si on ferme
let st = lit("pif.partie"); if (!st || st.v !== VERSION || ECRAN) st = neuf();
if (st.phase === "equipes" || st.phase === "fin") st.phase = "accueil";
const vus = new Set((lit("pif.vus") || []).map((t) => THEMES.indexOf(t)).filter((i) => i >= 0));
let envoie = null, tel = null, codeEcran = "", relie = !ECRAN, garde = 0;
const sauve = () => { clearTimeout(garde); garde = 0; if (!ECRAN) { note("pif.partie", st); note("pif.vus", [...vus].map((i) => THEMES[i])); } };

const roue = creerRoue($("roue"), $("fete"), { surNez: (n) => agir({ t: "nez", v: n }) });
function agir(a) {
  if (ECRAN) { if (a.t === "nez") st.nez = a.v; envoie?.({ ...a, m: `${st.manche}${st.phase}`, ...(a.t === "valide" ? { nez: st.nez } : {}) }); return; }
  if (!joue(st, a, { vus })) return;
  tel?.publie();
  if (a.t === "nez") { garde ||= setTimeout(sauve, 400); return; }
  sauve(); affiche();
}
function gesteEcran(a) { // reçu du deuxième écran : on ignore ce qui arrive en retard
  if (a.m !== `${st.manche}${st.phase}` || !["nez", "valide", "corrige", "pari", "suite"].includes(a.t)) return;
  if (a.t === "nez") { if (roue.occupe) return; if (joue(st, a)) { roue.suis(st.nez); garde ||= setTimeout(sauve, 400); tel.publie(); } } else { if (a.t === "valide") joue(st, { t: "nez", v: a.nez }); agir(a); }
}

// --- morceaux d'écran
const IC = { aide: "M9 9a3 3 0 1 1 4.5 2.600c-1 .6-1.500 1.200-1.500 2.400M12 18v.2", son: "M4 9v6h4l5 4V5L8 9zM16.500 9q2 3 0 6M19 6.500q4 5.500 0 11", muet: "M4 9v6h4l5 4V5L8 9zM17 9.500l5 5M22 9.500l-5 5", tele: "M4 5h16v11H4zM9 20h6M12 16v4", jeux: "M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z", retour: "M15 5l-7 7 7 7" };
const ic = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const puceSon = () => `${ic(sonActif() ? "son" : "muet")}Son`;
const EQ = ["rape", "tirebouchon"], TITRES = { 5: "Au poil de nez !", 4: "En plein dans le pif !", 3: "Quel flair !", 2: "À un chouïa près !", 0: "Nez bouché !" };
const theme = (i, b = "") => { const t = lire(i); return b ? `<button class="theme" data-fait="theme" data-v="${i}"><span>${h(t.g)}</span><span>${h(t.d)}</span></button>` : `<div class="theme"><span>${h(t.g)}</span><span>${h(t.d)}</span></div>`; };
const nomEq = (e) => EQUIPES[e].nom, bouton = (fait, txt, cls = "", v = "") => `<button class="btn ${cls}" data-fait="${fait}"${v !== "" ? ` data-v="${v}"` : ""}>${txt}</button>`;
const quiParle = () => { const m = medium(st); return m ? h(m) : "Le médium"; };
const s = (n) => `${n} point${n > 1 ? "s" : ""}`;

function barre(score) {
  $("barre").className = st.mode === "ensemble" ? "seule" : "";
  if (["accueil", "equipes", "fin"].includes(st.phase) || !st.score) { $("barre").innerHTML = ""; return; }
  const menu = ECRAN ? "<i></i>" : `<button id="btn-menu" data-fait="menu" aria-label="Menu"><i></i></button>`, moy = (e) => { const m = moyenne(st.hist.slice(0, st.phase === "revele" && !fini ? -1 : undefined).filter((x) => e === null || x.eq === e)); return m === null ? "" : `écart ${(m / 10).toFixed(1).replace(".", ",")}`; };
  if (st.mode === "ensemble") { const r = st.reste + (st.phase === "revele" && !fini ? 1 - (st.res.bonus ? 1 : 0) : 0); $("barre").innerHTML = `<div class="eq e2">${portrait("oeuf")}<strong>${score[0]} <small>point${score[0] > 1 ? "s" : ""}</small></strong><span>${r > 1 ? `encore ${r} thèmes` : r ? "dernier thème" : "c'est fini"}${moy(null) ? " · " + moy(null) : ""}</span></div>${menu}`; return; }
  const b = [0, 1].map((e) => `<div class="eq e${e} ${st.tour === e ? "actif" : ""}" aria-label="${nomEq(e)} : ${s(score[e])}">${e ? "" : portrait(EQ[0])}<strong>${score[e]} <small>/ ${st.but}</small></strong>${e ? portrait(EQ[1]) : ""}<span>${moy(e) || nomEq(e).replace("Les ", "")}</span></div>`);
  $("barre").innerHTML = b[0] + menu + b[1];
}

const VUES = {
  accueil: () => ({ scene: 1, haut: `<h1 class="logo">Chouïa</h1><p class="petit">Un chouïa à gauche ? Non, à droite !</p>`,
    bas: `${bouton("mode", "Jouer en équipes", "", "equipes")}${bouton("mode", "Jouer tous ensemble", "second", "ensemble")}<p class="liens"><button class="lien" data-fait="regles">${ic("aide")}Règles</button><button class="lien" data-fait="lien">${ic("tele")}${tel?.la ? "Écran connecté" : "Télé, tablette"}</button><button class="lien" data-fait="son" aria-label="Son">${puceSon()}</button><a class="lien" href="https://kikitmt-bit.github.io/">${ic("jeux")}Nos jeux</a></p>` }),
  equipes: () => {
    const puce = (n) => `<span class="nom"><button data-fait="${st.mode === "equipes" ? "bascule" : ""}" data-v="${h(n)}">${h(n)}</button><button data-fait="enleve" data-v="${h(n)}" aria-label="Enlever ${h(n)}">×</button></span>`;
    const carte = (e, l, o, nom, vide) => `<div class="carte e${e}">${portrait(o)}<h3>${nom}</h3><div class="noms">${l.map(puce).join("") || `<span>${vide}</span>`}</div></div>`, tous = st.noms.flat();
    return { haut: `<h2 class="centre">${st.mode === "equipes" ? "Qui joue avec qui ?" : "Tous dans la même équipe"}</h2>${st.mode === "equipes" ? [0, 1].map((e) => carte(e, st.noms[e], EQ[e], nomEq(e), "Prénoms facultatifs")).join("") : carte(2, tous, "oeuf", "Toute la cuisine", "Prénoms facultatifs")}
      <form class="rang" data-envoi="ajoute"><input id="in-nom" maxlength="14" autocomplete="off" autocapitalize="words" enterkeyhint="done" placeholder="Ajouter un prénom" aria-label="Ajouter un prénom"><button class="btn second">Ajouter</button></form>
      ${st.mode === "equipes" && tous.length > 1 ? `${bouton("melange", "Tirer les équipes au sort", "second")}<p class="petit">Touche un prénom pour le changer d'équipe.</p>` : `<p class="petit">Avec les prénoms, le jeu dit à qui passer le téléphone.</p>`}
      <label class="coche"><input type="checkbox" id="in-enfants" ${st.enfants ? "checked" : ""}>Avec des enfants : sans les thèmes piquants</label>
      ${st.mode === "equipes" ? `<div class="choix" role="group" aria-label="Partie en">${[10, 15, 20].map((n) => `<button data-fait="but" data-v="${n}" aria-pressed="${st.but === n}">${n} points</button>`).join("")}</div>` : ""}`,
      bas: `${bouton("lance", "C'est parti !")}<p class="liens"><button class="lien" data-fait="accueil">${ic("retour")}Retour</button></p>` };
  },
  passe: () => { const m = medium(st), eq = st.mode === "equipes", o = eq ? EQ[st.tour] : ["ail", "oeuf"][st.manche % 2], autres = (eq ? st.noms[st.tour] : st.noms.flat()).length > 1;
    if (ECRAN) return { scene: 1, haut: attente(m ? `${h(m)} prend le téléphone` : `Un médium ${eq ? EQUIPES[st.tour].de : ""} prend le téléphone`), bas: "" };
    return { cls: "passe", haut: `<div class="scenette ${eq ? "e" + st.tour : "e2"}">${portrait(o)}</div>`, bas: `<p class="indice">${st.manche === 1 ? "Pour commencer, passe" : "Passe"} le téléphone ${m ? "à" : eq ? "à un médium" : "au médium"}</p><p class="grand centre">${m ? h(m) : eq ? nomEq(st.tour).replace("Les ", "") : "suivant"}</p><p class="petit">Les autres, on ne regarde plus l'écran.</p>${bouton("medium", "C'est moi, le médium")}${autres ? `<p class="liens"><button class="lien" data-fait="saute">Quelqu'un d'autre</button></p>` : ""}` }; },
  theme: () => (ECRAN ? { scene: 1, haut: attente("Le médium choisit son thème"), bas: "" } : { cls: "passe", haut: `<div class="scenette parle ${st.mode === "equipes" ? "e" + st.tour : "e2"}"><p class="bulle">Lequel t'inspire ?</p>${portrait(st.mode === "equipes" ? EQ[st.tour] : ["ail", "oeuf"][st.manche % 2])}</div>`, bas0: `<p class="petit">Garde-le pour toi, les autres le verront après.</p>`, bas: `${st.choix.map((i) => theme(i, 1)).join("")}${st.change ? bouton("autres", "Deux autres thèmes", "second") : ""}` }),
  cible: () => (ECRAN ? { scene: 1, haut: theme(st.theme) + attente("Le médium cherche son indice"), bas: `<p class="petit">Interdit de regarder son téléphone.</p>` } : { scene: 1, haut: theme(st.theme),
    bas: `<button class="btn" id="voir">Garde le doigt ici pour voir la cible</button><form class="rang" data-envoi="indice" id="f-indice" hidden><input id="in-indice" maxlength="50" autocomplete="off" enterkeyhint="done" placeholder="Ton indice" aria-label="Ton indice, facultatif"><button class="btn">C'est dit !</button></form><p class="petit" id="aide">Trouve quelque chose qui tombe pile à cet endroit.</p>` }),
  vise: () => ({ scene: 1, haut: theme(st.theme) + (st.indice ? `<p class="indice">« ${h(st.indice)} »</p>` : `<p class="petit">${quiParle()} a donné son indice et ne dit plus rien.</p>`), bas: bouton("valide", "On le sent bien !") }),
  pari: () => { const e = 1 - st.tour; return { scene: 1, haut: theme(st.theme) + (st.indice ? `<p class="petit">« ${h(st.indice)} »</p>` : ""), bas: `<p class="indice">Point bonus pour ${nomEq(e).replace("Les", "les")} !</p><p class="petit" id="aide-pari">Où se cache la cible, par rapport au nez ?</p><div class="duo"><button class="btn pari g" data-fait="pari" data-v="-1" ${st.nez === 0 ? "disabled" : ""}>Plus à gauche</button><button class="btn pari d" data-fait="pari" data-v="1" ${st.nez === 100 ? "disabled" : ""}>Plus à droite</button></div><p class="liens"><button class="lien" data-fait="corrige">Retoucher la roue</button></p>` }; },
  revele: () => { const r = st.res, eq = st.tour, autre = 1 - eq;
    if (!fini) return { scene: 1, haut: theme(st.theme) + (st.indice ? `<p class="petit">« ${h(st.indice)} »</p>` : ""), bas: `<h2 class="centre">Snif… snif…</h2>` };
    const p = st.mode === "ensemble" && r.pts >= 3 && r.bonus ? r.pts + 1 : r.pts, titre = r.ecart > 65 ? "Pas dans la même cuisine !" : TITRES[p];
    const gains = st.mode === "ensemble" ? `<span class="gain ${r.pts ? "e1" : "nul"}"><b>+${r.pts}</b></span>${r.bonus ? `<span class="gain e0">Un thème de plus !</span>` : ""}`
      : `<span class="gain ${r.pts ? "e" + eq : "nul"}">${nomEq(eq)} <b>+${r.pts}</b></span><span class="gain ${r.pari ? "e" + autre : "nul"}">${r.pari ? `Bonus ${nomEq(autre).replace("Les ", "")} <b>+1</b>` : r.pts >= 4 ? "Plein centre, pas de bonus" : "Bonus raté"}</span>`;
    const suite = r.fin ? "Voir le résultat" : st.mode === "ensemble" ? "Thème suivant" : r.rejoue ? `${nomEq(eq)} rejouent` : `Au tour ${EQUIPES[autre].de}`;
    return { scene: 1, haut: theme(st.theme) + (st.indice ? `<p class="petit">« ${h(st.indice)} »</p>` : ""), bas: `<div class="res centre"><h2>${titre}</h2></div><p class="petit" id="cible-nez">Cible à ${virgule(st.cible)}, nez à ${virgule(st.nez)}${r.rejoue ? ". Toujours derrière : on rejoue !" : r.egalite ? ". Égalité : un tour de plus chacun !" : ""}</p><div class="gains">${gains}</div>${bouton("suite", suite, "suite")}` }; },
  fin: () => { const b = bilan(st), t = st.score[0], g = st.gagnant, coop = st.mode === "ensemble";
    const mot = t >= 25 ? "Vous partagez le même cerveau" : t >= 20 ? "Un seul nez pour toute la famille" : t >= 16 ? "Gagné, quel flair !" : t >= 13 ? "Si près du but" : t >= 7 ? "Ça sent le rhume" : "Vous vous connaissez ?";
    const coup = (titre, x) => x ? `<p><small>${titre}, écart de ${virgule(x.ecart)}</small><b>${x.indice ? `« ${h(x.indice)} »` : `${h(lire(x.theme).g)} / ${h(lire(x.theme).d)}`}</b>${x.qui ? `, par ${h(x.qui)}` : ""}</p>` : "";
    const jauges = coop ? "" : `<div><small>Écart moyen, le plus petit est le meilleur</small>${[0, 1].map((e) => { const m = moyenne(st.hist.filter((x) => x.eq === e)); return m === null ? "" : `<div class="jauge e${e}"><span>${nomEq(e).replace("Les ", "")}</span><i style="width:${Math.max(4, Math.min(100, m * 2))}%"></i><span>${(m / 10).toFixed(1).replace(".", ",")}</span></div>`; }).join("")}</div>`;
    return { haut: `<div class="podium">${coop ? ["ail", "oeuf"].map((o) => portrait(o)).join("") : portrait(EQ[g]) + portrait(EQ[1 - g], "perd")}</div><h2 class="centre">${coop ? mot : `${nomEq(g)} ont le meilleur nez !`}</h2><p class="grand centre">${coop ? s(t) : `${st.score[g]} à ${st.score[1 - g]}`}</p>${coop && t < 16 ? `<p class="petit">C'est gagné à 16 points.</p>` : ""}
      <div class="bilan">${jauges}${coup("Le meilleur coup de pif", b.meilleur)}${coup("Le plus gros nez bouché", b.pire)}${b.clair ? `<p><small>Le médium le plus clair</small><b>${h(b.clair[0])}</b>, écart moyen ${(b.clair[1] / 10).toFixed(1).replace(".", ",")}</p>` : ""}</div>`,
      bas: ECRAN ? "" : `${bouton("lance", coop ? "On recommence" : "La revanche !")}${bouton("accueil", "Retour à l'accueil", "second")}` }; },
};
const attente = (t) => `<h2 class="centre">${t}</h2>`;
VUES.liaison = () => ({ scene: 1, haut: `<h1 class="logo">Chouïa</h1>`, bas: codeEcran ? `<p class="indice">Sur le téléphone qui a le jeu, touche « Télé, tablette » et tape ce code</p><p class="code">${codeEcran}</p>` : `<p class="indice">Connexion…</p>` });
VUES.pret = () => ({ scene: 1, haut: `<h1 class="logo">Chouïa</h1>`, bas: `<h2 class="centre">Écran connecté !</h2><p class="indice">Lancez la partie sur le téléphone.</p>` });

// --- affichage
const fr = (t) => t.replace(/ ([?!»…:])/g, "\u00a0$1").replace(/« /g, "«\u00a0"); // jamais de « ? » seul en début de ligne
// Les règles, une image à la fois
function regles(k) {
  const bande = (g, d) => `<div class="theme"><span>${g}</span><span>${d}</span></div>`;
  const R = (a, r) => [100 + Math.sin((a * Math.PI) / 180) * r, 100 - Math.cos((a * Math.PI) / 180) * r].map((n) => n.toFixed(1)).join(" "), part = (a, b, c) => `<path d="M${R(a, 92)}A92 92 0 0 1 ${R(b, 92)}L${R(b, 60)}A60 60 0 0 0 ${R(a, 60)}Z" fill="${c}" stroke="#2A0F1C" stroke-width="3" stroke-linejoin="round"/>`;
  const cadran = (o) => `<svg class="cadran" viewBox="0 0 200 118" aria-hidden="true">${part(-90, 90, o.cache ? "#4A1530" : "#FFF9EC")}${o.cible ? [[-40, -31, "#FFE08A"], [-31, -22, "#FF9E3D"], [-22, -9, "#FFF9EC"], [-9, 0, "#FF9E3D"], [0, 9, "#FFE08A"]].map(([a, b, c]) => part(a, b, c)).join("") + `<text x="78" y="33" font-size="19" font-weight="900" fill="#D8263F" text-anchor="middle">4</text>` : part(-90, -30, "#6CC8F0") + part(-30, 30, "#FFF9EC") + part(30, 90, "#FF9CC0")}
    <circle cx="100" cy="104" r="42" fill="#E8B23C" stroke="#2A0F1C" stroke-width="4"/><circle cx="84" cy="96" r="8" fill="#fff" stroke="#2A0F1C" stroke-width="2"/><circle cx="116" cy="96" r="8" fill="#fff" stroke="#2A0F1C" stroke-width="2"/><circle cx="${84 + o.nez / 14}" cy="95" r="3.500"/><circle cx="${116 + o.nez / 14}" cy="95" r="3.500"/><g transform="rotate(${o.nez} 100 104)"><path d="M91 106L97 22Q100 16 103 22L109 106Q100 116 91 106Z" fill="#E0402F" stroke="#2A0F1C" stroke-width="3" stroke-linejoin="round"/></g></svg>`;
  const pages = [
    ["Deux extrêmes, une cible", bande("Pas grave", "Très grave") + cadran({ cache: 1, cible: 1, nez: 0 }), `<b>Le médium</b> prend le téléphone, choisit un thème, et regarde en secret où se cache <b>la cible</b> entre les deux extrêmes.`],
    ["Un seul indice", bande("Pas grave", "Très grave") + `<div class="parle"><p class="bulle">Mettre des glaçons dans le vin</p>${portrait("tirebouchon")}</div>`, `Il dit <b>une chose</b> qui, pour lui, tombe pile à cet endroit. Ensuite, il se tait et ne fait plus de tête.<br><small>Une idée courte, sans chiffre et sans les mots du thème. Les noms de la famille marchent très bien !</small>`],
    ["Un chouïa à gauche ?", cadran({ nez: -24 }), `Son équipe discute, puis pose <b>le nez</b> là où elle pense que se cache la cible.<br><b>Point bonus</b> : l'autre équipe devine si la cible est plus à gauche ou plus à droite. Elle n'a rien à perdre.`],
    ["Les points", cadran({ cache: 1, cible: 1, nez: -12 }), `<table><tr><td>Écart de 0,1 ou moins</td><td>5</td></tr><tr><td>Jusqu'à 0,3 : plein centre</td><td>4</td></tr><tr><td>Jusqu'à 0,8</td><td>3</td></tr><tr><td>Jusqu'à 1,3</td><td>2</td></tr><tr><td>Bonus de l'autre équipe</td><td>1</td></tr></table>`],
  ];
  k = Math.max(0, Math.min(pages.length - 1, k)); const [t, d, x] = pages[k], bout = k === pages.length - 1, D = $("regles");
  D.innerHTML = fr(`<div class="page"><div class="demo">${d}</div><h2>${t}</h2>${x.startsWith("<table") ? x : `<p>${x}</p>`}</div>${bout ? `<details><summary>Les petits détails</summary><p>Pas de bonus quand l'équipe tombe plein centre. Une équipe en plein centre mais toujours derrière rejoue tout de suite.</p><p><b>Tous ensemble :</b> une seule équipe, sept thèmes, pas de point bonus. Chaque plein centre offre un thème de plus. C'est gagné à 16 points.</p></details>` : ""}
  <div class="pied"><div class="points" aria-label="Page ${k + 1} sur ${pages.length}">${pages.map((_, i) => `<i class="${i === k ? "la" : ""}"></i>`).join("")}</div><div class="duo">${k ? bouton("regles", "Retour", "second", k - 1) : bouton("ferme", "Fermer", "second")}${bout ? bouton("ferme", "Compris") : bouton("regles", "Suivant", "", k + 1)}</div></div>`);
  D.scrollTop = 0; if (!D.open) D.showModal();
}
let vue = "", fini = false;
function affiche() {
  let p = st.phase; if (ECRAN) p = !relie ? "liaison" : p === "accueil" || p === "equipes" ? "pret" : p;
  const cle = `${p}${st.manche || 0}`, neuve = cle !== vue, premiere = !vue; if (neuve) { vue = cle; fini = false; }
  if (p === "vise" && ECRAN && !neuve) { roue.suis(st.nez); return; }
  if (p === "revele" && ECRAN && !neuve) return;
  const v = VUES[p](), app = $("app"); app.className = `${v.scene ? "scene" : ""}`; app.dataset.phase = p;
  $("haut").className = v.cls || ""; $("bas").className = v.scene ? "" : v.cls === "passe" ? "" : ""; $("haut").innerHTML = fr(v.haut); $("bas").innerHTML = fr((v.bas0 || "") + v.bas); if (neuve) { app.classList.remove("entre"); void app.offsetWidth; app.classList.add("entre"); } app.dataset.gain = p === "revele" && fini ? st.res.pts : ""; if (p === "revele" && fini) app.classList.add("fini");
  barre(p === "revele" && !fini ? st.res.avant : st.score);
  if (neuve) {
    scrollTo(0, 0); roue.marche(!!v.scene); veille();
    if (["accueil", "liaison", "pret", "passe", "theme"].includes(p) || (p === "cible" && ECRAN)) { if (roue.mode !== "tourne") { roue.repos(); if (premiere) setTimeout(() => roue.elan(120), 500); } }
    else if (p === "cible") { roue.montre(st.cible); brancheVoir(); }
    else if (p === "vise") roue.joue(st.nez);
    else if (p === "pari") roue.fixe(st.nez);
    else if (p === "revele") roue.revele(st.nez, st.cible, st.res.pts + (st.mode === "ensemble" && st.res.bonus ? 1 : 0), st.res.ecart, premiere).then(() => { if (vue !== cle) return; fini = true; const a = st.res.avant, r = VUES.revele(); $("bas").innerHTML = fr(r.bas); $("app").classList.add("fini"); $("app").dataset.gain = st.res.pts; barre(st.score); st.score.forEach((n, e) => { if (n !== a[e]) { document.querySelectorAll(".eq")[e]?.classList.add("bond"); setTimeout(S.point, 900 + e * 160); } }); });
    else if (p === "fin") S.fin();
  } else if (p === "cible") brancheVoir();
}
function brancheVoir() { // la cible ne se montre que tant que le doigt reste appuyé
  const b = $("voir"); if (!b) return; let vu = false;
  const on = (e) => { e.preventDefault(); try { b.setPointerCapture?.(e.pointerId); } catch {} roue.regarde(true); b.textContent = "Lâche pour cacher"; vu = true; };
  const off = () => { if (!vu) return; roue.regarde(false); b.textContent = "Revoir la cible"; b.classList.add("second"); $("f-indice").hidden = false; $("aide").textContent = "Dis ton indice à voix haute, puis rends le téléphone. L'écrire est facultatif."; };
  b.onpointerdown = on; b.onpointerup = b.onpointercancel = off; b.oncontextmenu = (e) => e.preventDefault();
  b.onkeydown = (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) on(e); }; b.onkeyup = (e) => { if (e.key === " " || e.key === "Enter") off(); };
}
let motT = 0; function mot(t) { $("mot").textContent = t; $("mot").hidden = false; clearTimeout(motT); motT = setTimeout(() => ($("mot").hidden = true), 3200); }

// --- l'écran reste allumé pendant la partie
let verrou = null; async function veille() { if (verrou || !navigator.wakeLock || document.hidden || (!ECRAN && ["accueil", "equipes"].includes(st.phase))) return; try { verrou = await navigator.wakeLock.request("screen"); verrou.addEventListener("release", () => (verrou = null)); } catch {} }
document.addEventListener("visibilitychange", () => { if (document.hidden) { if (garde) sauve(); } else { veille(); tel?.publie(); } });
addEventListener("pagehide", () => garde && sauve());

// --- deuxième écran
if (!ECRAN) tel = telephone({ etat: () => st, geste: gesteEcran, change: (la) => { mot(la ? "Deuxième écran connecté" : "Deuxième écran déconnecté"); if (la && $("lien").open) $("lien").close(); if (st.phase === "accueil") affiche(); } });
async function fenetreLien(erreur = "") {
  const d = $("lien"), adresse = SITE.replace("https://", "") + "tv";
  const corps = (qr) => tel.la ? `<h2>Deuxième écran</h2><p>Il est connecté. Il montre la roue et les scores, et ce téléphone garde les secrets du médium.</p>${bouton("coupe", "Déconnecter", "second")}${bouton("ferme", "Fermer")}`
    : `<h2>Un deuxième écran</h2><p>Il montre la roue et les scores à tout le monde. Ce téléphone garde les secrets du médium.</p><h3>Tablette ou autre téléphone</h3><div class="qr">${qr}<p>Scanne ce carré avec l'appareil photo de l'autre appareil.</p></div><h3>Télé ou ordinateur</h3><p>Ouvre <b>${h(adresse)}</b> dans son navigateur, puis tape ici le code affiché.</p><form class="rang" data-envoi="code"><input id="in-code" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" placeholder="Code" aria-label="Code affiché sur l'autre écran"><button class="btn">Connecter</button></form><p class="erreur" id="err-lien" role="alert">${erreur}</p><button class="lien" data-fait="ferme">Fermer</button>`;
  d.innerHTML = fr(corps("<p>Connexion…</p>")); if (!d.open) d.showModal();
  if (!tel.la) try { const c = await tel.ouvre(), q = d.querySelector(".qr>p"); if (q) q.outerHTML = qrSvg(`${SITE}tv/?r=${c}`, { dark: "#2A0F1C", light: "#FFF9EC", size: 132 }); } catch (e) { console.error(e); const m = $("err-lien"); if (m) m.textContent = "Pas de connexion Internet. Le jeu marche quand même sur ce seul téléphone."; }
}

// --- boutons
const FAIT = {
  mode: (v) => agir({ t: "mode", v }), but: (v) => agir({ t: "option", but: +v }), bascule: (n) => agir({ t: "bascule", n }), enleve: (n) => agir({ t: "enleve", n }), theme: (v) => agir({ t: "theme", i: +v }), pari: (v) => agir({ t: "pari", v: +v }),
  lance: () => { S.generique(); agir({ t: "lance" }); }, regles: (v) => { $("menu").close(); regles(+v || 0); }, lien: () => { $("menu").close(); fenetreLien(); }, ferme: (_, b) => b.closest("dialog").close(),
  son: (_, b) => { regleSon(!sonActif()); if (b.classList.contains("lien")) b.innerHTML = puceSon(); else b.textContent = sonActif() ? "Couper le son" : "Remettre le son"; }, coupe: () => { tel.coupe(); $("lien").close(); },
  menu: () => { $("menu").innerHTML = `<h2>Pause</h2>${bouton("ferme", "Continuer")}${bouton("regles", "Comment on joue ?", "second")}${bouton("lien", tel.la ? "Deuxième écran connecté" : "Connecter un deuxième écran", "second")}${bouton("son", sonActif() ? "Couper le son" : "Remettre le son", "second")}${["passe", "revele"].includes(st.phase) ? "" : bouton("refaire", "Refaire ce tour avec une autre cible", "second")}${bouton("accueil", "Quitter la partie", "second")}`; $("menu").showModal(); },
};
for (const t of ["melange", "medium", "saute", "autres", "valide", "corrige", "suite"]) FAIT[t] = () => agir({ t });
for (const t of ["refaire", "accueil"]) FAIT[t] = () => { $("menu").close(); agir({ t }); };
document.addEventListener("click", (e) => { const b = e.target.closest("[data-fait]"); if (!b || b.disabled) { if (e.target.tagName === "DIALOG") e.target.close(); return; } const f = FAIT[b.dataset.fait]; if (f) { if (!["lance", "valide"].includes(b.dataset.fait)) S.touche(); f(b.dataset.v, b); } });
document.addEventListener("change", (e) => { if (e.target.id === "in-enfants") agir({ t: "option", enfants: e.target.checked }); });
document.addEventListener("submit", async (e) => {
  e.preventDefault(); const t = e.target.dataset.envoi;
  if (t === "ajoute") { const n = $("in-nom").value.trim(); if (n) { const l = st.noms.flat().length; agir({ t: "ajoute", n }); if (st.noms.flat().length === l) mot("Ce prénom est déjà là, ou la table est pleine"); $("in-nom").focus(); } }
  if (t === "indice") { document.activeElement?.blur(); agir({ t: "indice", v: $("in-indice").value }); }
  if (t === "code") { const c = $("in-code").value.trim().toUpperCase(); if (c.length !== 4) { $("err-lien").textContent = "Le code fait quatre lettres."; return; } $("err-lien").textContent = "Connexion…"; try { if (!(await tel.rejoint(c))) $("err-lien").textContent = `Aucun écran n'affiche le code ${c}.`; } catch (x) { console.error(x); $("err-lien").textContent = "Pas de connexion Internet."; } }
});

if (ECRAN) {
  document.title = "Chouïa, deuxième écran"; affiche();
  ecran({ r: (params.get("r") || "").toUpperCase(), code: (c) => { codeEcran = c; vue = ""; affiche(); }, recoit: (e) => { const etait = relie; relie = true; if (st.phase === "vise" && e.phase === "vise" && e.manche === st.manche && roue.occupe) return; st = e; if (!etait) vue = ""; affiche(); } }).then((f) => (envoie = f)).catch((e) => { console.error(e); $("bas").innerHTML = `<p class="indice">Pas de connexion Internet. Recharge la page.</p>`; });
} else { affiche(); if (garde_()) tel.reprend().catch((e) => console.error(e)); }
try { if (location.protocol === "https:") navigator.serviceWorker?.register("sw.js").catch(() => {}); } catch {}
window.__pif = { get st() { return st; }, roue };
