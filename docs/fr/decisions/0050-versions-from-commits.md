# 0050 — La version se déduit des commits, et chaque étape a son étiquette

**Statut.** Acceptée le 2026-12-28.

**Contexte.** Un numéro choisi à la main se trompe ou s'oublie. Pendant une bêta, il faut aussi pouvoir dire quel essai contient
quelle correction. Le format des commits est déjà contrôlé : il dit ce qu'une version apporte.

**Décision.**

- **Les commits depuis la dernière version donnent la suivante** (`scripts/release.mjs`) :

  | Commit                                                 | Version suivante | Exemple       |
  | ------------------------------------------------------ | ---------------- | ------------- |
  | `feat!:`, `fix!:`… ou `BREAKING CHANGE:` dans le corps | majeure          | 1.4.2 → 2.0.0 |
  | `feat:`                                                | mineure          | 1.4.2 → 1.5.0 |
  | tout le reste                                          | corrective       | 1.4.2 → 1.4.3 |

  Le plus fort l'emporte. Un changement est cassant quand une personne y perd quelque chose : une sauvegarde refusée, un jeu retiré.

- **La version reste écrite dans `app.json`**, que lisent Expo, les magasins et l'app. `npm run release:version` l'y met, et la CI refuse une
  pull request vers `preview` ou `main` qui en porte une autre.
- **Une fusion dans `preview` crée une pré-version GitHub** : `v1.5.0-rc1`, puis `rc2`, `rc3`. Le compte reprend à `rc1` si une
  nouveauté rejoint la bêta et change le numéro.
- **Une fusion dans `main` crée la version** `v1.5.0`.
- **La note de version se compose seule** (`scripts/release-notes.mjs`), avec le titre des pull requests. Leur commit le plus fort les range
  parmi les nouveautés ou les corrections, et le reste est replié. Une pré-version montre ce qui a changé depuis la précédente, une
  version tout ce qui a changé depuis la dernière.
- **Une étiquette ne publie rien sur les téléphones.** La mise à jour et la build se lancent toujours comme le dit la
  [décision 0049](0049-one-native-build-approved-release.md), pour ménager le quota d'Expo.
- **Une mise à jour à distance peut passer d'une version corrective à une autre**, si le code natif n'a pas changé. L'empreinte ne
  prend que les deux premiers nombres : 1.5.1 atteint les téléphones en 1.5.0, jamais 1.6.0.

**Conséquences.**

- La toute première version garde le numéro écrit dans `app.json`.
- Le titre d'une pull request `feat` ou `fix` est lu par les gens qui jouent : il s'écrit pour eux.
- Le type d'un commit engage : un `feat` donne une version mineure, donc un passage par les magasins.
- Le suffixe `-rc` n'existe que dans l'étiquette. App Store n'accepte que des nombres dans une version : l'app affiche `-beta`.
- Écarté : laisser un robot écrire la version dans `preview`. Il lui faudrait le droit de contourner la protection des branches.
- Écarté : les notes que GitHub compose. Elles citent chaque auteur et chaque adresse, et ne trient que par des labels à poser à la main.
- Écarté : semantic-release ou release-please. Leurs dépendances tourneraient avec un jeton qui écrit dans le dépôt, pour un calcul de
  quelques lignes.
