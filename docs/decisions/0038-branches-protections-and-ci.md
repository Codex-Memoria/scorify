# 0038 — Les branches, leurs protections et la CI

**Statut.** Acceptée le 2026-12-27.

**Contexte.** Le dépôt est public : une pull request peut venir d'un inconnu, et son code s'exécute dans la CI. Une version
publiée sur les stores, elle, ne se reprend pas.

**Décision.**

- **`develop` est la branche par défaut. `main` ne reçoit que des versions**, par une pull request de `develop`.
- **Les deux branches sont protégées** : pull request obligatoire, conversations résolues, ni push forcé ni suppression.
- **La CI s'exécute sur chaque pull request** et doit être verte : style, types, tests, code mort et messages de commit. Un
  contrôle de plus refuse une pull request vers `main` qui ne vient pas de `develop`.
- **Une fusion est un merge commit.** Les commits d'une branche restent lisibles un par un, et `git log --first-parent` donne
  la liste des pull requests.
- **La CI ne reçoit aucun secret** et n'a que le droit de lire le code. Chaque action est fixée par l'empreinte de son commit,
  que Dependabot met à jour.

**Conséquences.**

- Les noms des contrôles restent fixes : la protection des branches les nomme.
- L'approbation d'un relecteur n'est pas exigée tant que le projet a un seul mainteneur, qui ne pourrait plus rien fusionner.
- Écarté : fusionner en un seul commit (squash). Une branche porte plusieurs sujets, un par commit, et les perdrait.
