# 0015 — Un seul accueil pour tous les thèmes

**Statut.** Acceptée le 2026-11-09. Complète les décisions 0014 et 0016.

**Contexte.**

- L'accueil est l'écran où la taille du texte coûte le plus : un grand titre, deux tuiles et la partie en cours doivent tenir
  au-dessus de la barre d'onglets.
- Une mise en page par thème multiplie ces cas. Un accueil fait de cartes inclinées ou de tuiles à sous-titre coupait des mots
  dès que le texte grandissait.

**Décision.**

- **Une seule mise en page**, dans cet ordre : le logo et le bouton Paramètres, les messages à lire, le titre, deux tuiles de
  départ, la partie en cours, la revanche et les dernières parties. Un thème n'en change que les couleurs, la police, les
  arrondis, l'emblème du logo et les scènes des tuiles.
- **Le logo est l'emblème du thème suivi du nom de l'app.** L'emblème est une image, ou le symbole de Scorify dans les couleurs du
  thème. Il est haut de 1,2 fois la taille des lettres et garde ses proportions. Le nom ne grandit pas avec le texte du téléphone.
- **Les deux tuiles sont carrées et côte à côte.** Au palier `largest`, elles s'empilent sur toute la largeur, chacune haute de
  0,55 fois sa largeur : les deux restent au-dessus des onglets sur un écran de 360 × 740 dp.
- **Chaque tuile montre une scène au-dessus de son titre.** Le titre reste sur le fond uni, donc lisible. La scène s'arrête au-dessus de
  lui : elle rétrécit quand le texte grandit, et disparaît s'il ne reste plus de place.
- **Le titre d'une tuile rétrécit, il ne coupe jamais un mot.** Il garde les lignes écrites dans le dictionnaire, ou tient sur une
  seule quand la tuile est empilée.
- **Une tuile se détache de la page d'au moins 3:1**, par son fond ou par un liseré. Dès qu'un des deux fonds est trop proche de la
  page, les deux tuiles ont le même liseré (`startTileEdge`). Sinon, un liseré plus fin de la couleur du fond entoure la
  scène, qui peut se confondre avec la page.
- **Le bouton Paramètres porte son mot tant que la rangée le permet**, puis se réduit à son icône. Il garde toujours son nom pour un
  lecteur d'écran.
- **Le thème se choisit dans les réglages**, pas sur l'accueil : deux boutons ne tiennent pas à côté du logo à 360 dp.

Écarté : le titre de l'accueil réduit à une ligne en grand texte. Il ne tenait que dans la moitié des langues et des polices.

**Conséquences.**

- Un nouveau thème fournit son emblème, ou une palette pour le symbole, et deux scènes de 1152 × 576 pixels. Le compilateur refuse un
  thème incomplet.
- Le test de contraste couvre chaque paire de couleurs de l'accueil dans chaque thème.
