# 0008 — Des couches qui ne dépendent que vers le bas, et des services qui portent le métier

**Statut.** Acceptée le 2026-10-20.

**Contexte.**

- Un store qui valide, calcule, écrit en base et met l'état à jour dans la même fonction rend chaque vue dépendante de tout,
  et un cas d'usage ne se teste qu'à travers lui.
- Une règle de dépendance que rien ne vérifie ne tient pas : il suffit d'un écran qui appelle la base.

**Décision.**

```text
vue (app, features, components, hooks)  →  service  →  store (état)
                                        ↘  domain, lib (fonctions pures)
                                           service  →  ports  ←  platform (adaptateurs)
```

- **Services** : un service par ensemble métier (parties, joueurs, jeux, sauvegarde), construit par une fabrique qui reçoit
  ses dépendances : ports, store, horloge, générateur d'identifiants. Il enchaîne les règles du domaine, la persistance et
  la mise à jour de l'état. Une règle enfreinte lève une `DomainError` ; une panne remonte avec sa cause.
- **Store** : l'état et des setters synchrones, sans règle ni accès à la base. Seuls les services y écrivent ; les vues le
  lisent par `store/selectors.ts`.
- **Domaine** : une décision métier est une fonction pure, testée sans store ni rendu.
- **Ports et adaptateurs** : `services/ports.ts` décrit ce que les services attendent du téléphone, `platform/` l'implémente.
  Lui seul importe les modules qui touchent le téléphone.
- **Racine de composition** : `composition.ts` construit les adaptateurs, le store et les services, une seule fois.
  `app/_layout.tsx` les fournit aux vues, et un test y glisse des faux.

Chaque couche importe ses propres fichiers, et :

| Couche          | Peut importer                                                                                                  |
| --------------- | -------------------------------------------------------------------------------------------------------------- |
| `app`           | `features`, `components`, `hooks` et tout ce que `hooks` importe                                               |
| `features/<x>`  | `components`, `hooks`, tout ce que `hooks` importe et `assets/licences.json` ; jamais une autre fonctionnalité |
| `components`    | `hooks` et tout ce que `hooks` importe                                                                         |
| `hooks`         | `utils`, `services` (types), `store/selectors`, `ui`, `theme`, `i18n`, `catalog`, `domain`, `lib`              |
| `utils`         | `theme`, `i18n`, `catalog`, `domain`, `lib`                                                                    |
| `services`      | `store`, `catalog`, `domain`, `lib`                                                                            |
| `store`         | `catalog`, `domain`, `lib`                                                                                     |
| `ui`            | `theme`, `i18n`, `lib` et le tracé du logo, `assets/brand`                                                     |
| `theme`, `i18n` | `lib`                                                                                                          |
| `platform`      | `services/ports` (types), `catalog`, `domain`, `lib`                                                           |
| `catalog`       | `domain`, `lib`                                                                                                |
| `domain`        | `lib`                                                                                                          |
| `lib`           | rien                                                                                                           |
| `bench`         | `domain`, `lib`                                                                                                |

`services`, `catalog`, `domain` et `lib` n'importent aucun paquet : ni React, ni Expo.

**Conséquences.**

- Un cas d'usage se teste en appelant son service avec des ports en objets simples et un vrai store : ni rendu, ni base.
- ESLint vérifie la table, écrite dans `eslint.layers.js`. Y échappent `composition.ts`, qui voit toutes les couches,
  `app/_layout.tsx`, qui lit aussi `composition.ts` et le fournisseur du store, et les tests.
- La règle lit le chemin de l'import, pas le fichier visé. `import/no-restricted-paths`, écartée, ignore un import dont elle
  ne trouve pas la cible : une couche encore vide ou une faute de chemin passait sans être signalée. En échange, tout
  import entre dossiers passe par `@/`, et `import()` est refusé dans `src/`.
