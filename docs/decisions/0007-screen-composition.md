# 0007 — Un écran assemble des composants nommés, sans logique ni style en ligne

**Statut.** Acceptée le 2026-10-20.

**Contexte.**

- Un écran qui mêle état, calculs, mise en page et styles dans un seul `return` ne se relit pas et ne se teste qu'entier.
- Une fonction qui renvoie du JSX n'est pas un composant : elle ne peut pas avoir de hooks, et n'apparaît pas dans les outils
  de React.
- Des nombres écrits en dur dans les styles donnent des écarts et des tailles différents d'un écran à l'autre.

**Décision.**

- **Écran** : un hook `useXScreen()` porte l'état local, lit le store par les sélecteurs, appelle les services
  ([décision 0008](0008-services.md)) et renvoie ce que l'écran affiche. Le composant d'écran ne fait qu'assembler.
- **Composants nommés** : pas de fonction de rendu à l'intérieur d'un composant. Un morceau d'interface est un composant,
  privé en bas du fichier s'il ne sert qu'à lui ; un seul composant exporté par fichier.
- **Conditions** : pas de ternaire imbriqué ; un cas devient un composant nommé ou un retour anticipé.
- **État** : `useReducer` dès que trois états changent ensemble. Le réducteur est une fonction pure, testée.
- **Espacements, tailles et couleurs** : ils viennent des échelles du thème. Un style en ligne ne porte que des valeurs
  calculées.
- **Texte** : uniquement par les primitives typographiques de `ui/`, jamais par un `Text` à la police choisie à la main.
- **Listes** : une liste qui peut grandir passe par `FlatList`.

**Conséquences.**

- Un écran se lit en quelques lignes, et sa logique se teste par son hook, sans rendu.
- Oxlint refuse les ternaires imbriqués et les composants définis dans un autre. ESLint limite une fonction de vue à 50
  lignes.
