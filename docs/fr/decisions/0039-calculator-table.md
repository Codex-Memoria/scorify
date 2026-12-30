# 0039 — Une table dit ce qu'est chaque calculateur

**Statut.** Acceptée le 2026-12-19.

**Contexte.** Quand chaque écran compare lui-même le nom du calculateur, en ajouter un demande de retrouver toutes ces
comparaisons, et rien ne signale un oubli.

**Décision.**

- `CALCULATORS` donne les traits de chaque calculateur : sa feuille de saisie, le nom de ses tours, ce qu'il permet de régler, ce
  qui désigne le vainqueur. Un calculateur sans ligne ne compile pas. La table ne contient que des données.
- Les fonctions propres à un calculateur (rejouer les tours, terminer la partie) restent près de leur code, dans des tables que le
  compilateur oblige aussi à compléter.
- **Un jeu ne garde pas une règle que son calculateur ne lit pas** : `applicableRules` la retire, à l'écriture comme à la lecture.
  On normalise plutôt que de refuser, car la règle n'a aucun effet.
- **La fin peut désigner le vainqueur** au lieu des totaux : au Mölkky, le dernier joueur en jeu gagne même avec moins de points
  que les éliminés. Le classement le place alors en tête.

**Conséquences.** Un nouveau champ de `Rules` ne compile pas tant que `applicableRules` ne dit pas quand le garder, et un test
compare cette réponse à la liste des calculateurs qui le lisent.
