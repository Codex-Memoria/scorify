# 0043 — Un jeu pas encore essayé à une table se dit nouveau

**Statut.** Acceptée le 2026-12-23.

**Contexte.** Une fiche se vérifie en jouant. Cacher un jeu jusque-là empêche d'avoir des retours ; le proposer sans rien dire
ferait passer sa feuille pour vérifiée.

**Décision.**

- Un jeu a trois états : confirmé, nouveau (`unconfirmed`) ou caché (`DISABLED_GAMES`).
- Un jeu nouveau porte la mention « Nouveau », et sa fiche demande un retour. Le retour s'écrit dans l'app, ou
  par e-mail tant qu'aucun serveur ne le reçoit (décision 0048).
- La mention s'enlève quand un essai à une table ou des retours confirment la feuille.
- Le mot n'est ni « bêta » ni « essai » : la règle 2.2 de l'App Store refuse les versions d'essai.

**Conséquences.** Un jeu caché n'apparaît ni dans la liste ni dans la recherche, mais une partie ou un jeu enregistré qui en vient
garde sa fiche.
