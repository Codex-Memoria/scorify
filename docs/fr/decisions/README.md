# Décisions

Les choix structurants de Scorify, un fichier par décision : le contexte, la décision et ses conséquences. Le code les cite
par leur numéro (`decision 0008`).

| N°                                                | Décision                                                                            |
| ------------------------------------------------- | ----------------------------------------------------------------------------------- |
| [0001](0001-games-as-json.md)                     | Une partie est stockée entière, avec une copie de ses règles                        |
| [0003](0003-teams-as-seats.md)                    | Une équipe est un siège comme un autre                                              |
| [0005](0005-theme-tokens.md)                      | Les thèmes changent des jetons, jamais les composants                               |
| [0006](0006-feature-layout.md)                    | Le code se range par fonctionnalité                                                 |
| [0007](0007-screen-composition.md)                | Un écran assemble des composants nommés, sans logique ni style en ligne             |
| [0008](0008-services.md)                          | Des couches qui ne dépendent que vers le bas, et des services qui portent le métier |
| [0009](0009-feature-folders-and-store-slices.md)  | Une fonctionnalité range ses vues par rôle ; le store se découpe en tranches        |
| [0010](0010-shared-view-utils.md)                 | Les fonctions pures de présentation partagées vivent dans `utils/`                  |
| [0011](0011-avatar-colours.md)                    | La couleur d'un joueur est celle de son avatar                                      |
| [0012](0012-keyboard-owned-by-the-screen.md)      | L'écran s'occupe du clavier, et son pied de page le suit                            |
| [0013](0013-dialogs-as-bottom-sheets.md)          | Une question se pose dans une feuille du bas, aux boutons empilés                   |
| [0014](0014-screen-sizes-and-text-tiers.md)       | Les tailles d'écran garanties et les trois paliers de texte                         |
| [0015](0015-one-home-for-every-theme.md)          | Un seul accueil pour tous les thèmes                                                |
| [0016](0016-themes-are-looks-only.md)             | Un thème ne change que l'apparence                                                  |
| [0017](0017-player-detail-sheet.md)               | La fin d'une partie est une liste classée, et chaque place ouvre sa feuille         |
| [0020](0020-unfinished-games-leave-no-trace.md)   | Une partie qui n'est pas terminée ne laisse pas de trace                            |
| [0021](0021-one-games-list.md)                    | Les jeux forment une seule liste, « Tes jeux » puis « Tous les jeux »               |
| [0023](0023-one-title-drawn-by-place.md)          | Un seul titre par joueur, tiré parmi ceux que sa place permet                       |
| [0025](0025-what-reaching-the-target-does.md)     | Ce que fait l'objectif atteint                                                      |
| [0026](0026-totals-floored-at-zero.md)            | Un total peut avoir un plancher à zéro                                              |
| [0027](0027-finish-order-counting.md)             | Une partie peut être un ordre d'arrivée                                             |
| [0028](0028-quick-buttons-setting.md)             | Les boutons rapides sont un réglage du jeu, à part du pas                           |
| [0029](0029-guided-tour-on-real-screens.md)       | La visite guidée se déroule sur les vrais écrans                                    |
| [0030](0030-one-launch-screen.md)                 | Un seul écran de lancement, une animation du logo de 3 s                            |
| [0032](0032-a-game-keeps-its-catalogue-id.md)     | Une partie garde l'identifiant de sa fiche du catalogue                             |
| [0033](0033-one-prefix-for-stored-keys.md)        | Les réglages ont un préfixe commun, et une liste fermée                             |
| [0034](0034-older-version-newer-data.md)          | Une donnée que l'app ne sait pas lire est refusée, jamais devinée                   |
| [0036](0036-commit-tooling.md)                    | L'outillage de commit                                                               |
| [0037](0037-test-strategy-and-thresholds.md)      | La stratégie de test et les seuils                                                  |
| [0038](0038-branches-protections-and-ci.md)       | Les branches, leurs protections et la CI                                            |
| [0039](0039-calculator-table.md)                  | Une table dit ce qu'est chaque calculateur                                          |
| [0040](0040-belote-round-keeps-its-deal.md)       | Une manche de Belote garde sa donne                                                 |
| [0041](0041-babyfoot-rules-by-event.md)           | Un match de baby-foot se compte par événements                                      |
| [0042](0042-final-sheet-by-lines.md)              | Une feuille de fin par lignes                                                       |
| [0043](0043-new-games-say-so.md)                  | Un jeu pas encore essayé à une table se dit nouveau                                 |
| [0044](0044-rules-change-during-a-game.md)        | Les règles d'une partie se changent tant qu'elles ne faussent rien                  |
| [0045](0045-counter-points-wait-for-a-check.md)   | Au Compteur, une série de points se valide, et fait un seul tour                    |
| [0046](0046-asking-for-a-store-review.md)         | La note sur le magasin est demandée une fois, et sans contrepartie                  |
| [0047](0047-reserved-font-names.md)               | Une police au nom réservé prend un nom propre à l'app                               |
| [0048](0048-telemetry-with-consent.md)            | Les erreurs et les statistiques ne partent qu'avec l'accord de la personne          |
| [0049](0049-one-native-build-approved-release.md) | Une seule configuration native, et une publication approuvée                        |
| [0050](0050-versions-from-commits.md)             | La version se déduit des commits, et chaque étape a son étiquette                   |
| [0051](0051-two-ways-to-type-scores.md)           | Les scores se saisissent au clavier de Scorify, ou à celui du téléphone             |

## Les numéros qui manquent

L'app a d'abord été développée en privé, et chaque décision a gardé son numéro. Une décision arrive avec le lot dont elle
explique le code. Celles que d'autres ont remplacées avant la publication ne sont pas reprises : leur numéro reste vide.

## Écrire une décision

- Prenez le numéro qui suit le plus grand, dans un fichier `NNNN-nom-court.md`, et ajoutez sa ligne à la table.
- Gardez quatre parties : statut, contexte, décision, conséquences. Dites aussi ce qui a été écarté, et pourquoi.
- Une décision remise en cause est remplacée par une nouvelle, qui renvoie à l'ancienne.
