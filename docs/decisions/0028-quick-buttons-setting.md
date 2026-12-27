# 0028 — Les boutons rapides sont un réglage du jeu, à part du pas

**Statut.** Acceptée le 2026-11-18.

**Contexte.** Sous un score, une barre peut proposer cinq et dix fois le pas. Elle sert quand un score se construit par paquets
pendant le tour, comme à Mille Sabords. Elle gêne quand les joueurs additionnent leurs points puis tapent le total, ce que font
presque tous les jeux.

**Décision.**

- `Rules.quickButtons` dit si la barre s'affiche, rien d'autre. Ses montants restent des multiples du pas.
- Par défaut, la barre s'affiche dès que le pas dépasse 1 (`hasQuickButtonsByDefault`). Le catalogue fixe la valeur jeu par jeu.
- **Manille fait exception** : la barre est sa seule saisie en mode « Total ». Elle s'affiche toujours, et l'éditeur n'offre pas
  le réglage.

**Conséquences.** Changer le pas d'un jeu change aussi la barre, sauf si le joueur a choisi l'inverse du défaut.
