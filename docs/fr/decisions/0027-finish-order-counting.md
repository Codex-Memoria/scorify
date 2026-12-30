# 0027 — Une partie peut être un ordre d'arrivée

**Statut.** Acceptée le 2026-11-18.

**Contexte.** Certains jeux ne se comptent ni en points ni en victoires : la table se classe dans l'ordre où les joueurs
finissent. Enregistrer la place comme un score fausse les titres, qui lisent un écart de 1 comme une partie serrée.

**Décision.**

- La partie est **un seul tour**, où chaque siège marque le nombre de sièges moins sa place : aux places 1, 2, 2 et 4, on marque
  3, 2, 2 et 0. Le plus haut total gagne.
- `finishOrderScores` refuse un ordre incomplet ou qui place un siège deux fois, plutôt que de compter 0 pour un oublié.
- Ce comptage demande deux sièges au moins. Il retire les règles qu'un seul tour ne lit pas : objectif, limite de tours, donneur.
- Les titres qui lisent un écart ou le score d'un tour n'y sont pas attribués (`awardableTitles`).

**Conséquences.** Le classement, les totaux et les statistiques fonctionnent sans cas particulier.
