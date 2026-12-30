# 0011 — La couleur d'un joueur est celle de son avatar

**Statut.** Acceptée le 2026-10-24.

**Contexte.** Une photo de profil est une donnée sensible, et demande des permissions. Une couleur choisie librement laisse deux
joueurs prendre des teintes presque identiques.

**Décision.**

- Le joueur choisit un avatar parmi les 70 de l'app, rangés en 7 familles. Il n'y a ni photo ni choix de couleur.
- Chaque avatar porte une place dans la palette du thème. Chaque famille a un avatar par place, donc toutes les couleurs.
- Une couleur est une place, un entier à partir de 0, jamais un code `#RRGGBB`. Changer de thème change la teinte.
- Dans une partie, `withLiveColors` donne à chaque joueur la place de son avatar, puis `distinctColors` déplace un doublon sur
  la première place qu'aucun siège ne porte. La couleur du siège cercle l'avatar, ce qui distingue deux avatars de même couleur.

**Conséquences.**

- Deux sièges d'une même partie n'ont pas la même couleur tant que la palette suffit.
- Les invités et les équipes, qui n'ont pas d'avatar, montrent leurs initiales sur une place libre.
