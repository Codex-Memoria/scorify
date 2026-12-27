# Décisions

Les choix structurants de Scorify, un fichier par décision : le contexte, la décision et ses conséquences. Le code les cite
par leur numéro (`decision 0008`).

| N°                                               | Décision                                                                            |
| ------------------------------------------------ | ----------------------------------------------------------------------------------- |
| [0006](0006-feature-layout.md)                   | Le code se range par fonctionnalité                                                 |
| [0007](0007-screen-composition.md)               | Un écran assemble des composants nommés, sans logique ni style en ligne             |
| [0008](0008-services.md)                         | Des couches qui ne dépendent que vers le bas, et des services qui portent le métier |
| [0009](0009-feature-folders-and-store-slices.md) | Une fonctionnalité range ses vues par rôle ; le store se découpe en tranches        |
| [0010](0010-shared-view-utils.md)                | Les fonctions pures de présentation partagées vivent dans `utils/`                  |
| [0036](0036-commit-tooling.md)                   | L'outillage de commit                                                               |
| [0037](0037-test-strategy-and-thresholds.md)     | La stratégie de test et les seuils                                                  |
| [0038](0038-branches-protections-and-ci.md)      | Les branches, leurs protections et la CI                                            |

## Les numéros qui manquent

L'app a d'abord été développée en privé, et chaque décision a gardé son numéro. Une décision arrive avec le lot dont elle
explique le code. Celles que d'autres ont remplacées avant la publication ne sont pas reprises : leur numéro reste vide.

## Écrire une décision

- Prenez le numéro qui suit le plus grand, dans un fichier `NNNN-nom-court.md`, et ajoutez sa ligne à la table.
- Gardez quatre parties : statut, contexte, décision, conséquences. Dites aussi ce qui a été écarté, et pourquoi.
- Une décision remise en cause est remplacée par une nouvelle, qui renvoie à l'ancienne.
