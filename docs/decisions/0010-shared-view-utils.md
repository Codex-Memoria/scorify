# 0010 — Les fonctions pures de présentation partagées vivent dans `utils/`

**Statut.** Acceptée le 2026-10-22. Complète les décisions 0008 et 0009.

**Contexte.** Une fonctionnalité range ses fonctions pures de présentation dans son `utils/`. Quand une deuxième en a besoin,
elles descendent à la racine, où ni `components/` ni `hooks/` ne leur conviennent.

**Décision.**

- La racine reprend les rôles d'une fonctionnalité : `components/`, `hooks/` et `utils/`.
- `utils/` se place sous les vues. Il n'importe que `theme`, `i18n`, `catalog`, `domain` et `lib`.
- Une règle de jeu reste dans `domain/` ; une fonction sans métier ni texte affiché reste dans `lib/`.

**Conséquences.**

- `components/` ne contient que des composants.
- `utils/` est un dossier, jamais un fichier fourre-tout : chaque fichier porte le nom de ce qu'il exporte.
