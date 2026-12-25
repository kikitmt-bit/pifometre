# Chouïa

(Le jeu s'appelait Le Pifomètre jusqu'au 24/12/2026 : le dépôt, l'adresse et l'identifiant interne `pifometre` n'ont pas changé.)

Jeu d'ambiance en famille sur un seul téléphone, dans l'esprit de « Longueur d'Ondes » : deux extrêmes, une cible cachée, un indice, une roue à régler au chouïa près.
Adresse : https://kikitmt-bit.github.io/pifometre/ ; deuxième écran (télé, tablette, téléphone) : `/tv`.

## Fichiers
- `js/moteur.js` : les règles, sans écran. Positions en dixièmes, de 0 à 100. `visible()` retire la cible de ce qui part vers le deuxième écran.
- `js/themes.js` : les paires. Règle d'or en tête du fichier. `*` = piquant, retiré par « Avec des enfants ».
- `js/roue.js` : la roue, le plateau et toute l'animation. `js/persos.js` : les visages (paupières, regards). `js/folie.js` : la seconde et demie de fête d'un plein centre. `js/son.js` : les bruits.
- `js/journal.js` : les dépêches du flash info. Pour en ajouter une, copier une ligne.
- `img/` : les photos des sculptures ; `js/plan.js` dit où elles se posent. Les sculptures sont dans `tools/atelier/scenes.js`, photographiées par `tools/atelier/photos.py` (mode d'emploi en tête du fichier). Après avoir refait une image, changer le numéro `pifometre-images-1` dans `sw.js`.
- `js/main.js` : les écrans. `js/lien.js` : le deuxième écran. `js/net.js`, `js/localnet.js`, `js/qr.js`, `js/firebase-config.js` : repris de Pile Pareil.
- `tests/test.py` : `python tests/test.py` (trois navigateurs à la fois, `ENSEMBLE=2` devant si le PC est occupé). `tools/images.py` : icônes et image de partage.

## Ambiance
Téléchat version japonaise : une émission très sérieuse où des objets de cuisine à visage humain regardent en silence. Tout le monde vouvoie, personne ne s'étonne, les paupières sont lentes. Un plein centre déclenche une fête d'une seconde et demie dont personne ne reparle. Pendant que l'équipe cherche, aucune phrase à l'écran ne doit ressembler à un indice. Deux équipes sont tirées au sort parmi huit à chaque partie (`EQUIPES` dans `js/moteur.js`), le vainqueur reçoit un lot (`LOTS`).

## Points
Écart 0,1 : 5 ; 0,3 : 4 ; 0,8 : 3 ; 1,3 : 2. Pari de l'autre équipe : 1, sauf plein centre (4 ou 5). L'accueil demande « 2, 3, ou 4 et plus » : à 2 ou 3 on joue toujours tous ensemble (à deux équipes de un, celui qui cherche ferait gagner l'autre). En équipes, les prénoms sont facultatifs mais c'est deux par équipe au moins, ou aucun (`manque` dans `js/moteur.js`). L'équipe qui commence en second part avec 1 point. Plein centre et toujours derrière : on rejoue. Égalité à la fin : un tour de plus chacun. Tous ensemble : 7 thèmes, plein centre à 3 points (4 au poil) plus un thème, gagné à 16.

## Réseau
Le téléphone garde la partie (localStorage) et applique les règles ; l'autre écran affiche et envoie ses gestes. La clé Firebase n'est acceptée que depuis l'adresse en ligne : en local, utiliser `?local=tel` et `?ecran&local=tele`.
