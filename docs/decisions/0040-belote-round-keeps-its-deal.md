# 0040 — Une manche de Belote garde sa donne

**Statut.** Acceptée le 2026-12-20.

**Contexte.** Avec les seuls scores, on ne peut pas rouvrir une manche de Belote ou de Coinche pour corriger une annonce. De plus,
les points d'un litige ne comptent que dans la manche suivante : modifier une manche peut fausser la suivante.

**Décision.**

- La manche garde sa donne (`GameRound.deal`) : preneur, points de cartes, atout, capot, belotes, annonces et contrat. Ce qui s'en
  déduit n'est pas stocké.
- **Seule la donne écrit les scores d'une manche qui en a une** (`appendDeal`, `replaceDeal`). Saisir les scores à la main retire
  la donne.
- **La lecture vérifie que la donne tient à sa table, pas qu'elle redonne les scores.** Une règle de calcul peut changer après la
  partie : la partie reste lisible, avec les scores annoncés ce jour-là.
- **Une manche est verrouillée** (`dealLockOf`) quand elle n'a pas de donne, quand le calcul ne redonne plus ses scores, ou quand
  la manche suivante a pris son litige.
- **Corriger un litige à la main retire ses points de la chaîne.** Les litiges qui le suivent ne les tiennent plus, et la manche
  qui les a pris garde ses scores mais perd sa donne (`rescoreRound`).

**Conséquences.**

- Changer un calcul ne modifie aucune partie déjà jouée.
- Écarté : recalculer les manches qui suivent une correction. Des scores que le joueur n'a pas touchés changeraient.
