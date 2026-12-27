# 0003 — Une équipe est un siège comme un autre

**Statut.** Acceptée le 2026-09-27.

**Contexte.** La Belote, la Coinche et d'autres jeux se comptent par équipe : on marque, on classe et on gagne ensemble. Un
second modèle pour les équipes doublerait chaque calcul de score.

**Décision.** Une équipe est un siège (`Participant`) qui a des `members`, joueurs ou invités, et si on le souhaite un
`teamName`. Les scores et le classement restent par siège. Seuls le donneur, qui tourne entre les joueurs en alternant les
équipes, et les statistiques regardent à l'intérieur d'une équipe.

**Conséquences.** Ni le calcul ni l'affichage des scores n'ont de cas particulier pour les équipes.
