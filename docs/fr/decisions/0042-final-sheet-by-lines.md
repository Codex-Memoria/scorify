# 0042 — Une feuille de fin par lignes

**Statut.** Acceptée le 2026-12-23.

**Contexte.** Un jeu compté à la fin a souvent une feuille à plusieurs lignes : arbres, montagnes, science. Ne saisir que le total
oblige à additionner de tête, et une erreur ne se voit pas.

**Décision.**

- **Les lignes sont une règle du jeu**, `Rules.sheetLines`, pour les jeux comptés à la fin. Une ligne a un identifiant stable, un
  nom si le joueur l'a écrite, et peut se retrancher du total.
- **Sans nom, l'identifiant est une clé de traduction** : la ligne suit la langue de l'app.
- **Une ligne peut avoir plusieurs cases**, une par carte par exemple. La première garde l'identifiant de la ligne, les suivantes
  sont `id#2`, `id#3`. Une feuille a 20 cases au plus.
- **Une ligne peut compter des choses au lieu de points** (`pointsEach`) : on tape combien il y en a, et l'app multiplie. Les nobles de
  Splendor valent 3 points chacun. La manche garde le nombre tapé, et la feuille écrit toujours le calcul sous le nom de la ligne.
- **Sur un jeu enregistré, absent et vide diffèrent** : sans la clé, il suit la feuille du catalogue ; avec une liste vide, le
  joueur a choisi de ne saisir qu'un total.
- **La manche garde la saisie**, case par case (`GameRound.sheet`), et les scores ne se calculent que depuis elle. Saisir un total à
  la main retire le détail.

**Conséquences.** Le classement, les titres et les statistiques ne lisent que les scores : rien ne change pour eux.
