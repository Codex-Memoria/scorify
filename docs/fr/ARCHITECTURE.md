# Architecture

La carte de Scorify pour qui reprend le code : ce que fait chaque dossier, ce qu'il ne fait jamais, et les règles qui
traversent tout le reste. Le pourquoi d'un choix se lit dans les [décisions](decisions/README.md), la façon d'écrire dans
le [guide de style](STYLE.md), l'installation dans [DEVELOPMENT.md](DEVELOPMENT.md).

> Le code arrive par lots ([issues](https://github.com/Codex-Memoria/scorify/issues)). Cette page décrit l'ensemble : un
> dossier de la carte peut ne pas encore exister. Chaque lot complète la page avec ce qu'il apporte.

## Vue d'ensemble

Scorify compte les points des jeux de société. C'est une application Expo (React Native) pour Android et iOS, qui
fonctionne **sans compte et hors ligne** : joueurs, jeux et parties vivent dans une base SQLite sur le téléphone, les
réglages dans un stockage clé-valeur à côté.

Le trajet d'un appui, par exemple valider un tour :

```mermaid
sequenceDiagram
  participant V as Écran
  participant H as Hook d'écran
  participant S as Service games
  participant D as Domaine
  participant P as Port (SQLite)
  participant St as Store
  V->>H: appui sur « Valider »
  H->>S: submitRound(gameId, scores)
  S->>D: règles pures : tour, fin de partie, titres
  S->>P: écrit la partie
  S->>St: putGame(partie)
  St-->>V: le sélecteur relit, l'écran se redessine
```

L'écran ne décide rien, le service ne dessine rien, le domaine ne connaît ni l'écran ni la base.

## Vocabulaire

Quelques mots ont plusieurs sens dans la vie courante. Le code en garde un seul par chose.

| Mot                   | Dans le code   | Ce que c'est                                                                                                       |
| --------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------ |
| **Partie**            | `Game`         | Une partie jouée, en cours (`RunningGame`) ou terminée (`FinishedGame`). Route `/game/[id]`.                       |
| **Jeu enregistré**    | `GameTemplate` | Un nom et des règles, que chaque nouvelle partie copie. Route `/games/[id]`, à une lettre de celle d'une partie.   |
| **Jeu du catalogue**  | `CatalogGame`  | Une fiche livrée avec l'app.                                                                                       |
| **Joueur**            | `Player`       | Une personne enregistrée.                                                                                          |
| **Siège**             | `Participant`  | Ce qui marque dans une partie : un joueur, un invité ou une équipe. Quatre joueurs en équipes font deux sièges.    |
| **Tour**              | `GameRound`    | Ce que l'on saisit en une fois. L'écran le nomme comme le jeu : mène, manche, donne, match.                        |
| **Calculateur**       | `Calculator`   | Les règles de comptage d'un jeu.                                                                                   |
| **Feuille de saisie** | `EntrySheet`   | L'écran qui saisit un tour. Plusieurs calculateurs peuvent partager la même.                                       |
| **Comptage**          | `Counting`     | En points, en victoires ou en ordre d'arrivée.                                                                     |
| **Final**             | `finalScoring` | Un jeu compté une seule fois, à la fin. À ne pas confondre avec le dernier tour que déclenche un objectif atteint. |
| **Visite**            | `tour`         | La visite guidée. Dans le code, `tour` ne désigne jamais un tour de jeu, qui est un `round`.                       |
| **Préférence**        | `Preference`   | Un choix de l'utilisateur, rangé à l'écran sous « Paramètres ».                                                    |
| **Partie « live »**   | `useLiveGame`  | Une partie avec les couleurs actuelles de ses joueurs, qu'elle soit en cours ou terminée.                          |

## Carte du code

**La racine est partagée, `features/` est spécifique.** Un fichier naît dans la fonctionnalité qui en a besoin ; quand une
deuxième en a besoin, il descend à la racine. Une fonctionnalité n'en importe jamais une autre
([décision 0006](decisions/0006-feature-layout.md)).

```text
src/
├── app/             routes Expo Router : une ligne par écran, plus les _layout.tsx
├── features/        home, play, round-entry, new-game, players, library, history, settings, tour
│   └── <x>/         screens/  components/  hooks/  utils/  __tests__/
├── components/      composants métier partagés
├── hooks/           hooks partagés
├── utils/           fonctions pures de présentation partagées
├── services/        cas d'usage, un service par ensemble métier ; ports.ts
├── store/           l'état de l'app (Zustand) : tranches et sélecteurs
├── domain/          règles pures : parties, calculateurs, titres, statistiques, sauvegardes
├── platform/        accès au téléphone : SQLite, fichiers, partage, vibrations, son des touches, journal
├── catalog/         les jeux du catalogue et leurs fiches traduites
├── ui/              design system, sans métier
├── theme/           thèmes, échelles et polices
├── i18n/            un dictionnaire par langue
├── lib/             utilitaires purs génériques
├── test/            faux et outils de test partagés
├── bench/           mesures de ce qui grandit avec l'historique (npm run bench)
├── __tests__/       les règles de ce document, devenues tests
└── composition.ts   racine de composition
```

- **`app/`** : un fichier par route, qui rend l'écran de sa fonctionnalité. Les `_layout.tsx` montent les fournisseurs et
  la navigation. Aucune logique métier. L'écran de démarrage natif passe la main à l'animation de lancement
  ([décision 0030](decisions/0030-one-launch-screen.md)).
- **`features/<x>/`** : les écrans, leurs hooks, leurs composants privés et leurs fonctions pures
  ([décision 0009](decisions/0009-feature-folders-and-store-slices.md)). La saisie d'un jeu à règles propres a son
  sous-dossier dans `round-entry/`.
- **`components/`, `hooks/`, `utils/`** : ce que plusieurs fonctionnalités partagent et qui connaît le métier
  ([décision 0010](decisions/0010-shared-view-utils.md)).
- **`services/`** : les cas d'usage, nommés par l'intention (`games.start`, `players.save`). Chacun est construit par une
  fabrique qui reçoit ses dépendances. `ports.ts` décrit ce qu'ils attendent du téléphone
  ([décision 0008](decisions/0008-services.md)).
- **`store/`** : un seul store, avec des setters synchrones seulement ; `selectors.ts` donne les lectures nommées.
- **`domain/`** : les règles, en fonctions pures, et la validation de tout ce qui est relu.
- **`platform/`** : les adaptateurs des ports. Aucun autre dossier n'importe un module qui touche le téléphone.
- **`catalog/`** : un fichier par jeu, ses fiches et la recherche.
- **`ui/`** : les composants sans métier, un par fichier. Un composant qui connaît une partie, un joueur ou un jeu va dans
  `components/` ou dans sa fonctionnalité.
- **`theme/`, `i18n/`, `lib/`** : les jetons visuels, les textes, et les fonctions génériques (listes, égalité, gardes).
- **`composition.ts`** : construit une seule fois les adaptateurs, le store et les services. `app/_layout.tsx` les fournit
  aux vues.

## Couches

Une couche n'importe que vers le bas. Seule exception : `platform` implémente les ports, donc importe leurs types depuis
`services/ports.ts`. Le schéma montre les dépendances principales ; la table complète est dans la
[décision 0008](decisions/0008-services.md).

```mermaid
flowchart TD
  app --> features
  features --> components & hooks
  components --> hooks
  features & components & hooks --> services
  features & components & hooks -. sélecteurs .-> store
  features & components & hooks --> utils
  features & components & hooks --> ui
  utils --> domain
  services --> store
  services --> domain
  store --> domain
  ui --> theme & i18n
  theme & i18n --> lib
  platform -. implémente les ports .-> services
  platform --> catalog --> domain --> lib
```

ESLint refuse tout import qui n'est pas dans la table ([eslint.layers.js](../../eslint.layers.js)), et Oxlint refuse les
cycles. Un dossier absent de la table n'importe aucune couche : l'ajouter est un choix, qui se fait dans la table.

## Le domaine

`domain/` contient les règles, en fonctions pures : une partie entre, une partie sort.

- **`game/`** : la partie et ce qui vaut pour tous les jeux : tours, totaux, classement, fin de partie, sièges, donneur.
- **`rulesets/`** : un dossier par calculateur. `game/calculators.ts` dit ce qu'est chacun, sous forme de données
  ([décision 0039](decisions/0039-calculator-table.md)).
- **`decode/`** : la seule porte d'entrée des données relues. Chaque enregistrement est reconstruit champ par champ, ou
  refusé avec le nom du champ fautif ([décision 0034](decisions/0034-older-version-newer-data.md)).
- **`awards/`, `stats/`, `backup/`, `avatars/`** : titres et moments forts, statistiques, sauvegardes, avatars.
- **`tour/`** : les étapes de la visite guidée, et la partie d'essai qu'elle fait jouer.

Les tours sont la source, le reste s'en déduit : supprimer un lancer de Mölkky fait rejouer tous les suivants (`withRounds`).
Un changement de table passe par `withTable`, qui garde le donneur du tour à venir.

## Le catalogue et les textes

`catalog/` décrit les jeux livrés avec l'app, `i18n/` tous les textes de l'interface, dans huit langues.

- **`catalog/games/`** : un fichier par jeu, avec ses règles, sa fiche en français et en anglais, et ce que dit la boîte.
  `list.ts` les ordonne et dit lesquels sont proposés ([décision 0043](decisions/0043-new-games-say-so.md)).
- **`catalog/translations/`** : les fiches des six autres langues, une par fichier.
- **`catalog/scoring/`** : ce que vaut chaque ligne d'une feuille de fin.
- **`i18n/<langue>.ts`** : un dictionnaire par langue. Le français donne le type `Dict` que les autres remplissent.

**Pour ajouter un jeu**, créez son fichier dans `games/`, inscrivez-le dans `list.ts`, puis traduisez sa fiche. Les fiches sont
écrites avec nos mots : ni texte ni image d'un éditeur.

`lib/format.ts` écrit les nombres et les dates de chaque langue sans `Intl` : le résultat ne dépend pas du moteur JavaScript
du téléphone.

## Les thèmes

`theme/` donne aux composants leurs couleurs, leurs tailles et leurs polices.

- **`themes/`** : un fichier par thème, avec ses couleurs de base. `resolveTheme.ts` en calcule le reste
  ([décision 0005](decisions/0005-theme-tokens.md)).
- **`scale.ts`** : les espacements, les tailles et les épaisseurs, les mêmes dans tous les thèmes.
- **`fonts.ts`** : les polices embarquées. Leur origine et leur licence sont dans
  [assets/fonts](../../assets/fonts/README.md).

Un thème ne change que l'apparence ([décision 0016](decisions/0016-themes-are-looks-only.md)).

## L'accès au téléphone

`platform/` est le seul dossier qui touche le téléphone. Chaque fichier réalise un des ports de `services/ports.ts`.

- **`database.ts`** : les joueurs, les jeux et les parties, dans SQLite. Un enregistrement illisible est laissé de côté et noté
  dans le journal ; il reste dans la base. Une base écrite par une version plus récente n'est ni lue ni modifiée
  ([décision 0034](decisions/0034-older-version-newer-data.md)).
- **`kvStorage.ts`** : les réglages et les saisies en cours ([décision 0033](decisions/0033-one-prefix-for-stored-keys.md)).
- **`errorLog.ts`** : le journal d'erreurs, dans un fichier que l'utilisateur peut partager. Les messages de l'app nomment
  des identifiants et des étapes, jamais un joueur ni un score.
- **`backupFile.ts`** : le fichier de sauvegarde, à partager ou à relire.

Un changement du schéma de la base s'ajoute à la fin de la liste des migrations. Une migration déjà livrée ne se modifie jamais :
des téléphones l'ont déjà exécutée.

Les tests remplacent la base par `test/memoryDatabase.ts`. Un même test de contrat s'exécute sur les deux, pour qu'elles se
comportent pareil.

## L'état de l'app et les services

Le store garde en mémoire tout ce que l'app affiche. Les services sont les seuls à l'écrire, et toujours dans cet ordre : la base
d'abord, le store ensuite. Un écran ne montre donc jamais une donnée qui n'est pas enregistrée.

- **`services/createServices.ts`** construit tous les services et donne à chacun ceux dont il a besoin.
- **`services/games/`** : les parties. Un fichier par famille d'actions (tours, sièges, règles, début et fin). Les changements
  passent un par un dans une file : deux appuis rapides ne s'écrasent pas.
- **`services/drafts/`** : ce qui est tapé sur une feuille de saisie, gardé à chaque frappe. Fermer l'app ne perd rien.
- **`services/backup/`** : la sauvegarde. Un import s'écrit en une seule transaction : il passe en entier, ou pas du tout.
- **`services/titles/`** : les titres des parties qui n'en ont pas encore. Sur un long historique, le calcul rend régulièrement la
  main à l'écran.
- **`services/tour/`** : la visite guidée. Elle note ce qu'elle va créer avant de le créer : si l'app est fermée en route, la partie
  d'essai et ses joueurs sont effacés au démarrage suivant.
- **`services/telemetry/`** : l'envoi des erreurs et des statistiques, seulement avec l'accord de la personne
  ([décision 0048](decisions/0048-telemetry-with-consent.md)), et celui des messages à l'équipe.

Les tests de services partent de `test/testApp.ts` : le vrai store et les vrais services, sur une base et un téléphone en mémoire.

## Ce qui sort du téléphone

Tout le jeu marche sans réseau. L'app ne se connecte d'elle-même que pour deux choses : chercher une mise à jour et, avec l'accord de la
personne, envoyer les erreurs et les statistiques. Elle envoie aussi les messages que la personne écrit à l'équipe.

```mermaid
flowchart LR
  subgraph telephone [Le téléphone]
    app[L'app]
    base[(Joueurs, jeux, parties)]
    journal[Journal d'erreurs]
    app <--> base
    app --> journal
  end
  app -->|"à l'ouverture"| expo[Expo : mises à jour]
  app -.->|"avec accord ou à la demande"| recepteur[Serveur de l'association]
  journal -.->|"si la personne le partage"| choix[L'app qu'elle choisit]
  base -.->|"si la personne exporte"| choix
```

| Envoi        | Quand                                    | Contenu                                                                                                                                                                |
| ------------ | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mise à jour  | À l'ouverture                            | Version, système, identifiant de la mise à jour installée, identifiant aléatoire de l'installation                                                                     |
| Erreurs      | Quand une erreur survient, avec accord   | L'erreur telle que le journal la note, sans identifiant de partie ni de joueur, la version, la mise à jour installée et le système (`domain/telemetry/errorReport.ts`) |
| Statistiques | Pendant l'usage, avec accord             | Un événement d'une liste fermée, le système (iPhone ou Android, sans sa version) et un identifiant tiré à chaque lancement (`domain/telemetry/usageEvent.ts`)          |
| Message      | Quand la personne appuie sur « Envoyer » | Son texte et, pour un bug ou un jeu, la version, le système, le thème et la langue (`domain/feedback/teamMessage.ts`)                                                  |

Comme toute connexion, chacune montre l'adresse IP du téléphone à celui qui la reçoit. Aucune ne contient un nom ni un score, sauf un message où
la personne en écrirait un.

Ces trois derniers envois disent aussi de quel environnement ils viennent, production, test ou développement, pour que les essais ne se
mélangent pas à l'usage réel (`domain/telemetry/rybbitSite.ts`).

L'adresse du serveur de l'association est dans `domain/telemetry/telemetryUrl.ts`. La
[décision 0048](decisions/0048-telemetry-with-consent.md) dit ce que l'app promet.

**Le code étant public, l'app ne contient aucun secret**, et le serveur ne se fie à rien de ce qu'il reçoit : il n'accepte que ces trois
envois et en limite le débit et la taille. Son installation n'est pas décrite ici. Une faille se signale comme le dit
[SECURITY.md](../../SECURITY.md).

## Les composants d'interface

`ui/` contient les briques communes à tous les écrans. Elles ne connaissent ni les parties, ni les joueurs : elles reçoivent des
textes et des valeurs, et prennent leurs couleurs, leurs tailles et leurs espacements dans le thème.

- **`ui/typography/`** : le texte. `Title`, `Body`, `Label` et `Score` choisissent la police du thème ; un écran n'utilise jamais
  `Text` directement.
- **`ui/buttons/`** : tout ce qui se touche. `Pressable` ignore l'appui fantôme, un doigt que l'écran lit deux fois ; ESLint
  refuse celui de React Native ailleurs. Une zone à toucher fait au moins 48 pt de haut.
- **`ui/layout/`** : l'écran, son en-tête, son pied de page et ses rangées. `Screen` s'occupe du clavier
  ([décision 0012](decisions/0012-keyboard-owned-by-the-screen.md)), et `useTextScale` dit quelle mise en page prendre quand le
  texte est agrandi ([décision 0014](decisions/0014-screen-sizes-and-text-tiers.md)).
- **`ui/forms/`** : ce qui se saisit et se choisit : champs, interrupteurs, choix, filtres.
- **`ui/keyboard/`** : les touches de l'app pour les scores, et le seul champ qu'elles saisissent
  ([décision 0051](decisions/0051-two-ways-to-type-scores.md)).
- **`ui/feedback/`** : ce que l'app répond. Un écran pose ses questions par `useDialogs`, dans une feuille du bas
  ([décision 0013](decisions/0013-dialogs-as-bottom-sheets.md)) ; une information se lit dans un bandeau. Les lecteurs d'écran
  l'annoncent.
- **`ui/display/`** : ce qui montre sans agir, comme l'avatar.
- **`ui/brand/`** : le logo, et l'emblème que chaque thème y met.
- **`ui/scenes/`** : les fonds dessinés de certains thèmes.
- **`ui/tour/`** : les repères que la visite guidée pointe
  ([décision 0029](decisions/0029-guided-tour-on-real-screens.md)).

Les composants sont compilés par le React Compiler, qui évite les rendus inutiles. `npm run lint` échoue s'il doit en laisser un de
côté. Les tests affichent un composant avec `renderApp` (`test/render.tsx`), compilé comme dans l'app.

## Les écrans

Un écran se compose de trois sortes de fichiers, rangés dans le dossier de sa fonctionnalité (`features/history/`, par exemple).

- **`screens/`** : l'écran, qui assemble des composants.
- **`hooks/`** : `useHistoryScreen()` lit le store, appelle les services et renvoie ce que l'écran affiche
  ([décision 0007](decisions/0007-screen-composition.md)).
- **`utils/`** : les calculs, des fonctions pures testées sans rendu.

Ce que plusieurs fonctionnalités partagent va dans `components/`, `hooks/` et `utils/`, à la racine de `src/`. `useAction` lance une
action une seule fois à la fois : deux appuis ne créent pas deux parties, et un échec s'affiche.

Un réglage décrit son changement, il ne calcule pas le résultat depuis ce qui est affiché. Le changement s'applique à la dernière
valeur (`useLatestState`, ou le réducteur de l'écran) : deux appuis plus rapides que l'affichage comptent bien pour deux.

Les tests d'écran partent de `renderApp`, sur le vrai store et les vrais services de `testApp()`. La navigation est remplacée par
`test/router.ts`, qui note où l'écran est allé.

## Invariants

Ce qui n'arrive jamais. « Vérifié » nomme l'outil qui le refuse ; le reste tient à la relecture.

| Règle                                                                                          | Vérifié                    |
| ---------------------------------------------------------------------------------------------- | -------------------------- |
| Le domaine ne connaît ni React, ni Expo, ni les textes. Un libellé lui est passé en paramètre. | ESLint                     |
| Une vue n'importe jamais `platform`. Elle lit par les sélecteurs et agit par les services.     | ESLint                     |
| Une fonctionnalité n'importe jamais une autre fonctionnalité.                                  | ESLint                     |
| Seul `app/_layout.tsx` lit `composition.ts`.                                                   | ESLint                     |
| Aucun export ne reste sans utilisateur.                                                        | knip                       |
| Un service ne produit jamais de texte affiché : une règle enfreinte lève une `DomainError`.    | relecture                  |
| Le store ne montre que ce que la base a enregistré.                                            | relecture                  |
| Tout ce qui est relu de la base ou d'une sauvegarde est validé avant usage.                    | relecture                  |
| Un identifiant de partie ne passe jamais pour celui d'un joueur : ils sont typés par entité.   | TypeScript                 |
| Un texte ou une fiche existe dans les huit langues.                                            | TypeScript                 |
| Les textes de chaque thème se lisent sur leur fond (WCAG AA).                                  | `contrast.test.ts`         |
| Rien de ce qui part du téléphone ne contient un nom ni un score.                               | `telemetryService.test.ts` |
| Une zone à toucher fait au moins 48 pt de haut, dans tous les thèmes.                          | `touchTargets.test.tsx`    |
| Un composant n'écrit ni couleur, ni taille en dur.                                             | `tokens.test.ts`           |
| Tout export a un commentaire, et chaque opération d'un service ou d'un port aussi.             | `exportDocs.test.ts`       |
| Un dossier de fonctionnalité ne contient que ce que son nom annonce.                           | `featureFolders.test.ts`   |
| Un bouton a un nom, et réagit à l'appui.                                                       | tests de sources           |
| Une animation suit le réglage « réduire les animations » du téléphone.                         | `reducedMotion.test.ts`    |
| Une police embarquée a sa licence, et aucun nom réservé.                                       | `fontLicences.test.ts`     |
| Une décision citée dans le code ou la documentation existe.                                    | `decisions.test.ts`        |
