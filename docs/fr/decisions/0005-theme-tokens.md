# 0005 — Les thèmes changent des jetons, jamais les composants

**Statut.** Acceptée le 2026-09-27.

**Contexte.** L'app a douze thèmes. Si un composant demande quel thème est actif pour choisir une couleur, chaque nouveau thème
oblige à relire tous les composants.

**Décision.**

- Un thème déclare ses couleurs de base, ses polices et ses arrondis (`ThemeSource`).
- `resolveTheme` calcule le reste depuis ces couleurs : scène, sélection, gains et pertes, contours, allure des boutons. Un thème
  peut fixer lui-même certaines de ces valeurs.
- Un composant lit des jetons (`theme.colors.primary`) et ne demande jamais quel thème est actif.
- Une couleur propre à un thème est un jeton de son fichier.

Les valeurs calculées ne s'écrivent pas dans les fichiers de thème : ces fichiers s'étendent les uns les autres, et un thème
hériterait des valeurs calculées pour un autre.

**Conséquences.** Un nouveau thème ne touche aucun composant. Les contrastes de chaque thème sont vérifiés par un test, sur les
paires de couleurs que les écrans utilisent.
