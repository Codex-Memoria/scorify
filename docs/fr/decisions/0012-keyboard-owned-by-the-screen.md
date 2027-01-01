# 0012 — L'écran s'occupe du clavier, et son pied de page le suit

**Statut.** Acceptée le 2026-11-02.

**Contexte.** Sur Android, le clavier recouvre le bas de la fenêtre sans la redimensionner. Le bouton « Valider » d'une feuille de
saisie passerait dessous, et il faudrait fermer le clavier pour l'atteindre. Sur iOS, le pied remonte, mais garde sous lui la place
du geste d'accueil, qui ne sert plus.

**Décision.**

- **Un écran qui a un champ de saisie demande à éviter le clavier** : `Screen avoidKeyboard`. Il fait la même chose sur Android et iOS ; la
  [décision 0051](0051-two-ways-to-type-scores.md) dit comment il en mesure la hauteur sur iPhone.
- **Le pied de page suit** (`useFooterPaddingBottom`) : tant que le clavier est ouvert, il ne laisse plus la place du geste d'accueil,
  et le bas visible du bouton reste à 12 pt du clavier.
- **Posé sur la barre d'onglets, le pied ne dégage pas le geste d'accueil** : la barre le fait déjà (`useIsOnTabBar`).
- **Le champ en cours reste visible au-dessus du pied**, avec ce qui est écrit dessous (`useRevealFocusedField`).
- **Le pied glisse, il ne saute pas.** Android annonce le clavier une fois ouvert et sans durée : l'app prend alors 250 ms.

Écarté : `react-native-keyboard-controller`, qui suivrait le clavier image par image. C'est un module natif de plus, pour un gain
faible.

**Conséquences.**

- Tout pied de page suit le clavier, sans rien demander à l'écran.
- `Screen.keyboard.test.tsx` ouvre le clavier sur un écran entier, et vérifie la place laissée à la page et au pied.
