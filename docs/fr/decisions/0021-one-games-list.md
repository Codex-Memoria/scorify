# 0021 — Les jeux forment une seule liste, « Tes jeux » puis « Tous les jeux »

**Statut.** Acceptée le 2026-11-14.

**Contexte.** Le catalogue compte des dizaines de jeux, et la personne en ajoute d'autres. Séparer les jeux enregistrés du catalogue
oblige à passer d'une liste à l'autre et à « ajouter » un jeu avant d'y jouer, une formalité qui n'apprend rien à l'app.

**Décision.**

- **Une seule liste, en deux sections**, sans bouton « Ajouter ». « Tes jeux » contient les jeux joués, adaptés ou faits à la main, les
  plus joués d'abord. « Tous les jeux » contient le reste du catalogue, par nom. Une section vide ne s'affiche pas.
- **Un jeu du catalogue devient « tien » quand on y joue ou qu'on change ses règles.** Son modèle se crée à ce moment-là, et nulle part
  ailleurs : lire sa fiche ou ouvrir ses réglages sans rien changer ne crée rien.
- **La même liste sert à parcourir et à choisir.** Dans l'onglet Jeux, toucher un jeu ouvre sa fiche, qui propose de jouer et de
  modifier les règles. Au lancement d'une partie, toucher un jeu le choisit.
- **Un jeu fait à la main a aussi sa fiche**, réduite à son nom et à ses règles.
- **La recherche et les filtres s'appliquent aux deux sections.** Un jeu dont le fait filtré est inconnu ne passe pas le filtre.
- **Retirer un jeu supprime son modèle**, après confirmation. Un jeu du catalogue retourne dans « Tous les jeux », un jeu fait à la main
  disparaît. Les parties jouées gardent leurs règles (décision 0001).
- **La fiche ouverte depuis une partie en cours ne montre que les règles**, sans « Jouer » ni « Modifier les règles ».

Écarté : des favoris, une liste de plus à entretenir ; les jeux les plus joués montent déjà d'eux-mêmes.

**Conséquences.** `GamesList` est commun à l'onglet Jeux et au choix d'un jeu. Rejouer un jeu du catalogue retiré de « Tes jeux » l'y
remet : la partie garde l'identifiant de sa fiche (décision 0032).
