# 0032 — Une partie garde l'identifiant de sa fiche du catalogue

**Statut.** Acceptée le 2026-11-19.

**Contexte.** Un jeu du catalogue a un nom par langue, et le joueur peut le renommer. Comparer les noms sépare les parties d'un
même jeu dans les statistiques.

**Décision.**

- `Game.catalogId` est écrit au lancement et ne change plus. Une partie rapide, ou d'un jeu sans fiche, n'en a pas.
- Une seule fonction dit de quel jeu est une partie, `playedGameKey` : l'identifiant de la fiche quand il existe, le nom sinon.
  Un jeu sans fiche nommé « belote » n'est pas la fiche `belote`.

**Conséquences.** Le nom reste ce qui s'affiche. Un groupe de parties du même jeu montre celui de la plus récente.
