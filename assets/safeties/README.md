# Icônes des bottes du 1000 Bornes

Les quatre bottes (Citerne, Increvable, As du volant, Prioritaire) sont dessinées en deux calques de même taille, que `SafetyIcon` superpose :

| Calque           | Contenu                                                     | Rendu                                    |
| ---------------- | ----------------------------------------------------------- | ---------------------------------------- |
| `<botte>-tint`   | le noir du dessin, en transparence (seule l'opacité compte) | teint par l'app avec l'encre de la tuile |
| `<botte>-accent` | les parties rouges et bleues, telles que dessinées          | posé par-dessus, couleurs fixes          |

| Fichier          | Botte (clé du code) | Taille ×1 (px) |
| ---------------- | ------------------- | -------------- |
| `extra-tank`     | Citerne             | 32 × 14        |
| `puncture-proof` | Increvable          | 23 × 22        |
| `driving-ace`    | As du volant        | 24 × 22        |
| `right-of-way`   | Prioritaire         | 32 × 18        |

Chaque calque existe en ×1, ×2 (`@2x`) et ×3 (`@3x`), comme les avatars. La taille ×1 est la taille dessinée dans la boîte de 32 × 22 dp de la tuile (`size.iconXl` × `size.iconLg`), chaque icône contenue et centrée. Un test (`safetyFiles.test.ts`) vérifie que les deux calques d'une botte ont la même taille et que ×2 et ×3 en sont les multiples exacts.
