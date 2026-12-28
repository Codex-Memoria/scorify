# 0014 — Les tailles d'écran garanties et les trois paliers de texte

**Statut.** Acceptée le 2026-11-03.

**Contexte.** Une personne sur quatre environ agrandit le texte de son téléphone. Une mise en page simplement agrandie coupe les mots,
réduit les noms à deux lettres et fait se chevaucher les textes, dès 360 dp de large. Le réglage « Taille d'affichage » d'Android a
le même effet : il réduit la largeur disponible.

**Décision.**

- **Formats garantis** : un téléphone tenu droit, de 320 à 440 dp de large et d'au moins 640 dp de haut. Tablettes et écrans pliables
  restent utilisables, sans garantie de rendu.
- **Le grand texte se repense, il ne se zoome pas.** Chaque palier a sa mise en page : une colonne, des boutons empilés.
- **Trois paliers**, calculés sur la largeur utile, c'est-à-dire la largeur de la fenêtre divisée par la taille du texte
  (`textScaleOf`) :

  | Palier    | Largeur utile   | Mise en page                         |
  | --------- | --------------- | ------------------------------------ |
  | `regular` | 320 dp et plus  | celle de référence                   |
  | `large`   | de 240 à 320 dp | une rangée de commandes se réarrange |
  | `largest` | moins de 240 dp | une seule colonne                    |

- **Sous 360 dp de large, au moins le palier `large`**, quelle que soit la taille du texte.
- **Le texte courant grandit sans limite.** Seuls les grands titres et les signes enfermés dans une boîte de taille fixe ont un
  plafond, nommé dans le code.

Écarté : un palier choisi d'après la seule taille du texte. Un grand téléphone à ×1,3 a encore la place de la mise en page de
référence, un petit ne l'a plus.

**Conséquences.** Un composant demande son palier par `useTextScale`, et ses tests passent par `atLargestText`. Les seuils restent à
confirmer par des mesures sur des téléphones réels.
