# 0026 — Un total peut avoir un plancher à zéro

**Statut.** Acceptée le 2026-11-17.

**Contexte.** Dans certains jeux, un tour peut retirer des points sans que le total passe sous zéro. Si chaque lecteur additionne
les tours de son côté, le classement, le graphique et la fin de partie finissent par se contredire.

**Décision.**

- La règle `floorAtZero` ramène le total à 0 quand un tour le fait passer dessous. Elle est distincte de `allowNegative`, qui
  autorise un tour négatif.
- **Un seul endroit applique le plancher** : `addToTotal`. `totalsAfter`, `runningTotals` et `totals` en dérivent, et tous les
  lecteurs passent par eux.

**Conséquences.**

- Un total n'est pas toujours la somme de ses tours : 100, puis −300, puis +100 donne 100.
- Les scores d'un tour restent ceux qui ont été saisis : moyenne, meilleur et pire tour les lisent tels quels.
