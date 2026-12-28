# Contribuer à Scorify

Merci de votre aide. Coder n'est qu'une façon de contribuer : signaler un bug, proposer un jeu ou relire une traduction
compte autant. Chacun suit le [code de conduite](CODE_OF_CONDUCT.md), et une faille se signale
[en privé](SECURITY.md).

## Démarrer

Il faut Node.js 24, la version de `.nvmrc` que la CI lit aussi.

```bash
npm ci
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
   [Conventional Commits](https://www.conventionalcommits.org/) : `fix(backup): merge the same players`.
4. **Une pull request vers cette branche**, en français, dit quoi, pourquoi et ce qui a été vérifié. Elle se termine par
   `Closes #N`.
5. **La fusion** se fait en merge commit, une fois la CI verte. `main` ne reçoit que des versions, depuis `preview`.
   [Publier Scorify](docs/RELEASING.md) décrit la suite.

À chaque commit, un hook vérifie le message et met en forme les fichiers modifiés.

## Écrire le code

Lisez [l'architecture](docs/ARCHITECTURE.md) pour savoir où va un fichier, le [guide de style](docs/STYLE.md) pour l'écrire, et
les [décisions](docs/decisions/README.md) pour comprendre un choix.

- Le code, les commentaires et les messages de commit sont en anglais. Les issues, les pull requests et la
  documentation sont en français.
- Un commentaire dit pourquoi, pas quoi.
- Une correction arrive avec le test qui échouait avant elle.
- Une dépendance s'ajoute avec `npx expo install`, qui choisit la version du SDK, et se discute d'abord dans l'issue. Lancez ensuite
  `npm run licences` : la page Licences de l'app doit citer chaque composant.

## Droits

Ne proposez que ce que vous avez le droit de partager. Pour une image, une police, un son ou un texte que vous n'avez
pas créé, donnez son origine et sa licence. Les règles d'un jeu s'expliquent avec vos mots, sans copier celles de
l'éditeur.

Vous gardez les droits sur votre contribution. En la proposant :

- vous la placez sous la licence de Scorify, la [GNU AGPL v3](LICENSE) ou ultérieure ;
- vous autorisez aussi l'association Codex Memoria à la reproduire, à l'adapter et à la distribuer dans Scorify, y compris sur Google
  Play, l'App Store et les autres magasins d'applications, selon leurs conditions.

Cette autorisation est gratuite et non exclusive. Elle vaut pour le monde entier et pour la durée légale des droits d'auteur. Elle existe
parce que les conditions de l'App Store peuvent être jugées incompatibles avec l'AGPL.
