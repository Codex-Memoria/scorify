# Guide de style

Comment le code de Scorify s'écrit, au-delà de ce que Prettier, Oxlint et ESLint vérifient. L'organisation des dossiers est
dans [ARCHITECTURE.md](ARCHITECTURE.md).

## Nommage

| Quoi                | Forme                                     | Exemple                        |
| ------------------- | ----------------------------------------- | ------------------------------ |
| Composant, type     | `PascalCase`, un nom                      | `ScoreSheet`, `GameRound`      |
| Écran               | `PascalCase` terminé par `Screen`         | `PlayerEditScreen`             |
| Hook                | `useX`                                    | `usePlayerEditScreen`          |
| Fonction            | `camelCase`, un verbe                     | `finishGame`, `checkGuestName` |
| Booléen             | `is`, `has`, `can`, `should` en préfixe   | `isFinished`, `canUndo`        |
| Prop d'événement    | `onX` ; le gestionnaire interne `handleX` | `onSubmit`, `handleSubmit`     |
| Fabrique            | `createX`                                 | `createGamesService`           |
| Constante de module | `SCREAMING_CASE` si elle est figée        | `MAX_MISSES`                   |
| Fichier             | le nom de ce qu'il exporte                | `ScoreSheet.tsx`, `newId.ts`   |

- Un nom dit ce que la chose **est** ou **fait**, jamais comment elle est rangée : pas de `data`, `info`, `manager` ni
  `helper` seuls. Un **dossier** `utils/` existe
  ([décision 0009](decisions/0009-feature-folders-and-store-slices.md)) ; un **fichier** `utils.ts` ou `helpers.ts`, non.
- Pas d'abréviation hors des usages universels (`id`, `url`, `max`). Une unité fait partie du nom : `durationMs`, `sizePt`.
- Un même concept garde le même mot partout, celui du [vocabulaire](ARCHITECTURE.md#vocabulaire).

## Fonctions

- **Une fonction, une responsabilité.** Si son nom demande un « et », elle se découpe.
- **Courte** : au-delà d'une trentaine de lignes, elle cache presque toujours une fonction à extraire. Dans les vues et
  `ui/`, ESLint refuse plus de 50 lignes, lignes vides non comptées.
- **Retours anticipés** plutôt que des `if` imbriqués.
- **Trois paramètres au plus** ; au-delà, un objet nommé. Pas de booléen qui change le comportement (`save(game, true)`) :
  deux fonctions, ou une option nommée.
- **Entrées en lecture seule** (`readonly`, `Readonly<>`), types de retour explicites sur tout export.
- **Pure dès que possible** : une décision métier ne lit ni horloge, ni store, ni base ; elle reçoit ce dont elle a besoin.

```ts
// Avoid: three roles, and a flag that changes what the function does
function handle(game: Game, save: boolean) { … }

// Aim for: a pure decision, which the games service chains
export function finishGame(game: Readonly<Game>, endReason: EndReason, endedAtMs: number): FinishedGame { … }
```

## Composants

- Un composant exporté par fichier ; ses petits composants privés vont en bas du fichier.
- Props typées par `XProps`, déstructurées dans la signature, en lecture seule.
- Un écran assemble, son hook `useXScreen()` décide ([décision 0007](decisions/0007-screen-composition.md)).
- Un composant qui ne reçoit que des props se teste et se réutilise : c'est la forme par défaut.

## Services et store

- Un service expose des **cas d'usage** nommés par l'intention de l'utilisateur : `games.start`, `games.submitRound`. Il ne
  renvoie pas de texte affiché.
- Le store ne contient que l'état et des setters synchrones ([décision 0008](decisions/0008-services.md)). Une vue le lit par
  un sélecteur nommé, jamais par `getState()`.

## Types

- `interface` pour la forme d'un objet, `type` pour une union, un alias ou un type dérivé.
- Unions littérales dérivées des données (`(typeof CATEGORIES)[number]`) plutôt que des `enum`.
- Ni `any`, ni `!`, ni cast pour faire taire le compilateur : on resserre le type par une garde ou un retour anticipé. Une
  erreur attrapée est `unknown`.
- Les entités sont **en lecture seule** : on construit un nouvel objet au lieu d'en modifier un.
- Un identifiant est **typé par entité** (`PlayerId`, `GameId`). Une chaîne le devient une seule fois, là où elle entre dans
  l'app.
- **Où vit un type** : avec le module qui le possède. Un contrat est en tête de son module, une entité dans le `types.ts` de
  son domaine, un port dans `services/ports.ts`. Pas de `types.ts` à la racine.

## Organisation d'un fichier

Un fichier se lit de haut en bas, du contrat au détail :

1. les imports ;
2. les types exportés, puis les types privés ;
3. les constantes ;
4. l'export principal, qui donne son nom au fichier ;
5. les fonctions et composants privés, dans l'ordre où l'export principal les appelle.

Les imports entre dossiers passent par l'alias `@/` ; `../` est refusé. Il n'y a pas de fichier baril qui ne ferait que
réexporter ([décision 0006](decisions/0006-feature-layout.md)).

## Textes affichés

- L'app tutoie le joueur dans toutes les langues (« Réessaie », « tes jeux »). Les règles d'un jeu s'adressent à la table, au
  pluriel (« Comptez vos cartes »).
- Chaque langue a ses guillemets : « » en français, espagnol, italien et portugais, “…” en anglais, „…” en allemand,
  néerlandais et polonais.

## Commentaires

- Le code, les commentaires et les commits sont en anglais ; la documentation est en français. Les pages destinées au public existent
  aussi en anglais, dans `docs/en/` : une page change dans les deux langues à la fois.
- **Tout export a un commentaire TSDoc** d'une phrase, au présent, qui dit ce que l'élément fait ou représente.
- `@param nom - rôle` seulement quand le nom ne suffit pas, `@returns` quand le résultat n'est pas évident, `@throws` pour
  une erreur métier. Jamais de type répété : TypeScript le porte.
- Un commentaire dans le code explique un **pourquoi** concret (une limite d'Android, une règle du jeu, une mesure), en une
  ou deux lignes. Il ne raconte ni l'historique, ni le code qu'il précède.
- Un choix qui engage plusieurs modules se documente dans une décision et se cite par son numéro : `decision 0008`.

## Tests

La stratégie est dans la [décision 0037](decisions/0037-test-strategy-and-thresholds.md).

- **Un test vérifie un comportement**, nommé au présent sans « should » : `it('ranks tied seats at the same place')`.
- **Préparer, agir, vérifier**, séparés par une ligne vide ; une seule action par test.
- **Des faux plutôt que des mocks** : un port est remplacé par un objet simple, et on vérifie le résultat, pas les appels.
  `jest.mock` est réservé aux modules natifs.
- Un écran se teste comme un utilisateur le voit, par rôle et par libellé (`getByRole('button', { name: … })`).
- **Déterministe** : horloge injectée, aucun `sleep`, aucun ordre entre les tests.
- Une correction arrive avec un test qui échouait avant elle : celui du comportement touché, complété, ou un nouveau si rien ne le
  couvrait.
