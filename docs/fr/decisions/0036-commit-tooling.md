# 0036 — L'outillage de commit

**Statut.** Acceptée le 2026-11-20.

**Contexte.** Une faute de format vue seulement en CI oblige à réécrire des commits déjà poussés. Mais un hook lent finit
contourné, et `npm run check` prend trop de temps pour s'exécuter à chaque commit.

**Décision.**

- **commitlint est la seule définition du format**, celui de Conventional Commits. Il s'exécute dans le hook `commit-msg`, et
  en CI sur tous les commits d'une pull request.
- **Le hook `pre-commit` reste rapide** : husky et lint-staged y passent Prettier et Oxlint sur les seuls fichiers indexés.
  ESLint, les types et les tests restent dans `npm run check` et en CI.

**Conséquences.**

- Un message hors format est refusé avant d'entrer dans l'historique.
- Un hook est local : il ne voit pas une modification faite sur github.com. La CI contrôle donc aussi les messages.
- Aucun outil ne prouve que chaque commit compile seul : la CI ne compile que l'état final de la pull request. C'est à l'auteur
  de s'en assurer.
- Écartés :
  - lefthook, dont le paquet exécute un script à l'installation ;
  - des scripts maison, qui ne gèrent pas un fichier indexé en partie : le hook doit voir ce qui sera commité, et laisser le
    reste.
