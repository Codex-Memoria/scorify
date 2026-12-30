# Développer Scorify

**Français** · [English](../en/DEVELOPMENT.md)

[![CI](https://github.com/Codex-Memoria/scorify/actions/workflows/ci.yml/badge.svg?branch=develop)](https://github.com/Codex-Memoria/scorify/actions/workflows/ci.yml)

Pour l'équipe, et pour qui veut compiler l'app, lire son code ou le réutiliser. Le code est écrit par l'équipe, et nous ne cherchons pas
de développeurs : [Contribuer à Scorify](../../CONTRIBUTING.md) dit comment aider autrement.

## En bref

[Expo](https://expo.dev) et [React Native](https://reactnative.dev), en TypeScript strict, avec SQLite pour les parties et Zustand pour
l'état de l'app.

```mermaid
flowchart LR
  ecrans["Écrans<br><i>features, ui</i>"] --> services["Cas d'usage<br><i>services</i>"]
  services --> domaine["Règles des jeux<br><i>domain</i>"]
  services --> etat["État<br><i>store</i>"]
  telephone["Téléphone<br><i>platform</i>"] -. réalise les ports .-> services
```

- **Les règles sont des fonctions pures.** Elles ne connaissent ni l'écran, ni la base, ni le téléphone.
- **Les couches sont contrôlées.** ESLint refuse un import dans le mauvais sens.
- **Les tests couvrent au moins 97 % du code**, et la CI refuse de descendre plus bas.
- **Chaque choix est expliqué** dans une décision courte.

| Pour…                                   | Lisez                                   |
| --------------------------------------- | --------------------------------------- |
| Trouver où va un fichier                | [L'architecture](ARCHITECTURE.md)       |
| Écrire du code qui ressemble au reste   | [Le guide de style](STYLE.md)           |
| Comprendre un choix                     | [Les décisions](decisions/README.md)    |
| Savoir ce qui reste à rendre accessible | [L'accessibilité](ACCESSIBILITY.md)     |
| Publier une version                     | [Le guide de publication](RELEASING.md) |

## Démarrer

Il faut Node.js 24, la version de `.nvmrc` que la CI lit aussi, et de quoi compiler une app
[Android](https://docs.expo.dev/workflow/android-studio-emulator/) ou [iOS](https://docs.expo.dev/workflow/ios-simulator/).

```bash
git clone https://github.com/Codex-Memoria/scorify.git
cd scorify
npm ci
npm run android   # ou : npm run ios
```

Avant de proposer un changement :

```bash
npm run check
```

`npm run check` lance tout ce que la CI vérifie, sauf les messages de commit.

Une pull request de performance cite les temps de `npm run bench` avant et après.

| Commande                | Rôle                                               |
| ----------------------- | -------------------------------------------------- |
| `npm start`             | Serveur de développement Expo                      |
| `npm run android`       | Compile l'app et l'ouvre sur Android               |
| `npm run ios`           | Compile l'app et l'ouvre sur iOS (sur un Mac)      |
| `npm run lint`          | Oxlint, ESLint, puis le contrôle du React Compiler |
| `npm run format`        | Met en forme avec Prettier                         |
| `npm run typecheck`     | TypeScript strict                                  |
| `npm test`              | Tests Jest                                         |
| `npm run test:coverage` | Tests avec les seuils de couverture                |
| `npm run deadcode`      | Fichiers, exports et dépendances inutilisés        |
| `npm run bench`         | Temps de calcul sur 500 puis 1 000 parties         |
| `npm run licences`      | Liste des licences montrée dans l'app              |
| `npm run doctor`        | Cohérence des dépendances avec le SDK Expo         |

## De l'issue à la fusion

1. **Une issue** décrit le besoin ou le problème. Pour un changement important, attendez l'accord d'un mainteneur sur
   l'approche.
2. **Une branche** part de `develop`, ou de `preview` pour corriger la version en bêta.
3. **De petits commits**, un sujet par commit, qui compilent chacun seul. Le message est en anglais, au format
   [Conventional Commits](https://www.conventionalcommits.org/) : `fix(backup): merge the same players`. Le type décide du numéro de la
   version suivante ([décision 0050](decisions/0050-versions-from-commits.md)) : `feat` pour une nouveauté que les gens voient, `fix`
   pour une correction, `!` après le type s'ils y perdent quelque chose.
4. **Une pull request vers cette branche**, en français, dit quoi, pourquoi et ce qui a été vérifié. Elle se termine par
   `Closes #N`. Son titre paraît dans les notes de version : pour un `feat` ou un `fix`, écrivez-le pour les gens qui jouent.
5. **La fusion** se fait en merge commit, une fois la CI verte. `main` ne reçoit que des versions, depuis `preview`.
   [Publier Scorify](RELEASING.md) décrit la suite.

À chaque commit, un hook vérifie le message et met en forme les fichiers modifiés.

## Écrire le code

Lisez [l'architecture](ARCHITECTURE.md) pour savoir où va un fichier, le [guide de style](STYLE.md) pour l'écrire, et
les [décisions](decisions/README.md) pour comprendre un choix.

- Le code, les commentaires et les messages de commit sont en anglais. Les pull requests et la documentation sont
  en français ; une issue s'écrit en français ou en anglais.
- Un commentaire dit pourquoi, pas quoi.
- Une correction arrive avec un test qui échouait avant elle : celui du comportement touché, complété, ou un nouveau si rien ne le
  couvrait.
- Une dépendance s'ajoute avec `npx expo install`, qui choisit la version du SDK, et se discute d'abord dans l'issue. Lancez ensuite
  `npm run licences` : la page Licences de l'app doit citer chaque composant.

## Droits

Ne proposez que ce que vous avez le droit de partager. Pour une image, une police, un son ou un texte que vous n'avez
pas créé, donnez son origine et sa licence. Les règles d'un jeu s'expliquent avec vos mots, sans copier celles de
l'éditeur.
