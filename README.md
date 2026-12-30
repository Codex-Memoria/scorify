<div align="center">

<img src="assets/images/icon.png" width="112" alt="">

# Scorify

**Vous jouez. Scorify compte.**

Le compteur de points des soirées jeux : 45 jeux de société, de cartes et de plein air.<br>
Gratuit, sans publicité, sans compte, hors ligne.

[![CI](https://github.com/Codex-Memoria/scorify/actions/workflows/ci.yml/badge.svg?branch=develop)](https://github.com/Codex-Memoria/scorify/actions/workflows/ci.yml)
[![Version](https://img.shields.io/github/v/release/Codex-Memoria/scorify?include_prereleases&label=version&color=00595c)](https://github.com/Codex-Memoria/scorify/releases)
[![Licence](https://img.shields.io/badge/licence-AGPL--3.0-00595c)](LICENSE)
[![Contributions bienvenues](https://img.shields.io/badge/contributions-bienvenues-e8a44c)](CONTRIBUTING.md)

[L'app](#lapp) · [Vie privée](#vie-privée) · [L'essayer](#lessayer) · [Développer](#développer) · [Contribuer](#contribuer)

<img src="docs/images/hero.webp" alt="Cinq écrans de Scorify : l'accueil dans trois thèmes, le podium d'une partie de Skyjo et la courbe des scores.">

</div>

## L'app

- **Elle connaît vos jeux.** 45 jeux avec leurs règles de score. Dans 18 d'entre eux, l'app fait le calcul : Belote, Coinche, Tarot,
  Skyjo, 1000 Bornes, Yams, Mölkky, Fléchettes…
- **Elle s'adapte aux autres.** Une partie rapide pour compter tout de suite, ou une fiche à vous, avec vos règles.
- **Elle suit la vraie vie.** On corrige un tour passé, on ajoute quelqu'un en cours de partie, on reprend le lendemain.
- **Elle raconte la partie.** Podium, courbe des scores, plus de cent titres à décrocher et statistiques de chaque joueur.
- **Elle est faite pour tout le monde.** Huit langues, des boutons nommés pour les lecteurs d'écran et
  [des contrastes contrôlés dans chaque thème](docs/ACCESSIBILITY.md).

<table>
  <tr>
    <td align="center" width="33%"><img src="docs/images/games.webp" alt="La liste des jeux, avec une recherche et des filtres."><br><b>Choisir un jeu</b></td>
    <td align="center" width="33%"><img src="docs/images/scores.webp" alt="Une partie de Skyjo : Léa mène avec 46 points, Tom est à 18 points de l'objectif."><br><b>Suivre la partie</b></td>
    <td align="center" width="33%"><img src="docs/images/player.webp" alt="La fiche de Léa : 4 parties, 75 % de victoires, ses records et ses titres."><br><b>Garder les souvenirs</b></td>
  </tr>
</table>

### Douze thèmes, douze ambiances

<img src="docs/images/themes.webp" alt="L'accueil dans six thèmes : Cascade sucrée, Pixel, Chevalier vert, Cosmo Ranger, Scène rock et Bunker 222.">

## Vie privée

Vos joueurs, vos parties et vos scores restent sur votre téléphone. Vous pouvez les exporter dans un fichier, ou tout effacer.

Avec votre accord, l'app envoie ses erreurs et des statistiques d'usage à l'association : elles disent quoi corriger et quels jeux
plaisent. Jamais un nom, ni un score. Dire non ne change rien à l'app, et vous pouvez changer d'avis dans les paramètres. La
[décision 0048](docs/decisions/0048-telemetry-with-consent.md) détaille ces envois, et le code permet de les vérifier.

À l'ouverture, l'app demande aussi à Expo, qui distribue ses mises à jour, s'il existe une correction.

## L'essayer

La 1.0.0 sortira sur Android et sur iPhone. Elle est en pré-version : des testeurs l'essaient déjà sur Android. Chaque étape est décrite
dans les [versions](https://github.com/Codex-Memoria/scorify/releases).

Pour l'essayer dès maintenant, compilez-la.

## Développer

Il faut [Node.js 24](.nvmrc) et de quoi compiler une app [Android](https://docs.expo.dev/workflow/android-studio-emulator/) ou
[iOS](https://docs.expo.dev/workflow/ios-simulator/).

```bash
git clone https://github.com/Codex-Memoria/scorify.git
cd scorify
npm ci
npm run android   # ou : npm run ios
```

`npm run check` lance les contrôles de la CI. Les autres commandes sont dans [CONTRIBUTING.md](CONTRIBUTING.md#démarrer).

### Sous le capot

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
- **Les tests couvrent au moins 97 % du code**, et la CI refuse d'en perdre.
- **Chaque choix est expliqué** dans une [décision](docs/decisions/README.md) courte.

| Pour…                                   | Lisez                                        |
| --------------------------------------- | -------------------------------------------- |
| Trouver où va un fichier                | [L'architecture](docs/ARCHITECTURE.md)       |
| Écrire du code qui ressemble au reste   | [Le guide de style](docs/STYLE.md)           |
| Comprendre un choix                     | [Les décisions](docs/decisions/README.md)    |
| Savoir ce qui reste à rendre accessible | [L'accessibilité](docs/ACCESSIBILITY.md)     |
| Publier une version                     | [Le guide de publication](docs/RELEASING.md) |

## Contribuer

Coder n'est qu'une façon d'aider.

- **Un jeu manque, une idée vous vient, un bug vous gêne ?** [Ouvrez une issue](https://github.com/Codex-Memoria/scorify/issues/new/choose).
- **Une traduction sonne faux ?** Corrigez-la dans [`src/i18n`](src/i18n) ou [`src/catalog/translations`](src/catalog/translations).
- **Envie d'ajouter un jeu ?** [L'architecture](docs/ARCHITECTURE.md#le-catalogue-et-les-textes) montre le chemin, un fichier à la fois.

[CONTRIBUTING.md](CONTRIBUTING.md) explique la suite, et le [code de conduite](CODE_OF_CONDUCT.md) vaut pour tout le monde. Une faille de
sécurité se signale [en privé](SECURITY.md).

## Licence

Le code est libre, sous licence [GNU AGPL v3](LICENSE) ou ultérieure. Les images, captures comprises, et les polices ont
[leurs propres conditions](assets/README.md).

<div align="center">
<br>

Fait par des joueurs, pour des joueurs.<br>
[Codex Memoria](https://codex-memoria.fr), association à but non lucratif

</div>
