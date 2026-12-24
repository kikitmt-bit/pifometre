# Chouïa

(Le jeu s'appelait Le Pifomètre jusqu'au 24/12/2026 : le dépôt, l'adresse et l'identifiant interne `pifometre` n'ont pas changé.)

Jeu d'ambiance en famille sur un seul téléphone, dans l'esprit de « Longueur d'Ondes » : deux extrêmes, une cible cachée, un indice, une roue à régler au chouïa près.
Adresse : https://kikitmt-bit.github.io/pifometre/ ; deuxième écran (télé, tablette, téléphone) : `/tv`.

## Fichiers
- `js/moteur.js` : les règles, sans écran. Positions en dixièmes, de 0 à 100. `visible()` retire la cible de ce qui part vers le deuxième écran.
- `js/themes.js` : les paires. Règle d'or en tête du fichier. `*` = piquant, retiré par « Avec des enfants ».
- `js/roue.js` : la roue, le plateau et toute l'animation. `js/objets.js` : les ustensiles à visage. `js/son.js` : les bruits.
- `js/main.js` : les écrans. `js/lien.js` : le deuxième écran. `js/net.js`, `js/localnet.js`, `js/qr.js`, `js/firebase-config.js` : repris de Pile Pareil.
- `tests/test.py` : `python tests/test.py` (trois navigateurs à la fois, `ENSEMBLE=2` devant si le PC est occupé). `tools/images.py` : icônes et image de partage.

## Points
Écart 0,1 : 5 ; 0,3 : 4 ; 0,8 : 3 ; 1,3 : 2. Pari de l'autre équipe : 1, sauf plein centre (4 ou 5). L'équipe qui commence en second part avec 1 point. Plein centre et toujours derrière : on rejoue. Égalité à la fin : un tour de plus chacun. Tous ensemble : 7 thèmes, plein centre à 3 points (4 au poil) plus un thème, gagné à 16.

## Réseau
Le téléphone garde la partie (localStorage) et applique les règles ; l'autre écran affiche et envoie ses gestes. La clé Firebase n'est acceptée que depuis l'adresse en ligne : en local, utiliser `?local=tel` et `?ecran&local=tele`.
