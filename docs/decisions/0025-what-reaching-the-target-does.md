# 0025 — Ce que fait l'objectif atteint

**Statut.** Acceptée le 2026-11-17.

**Contexte.** « Le premier à 10 000 gagne » ne dit pas ce que font les autres joueurs. Selon le jeu, ils finissent le tour,
s'arrêtent, ou rejouent une dernière fois, comme à
[Mille Sabords](https://www.regles-du-jeu.net/wp-content/uploads/2026/03/Regles-de-Mille-Sabords.pdf).

**Décision.** La règle `onTarget` a trois valeurs, pour un jeu à saisie libre qui a un objectif :

- **`finishRound`**, la valeur par défaut : la partie s'arrête à la fin du tour.
- **`immediate`** : la partie s'arrête aussitôt, les joueurs suivants ne jouent pas. Pour le calcul, c'est `finishRound` ; seul le
  texte change.
- **`oneMoreRound`** : les joueurs placés avant celui qui atteint l'objectif jouent un dernier tour, ceux qui le suivent ayant
  joué dans le même tour. Si plus personne n'est à l'objectif après ce tour, la partie continue, et le prochain à l'atteindre
  gagne sur-le-champ.

L'ordre de jeu est celui des sièges. La décision se calcule en rejouant les tours (`targetRun`) : aucun état « dernier tour »
n'est stocké.

**Conséquences.**

- Corriger ou annuler un tour remet la partie là où ses tours la mènent.
- Un jeu à calculateur a sa propre fin et ne propose pas ce choix.
