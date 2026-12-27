# 0006 — Le code se range par fonctionnalité

**Statut.** Acceptée le 2026-10-19.

**Contexte.**

- Rangé par nature technique, un jeu à règles propres comme le Tarot se disperse : fiche, calculateur, saisie, écran,
  textes, tests. Le modifier demande de connaître tous ces endroits.
- Un dossier sans rôle précis (`support/`, `common/`) finit par tout accueillir.

**Décision.**

- `features/` a un dossier par fonctionnalité, React compris. Le reste de `src/` est partagé, un dossier par rôle. La carte
  est dans [ARCHITECTURE.md](../ARCHITECTURE.md#carte-du-code).
- **Une fonctionnalité n'en importe jamais une autre.** Ce que deux fonctionnalités partagent descend à la racine ; elles se
  composent dans `app/`.
- `app/` ne contient que des routes : chaque fichier rend l'écran d'une fonctionnalité.
- Un jeu à règles propres a son calculateur dans `domain/rulesets/<jeu>/` et sa saisie dans `features/round-entry/<jeu>/`.
- Les imports entre dossiers passent par l'alias `@/`. Pas de fichier baril : on importe depuis le fichier qui définit le nom.
- Les tests vivent dans un `__tests__/` à côté du code qu'ils couvrent. `src/test/` garde les faux partagés, et
  `src/__tests__/` les règles qui portent sur tout le dépôt.
- Les dictionnaires restent un fichier par langue : c'est ce que lisent les outils de traduction.

**Conséquences.**

- Ajouter un jeu à règles propres touche quatre endroits connus : la fiche, le calculateur, la saisie et la route.
- Un test d'écran vit à côté de son écran, ce que le routeur interdit dans `app/`.
- ESLint refuse un import entre deux fonctionnalités et un chemin en `../`. Une nouvelle fonctionnalité s'ajoute à la liste
  de `eslint.layers.js` ; sans cela, elle ne peut pas importer ses propres dossiers.
