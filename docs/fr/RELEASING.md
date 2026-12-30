# Publier Scorify

Ce guide est pour les mainteneurs. Les choix qu'il applique sont dans les décisions
[0038](decisions/0038-branches-protections-and-ci.md), [0049](decisions/0049-one-native-build-approved-release.md) et
[0050](decisions/0050-versions-from-commits.md).

```mermaid
flowchart LR
  develop -- pull request --> preview
  preview -- pull request --> main
  fix[correction] -- pull request --> preview
  preview -. v1.5.0-rc1, rc2, rc3 .-> testers[bêta-testeurs]
  main -. v1.5.0 .-> stores[magasins]
```

## Mise à jour à distance ou nouvelle build ?

Une mise à jour à distance remplace le JavaScript et les images. Elle se télécharge à l'ouverture de l'app et s'applique à
l'ouverture suivante. Elle n'atteint que les builds de la même version, à la correction près (1.5.1 atteint 1.5.0), au même code natif.

Une nouvelle version passe par les magasins. La mise à jour à distance sert à corriger celle que les gens ont déjà.

| Changement                                       | Ce qu'il faut      |
| ------------------------------------------------ | ------------------ |
| Correction d'un écran, d'une règle, d'un texte   | Une mise à jour    |
| Nouvelle version, ou autre forme des données     | Une nouvelle build |
| Dépendance native, `app.json`, permission, icône | Une nouvelle build |

## Les branches

| Branche   | Contient                              | Une fusion y déclenche                                                          |
| --------- | ------------------------------------- | ------------------------------------------------------------------------------- |
| `develop` | Le développement                      | Rien                                                                            |
| `preview` | La version en bêta et ses corrections | Une pré-version GitHub, `v1.5.0-rc1` puis `rc2`. Rien ne part vers les testeurs |
| `main`    | La version sortie                     | La version GitHub, `v1.5.0`. Après approbation : une build Android `production` |

EAS tient le numéro de build et l'augmente à chaque build. La version affichée porte le suffixe `-beta` sur le canal `preview`.

## Ouvrir une bêta

1. Sur une branche partie de `develop`, lancez `npm run release:version`, qui déduit la version des commits et l'écrit. Fusionnez-la dans
   `develop`.
2. Ouvrez une pull request de `develop` vers `preview`, puis fusionnez-la. GitHub crée la pré-version `rc1`.
3. Dans l'onglet Actions, choisissez CD, puis « Run workflow » sur `preview` avec la tâche `build`.
4. Envoyez la build Android aux testeurs :
   `npx eas-cli@28.5.0 submit --platform android --profile preview --latest`
5. Construisez et envoyez la build iOS à TestFlight :
   `npx eas-cli@28.5.0 build --platform ios --profile preview --auto-submit`

## Corriger pendant la bêta

1. Créez une branche depuis `preview` et ouvrez sa pull request vers `preview`. Sa fusion crée la pré-version suivante. Si la CI refuse le
   numéro, lancez `npm run release:version` sur la branche.
2. Quand plusieurs corrections sont prêtes, envoyez-les ensemble : onglet Actions, CD, « Run workflow » sur `preview` avec la tâche
   `update`. Si le code natif a changé, refaites plutôt les étapes 3 à 5 ci-dessus.
3. Ouvrez une pull request de `preview` vers `develop`, pour que la correction ne se perde pas.

## Sortir la version

1. Ouvrez une pull request de `preview` vers `main`, attendez la CI et fusionnez-la. GitHub crée la version et ses notes.
   Pour une grande version, ajoutez-leur une présentation : « Edit », sur la page de la version.
2. Le workflow CD attend une approbation : ouvrez son exécution, « Review deployments », `production`. Il met la build Android en file
   d'attente. Sans approbation, rien ne part.
3. Envoyez la build Android : `npx eas-cli@28.5.0 submit --platform android --profile production --latest`. Google Play reçoit un
   brouillon, à ouvrir au public dans la Play Console.
4. Construisez et envoyez la build iOS : `npx eas-cli@28.5.0 build --platform ios --profile production --auto-submit`, puis
   soumettez-la dans App Store Connect.

## Corriger la version sortie

1. Corrigez-la sur `preview`, avec `npm run release:version` dans la même branche, et faites-la essayer aux testeurs, comme pendant une
   bêta. `preview` ne doit rien contenir d'autre que des corrections : une nouveauté changerait le deuxième nombre.
2. Ouvrez une pull request de `preview` vers `main` et fusionnez-la.
3. Si le code natif n'a pas changé, rejetez la build que le workflow CD propose. Lancez « Run workflow » sur `main` avec la tâche
   `update`, puis approuvez-la.
4. Si le code natif a changé, reprenez à l'étape 2 de « Sortir la version ».

## En cas de problème

**Une mise à jour à distance est mauvaise.** Revenez en arrière : `npx eas-cli@28.5.0 update:rollback`. La commande demande le canal, puis
s'il faut reprendre la mise à jour précédente ou la version livrée dans la build. Chaque téléphone la reçoit à l'ouverture suivante.
Le retour automatique ne suffit pas : il ne joue que si l'app plante avant son premier affichage.

**Une build est mauvaise.** Un magasin ne reprend pas une version installée.

1. Arrêtez sa diffusion : dans la Play Console, suspendez le déploiement ; dans App Store Connect, mettez la publication progressive en
   pause.
2. Si le code natif n'est pas en cause, corrigez-la par une mise à jour à distance.
3. Sinon, sortez une version au numéro supérieur.

**Une mise à jour à distance ne change jamais la forme des données.** Une app revenue en arrière refuse d'ouvrir une base plus récente
qu'elle (décision [0034](decisions/0034-older-version-newer-data.md)) et cache les parties écrites sous la nouvelle forme.

Avant la première sortie, répétez un retour en arrière sur le canal `preview`.

## La première fois

- **Jetons Expo** : chaque environnement GitHub a le sien, dans un secret nommé `EXPO_TOKEN`. Le jeton d'un robot vaut pour tout le
  compte Expo : c'est le rôle du robot qui le limite.

  | Environnement | Robot Expo      | Rôle            |
  | ------------- | --------------- | --------------- |
  | `preview`     | `gh-preview`    | Developer       |
  | `production`  | `gh-production` | Release Manager |

  Une autre app reprend les mêmes robots, avec un jeton de plus pour chacun. Ne mettez pas ces jetons dans les secrets du dépôt : toute
  branche pourrait alors les lire.

- **Canal de production** : une fois créé par la première build ou la première mise à jour, protégez-le avec
  `npx eas-cli@28.5.0 channel:protect production`. Sans cela, le jeton de `preview` pourrait y publier une mise à jour sans
  approbation. Il faut être Owner, Admin ou Release Manager.
- **Google Play** : l'app existe déjà dans la Play Console, et EAS garde sa clé de signature et son numéro de build. Enregistrez la clé du
  compte de service chez Expo avec `npx eas-cli@28.5.0 credentials`, si elle n'y est pas.
- **App Store** : le premier envoi se fait en mode interactif. Il demande la connexion au compte Apple et peut créer l'app.
- **Chiffrement** : `ITSAppUsesNonExemptEncryption` vaut `false` dans `app.json`. L'app n'utilise que le HTTPS du système. À revoir si
  elle chiffre un jour des données elle-même.

## Les fiches des magasins

Les textes sont dans `docs/store/`, dans les huit langues de l'app. Un test compare leurs chiffres et leurs noms de jeux à ceux de l'app, et
leur longueur aux limites des magasins. Les fichiers `ios_` ne servent que sur l'App Store.

| Question                        | Réponse                                                                                                                                          |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Politique de confidentialité    | https://codex-memoria.fr/projets/scorify/confidentialite-scorify/                                                                                |
| Données collectées              | Celles du tableau suivant : ni suivi, ni lien avec une personne                                                                                  |
| Données envoyées chiffrées      | Oui, en HTTPS                                                                                                                                    |
| Suppression des données         | « Non » sur Google Play : seul un message reçu s'efface sur demande, par mail. Le reste s'efface sur le téléphone                                |
| Publicité, achats intégrés      | Aucun                                                                                                                                            |
| Public visé                     | 13 ans et plus : viser aussi les plus jeunes impose les règles de Google pour les familles                                                       |
| Classification                  | PEGI 3 sur Google Play ; 9+ sur l'App Store, pour les armes dessinées dans les thèmes                                                            |
| Pays                            | Les 11 mêmes sur les deux magasins : France, Allemagne, Espagne, Italie, Portugal, Pays-Bas, Pologne, Royaume-Uni, États-Unis, Canada, Australie |
| Statut de commerçant, en Europe | Non-commerçant : Codex Memoria est une association et l'app ne vend rien                                                                         |

| Donnée                                | Google Play                                          | Finalité, Google Play   | Facultative, Google Play                              | App Store                           | Finalité, App Store |
| ------------------------------------- | ---------------------------------------------------- | ----------------------- | ----------------------------------------------------- | ----------------------------------- | ------------------- |
| Identifiant d'installation, pour Expo | Identifiants de l'appareil ou autres                 | Fonctionnement          | Non                                                   | Identifiers : Device ID             | App Functionality   |
| Plantages                             | Performances : journaux de plantage                  | Analyse, fonctionnement | Non : Expo reçoit l'erreur d'un plantage au démarrage | Diagnostics : Crash Data            | App Functionality   |
| Autres erreurs                        | Performances : diagnostics                           | Analyse                 | Oui                                                   | Diagnostics : Other Diagnostic Data | App Functionality   |
| Statistiques                          | Activité dans l'appli : interactions, autres actions | Analyse                 | Oui                                                   | Usage Data : Product Interaction    | Analytics           |
| Messages à l'équipe                   | Messages : autres messages dans l'appli              | Fonctionnement          | Oui                                                   | User Content : Customer Support     | App Functionality   |

Expo et Cloudflare traitent ces données pour nous : ce n'est pas un partage au sens de Google. Ces réponses suivent la décision
[0048](decisions/0048-telemetry-with-consent.md) et la politique de l'app, `privacy` dans `src/i18n/`. Quand ce texte change, changez aussi
la page du site.

La fiche en anglais du Royaume-Uni reprend les textes de `en-US` : l'app n'a qu'un anglais.

Une nouvelle donnée envoyée, un nouveau thème ou un nouveau lien oblige à revoir ces réponses dans les deux consoles.

Une fois l'app en ligne sur un magasin, donnez l'adresse de sa fiche :

- dans `src/domain/feedback/reviewPages.ts` : « Noter Scorify » apparaît alors dans les paramètres ;
- en haut des deux README, le [français](../../README.md) et l'[anglais](../en/README.md), avec le badge officiel du magasin, à la place de
  la phrase sur la pré-version.

Un secret ne s'écrit jamais dans une issue, une pull request ou un commit. Un secret exposé se révoque.
