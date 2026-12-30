# 0030 — Un seul écran de lancement, une animation du logo de 3 s

**Statut.** Acceptée le 2026-11-19.

**Contexte.** Deux écrans se suivent à l'ouverture : celui du système, qu'affiche `expo-splash-screen`, puis celui de l'app. S'ils
n'ont pas le même fond ni le même logo, le passage de l'un à l'autre saute aux yeux. Et l'animation du logo doit se voir en entier,
sans jamais retenir la personne si elle ne se charge pas.

**Décision.**

- **Un seul écran pour tous les thèmes** : fond `#F1F6F5`, logo au centre, 3 s à chaque ouverture, puis un fondu vers l'accueil.
- **L'animation est un WebP**, lu par `expo-image`, déjà dans l'app : `assets/splash/launch.webp`, 540 × 960 px, jouée une fois.
- **L'image du système est la première de l'animation, sans ses trois points** (`launch-first.png`), posée au même endroit et à la même
  échelle. Les points indiquent un chargement : immobiles, ils feraient croire que l'app est figée. L'écran natif se retire quand la
  première image de l'animation est affichée, donc sans vide entre les deux.
- **Les 3 s comptent à partir de la première image**, et non du montage : décoder le WebP prend un moment.
- **Rien ne retient la personne.** Si l'animation échoue, ou si sa première image n'arrive pas en 4 s, l'écran part et l'erreur est
  notée.
- **Une seule échelle, 0,5 dp par pixel.** Android 12 ne montre qu'un cercle de 96 dp de rayon ; à cette échelle, le logo y tient
  entier. `imageWidth` vaut le plus grand côté de l'image, car le plugin l'ajuste dans un carré.
- **Mouvements réduits** : l'image reste fixe, et l'écran part après 1,1 s.
- **L'écran est muet** pour les lecteurs d'écran, et ses icônes d'état sont sombres tant qu'il est là.
- **Si le démarrage échoue ou plante**, aucun écran de lancement ne suit : la racine retire elle-même l'écran natif.

Écartés : le GIF, dont les 256 couleurs crénellent les bords ; le MP4, qui demanderait une dépendance native et n'a pas de
transparence ; un logo par thème, qui ramène le saut entre les deux écrans.

**Conséquences.**

- `app.json` donne les valeurs de l'écran natif et `launchAnimation.ts` celles de l'app. Un test lit les deux, et les fichiers, pour
  qu'ils restent d'accord.
- Un changement de l'écran natif ne part qu'avec une nouvelle version installée, jamais par une mise à jour à distance.
