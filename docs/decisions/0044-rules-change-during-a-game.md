# 0044 — Les règles d'une partie se changent tant qu'elles ne faussent rien

**Statut.** Acceptée le 2026-12-25.

**Contexte.** Un objectif mal réglé, vu après trois tours, obligeait à tout ressaisir dans une nouvelle partie. Mais changer la façon
de compter modifierait des scores déjà annoncés.

**Décision.** Une seule fonction dit ce qui peut encore changer, `rulesOpeningOf` :

- **Avant le premier tour** : tout.
- **Ensuite** : seulement ce qui dit quand la partie s'arrête, l'objectif et la limite de tours.
- **Au Mölkky et aux fléchettes**, l'objectif se fixe au premier tour, car chaque tour se compte contre lui.
- **Une partie terminée** ne change plus.

**Conséquences.**

- Le changement ne touche ni le jeu enregistré ni une autre partie.
- Si le nouvel objectif est déjà dépassé, la partie se termine. Aucun tour n'est supprimé.
- Écarté : recompter les tours joués avec les nouvelles règles.
