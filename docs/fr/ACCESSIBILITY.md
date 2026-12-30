# Accessibilité

**Français** · [English](../en/ACCESSIBILITY.md)

Ce que Scorify fait pour être utilisable par tout le monde, et ce qui n'est pas encore fait ou pas encore essayé.

## Ce qui est fait, et contrôlé par un test

- **Lecteurs d'écran** : chaque élément à toucher a un rôle et un nom. Les totaux calculés et les messages sont annoncés.
- **Taille du texte** : le texte suit le réglage du téléphone. Dans les rares boîtes de hauteur fixe, comme les tuiles de l'accueil,
  il s'arrête à 140 %.
- **Contrastes** : chaque thème respecte le niveau AA des WCAG. Le thème Contraste élevé atteint le niveau AAA pour ses textes.
- **Zones tactiles** : au moins 48 points de haut, quel que soit le thème.
- **Mouvement** : les animations de l'app suivent le réglage « réduire les animations » du téléphone.
- **Fléchettes** : la cible se joue au toucher. Avec un lecteur d'écran, un clavier la remplace.
- **Ni limite de temps, ni compte, ni test visuel à résoudre.**

## Ce qui reste à faire

- **Un essai complet avec TalkBack et avec VoiceOver** sur un téléphone. Les tests automatiques ne le remplacent pas.
- **Un essai avec une commande vocale**, Voice Access ou Voice Control.
- **Les très grandes tailles de texte d'iOS**, au-delà de 200 % : seule la saisie des fléchettes est testée à ces tailles.
- **La largeur des boutons rapides** : six par rangée, ils font environ 46 points de large sur un petit écran.
- **Les couleurs du graphique** : rien ne garantit qu'on distingue deux joueurs sans percevoir les couleurs.
- **Le mode sombre du téléphone** : l'app ne le suit pas. On choisit un thème sombre dans les paramètres.

## Un problème ?

Écrivez à <contact@codex-memoria.fr> ou ouvrez une [issue](https://github.com/Codex-Memoria/scorify/issues). Dans l'app, « Signaler
un bug » ouvre un mail vers la même adresse.
