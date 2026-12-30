# 0037 — La stratégie de test et les seuils

**Statut.** Acceptée le 2026-11-20, resserrée le 2026-12-30.

**Contexte.** L'objectif n'est pas un nombre de tests, c'est une suite où chaque test dit quelque chose qu'aucun autre ne dit.
Un seuil de couverture trop global laisse une règle de jeu sans test, cachée derrière des écrans bien couverts.

**Décision.**

- **Chaque chose se teste à son niveau** : une règle par sa fonction pure, un cas d'usage par son service avec de faux ports,
  un écran comme un utilisateur le voit.
- **La suite est la plus petite qui garde la couverture.** Un test a sa place s'il exécute du code qu'aucun autre n'exécute, ou s'il
  voit une erreur qu'aucun autre ne voit.
- **Un test décrit le code d'aujourd'hui**, pas un défaut corrigé pendant le développement. Une correction complète ou remplace le
  test du comportement touché ; elle n'en ajoute un que si aucun ne le couvrait.
- **Un test est de trop** s'il répète un comportement prouvé ailleurs, vérifie un détail d'implémentation, redit ce que
  TypeScript refuse déjà, ou teste une bibliothèque, un outil de test ou la configuration du lint.
- **Restent quoi qu'il arrive**, même quand la couverture n'y gagne rien : la lecture d'une donnée venue de l'extérieur, l'annulation
  d'une écriture qui échoue, ce qui sort du téléphone et avec quel accord, l'accessibilité, les licences, et les données que l'app
  embarque (catalogue, polices, couleurs, fiches des magasins).
- **Un seuil par dossier**, dans `jest.config.js`. Il arrive avec le dossier :

  | Dossier    | Instructions | Branches | Fonctions | Lignes |
  | ---------- | ------------ | -------- | --------- | ------ |
  | `domain`   | 99 %         | 97 %     | 99 %      | 99 %   |
  | `lib`      | 98 %         | 97 %     | 98 %      | 98 %   |
  | `services` | 98 %         | 94 %     | 100 %     | 100 %  |
  | `platform` | 96 %         | 80 %     | 97 %      | 98 %   |

- Les autres dossiers prennent pour seuil leur couverture mesurée, arrondie à l'entier inférieur, sans descendre sous 90 % des
  lignes et 85 % des branches.

**Conséquences.**

- Une ligne découverte se corrige par un test au bon niveau, pas par un seuil abaissé.
- La couverture ne suffit pas pour supprimer un test : une ligne peut être exécutée sans que son résultat soit vérifié. On vérifie
  d'abord qu'un autre test échoue quand on casse le code.
- Écarté : exiger de chaque couche sa couverture par ses seuls tests. Cela produit des tests de composants écrits pour le
  chiffre.
