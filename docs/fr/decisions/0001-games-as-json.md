# 0001 — Une partie est stockée entière, avec une copie de ses règles

**Statut.** Acceptée le 2026-09-27.

**Contexte.** Une partie se lit et s'écrit toujours d'un bloc : l'écran de jeu, la fin, l'historique et les statistiques en ont
besoin entière. Une partie terminée ne doit plus changer, même si l'on modifie ensuite le jeu dont elle vient.

**Décision.**

- Une partie (`Game`) est stockée en JSON : ses sièges, ses tours et `rulesSnapshot`, la copie des règles prise au lancement.
- Les jeux enregistrés sont stockés de la même façon.

**Conséquences.**

- Modifier un jeu enregistré ne touche aucune partie. Une partie en cours change ses propres règles dans les limites de la
  [décision 0044](0044-rules-change-during-a-game.md).
- Rien ne garantit la forme de ce JSON : tout ce qui est relu passe par `domain/decode/`
  ([décision 0034](0034-older-version-newer-data.md)).
