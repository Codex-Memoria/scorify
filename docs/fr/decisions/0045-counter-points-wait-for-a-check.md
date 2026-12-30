# 0045 — Au Compteur, une série de points se valide, et fait un seul tour

**Statut.** Acceptée le 2026-12-25.

**Contexte.** Au Compteur, on marque en touchant « + » pendant que la partie continue. Un panier à trois points se compte en trois
appuis. Si chaque appui était un tour, la courbe, l'historique et les titres compteraient des appuis, pas ce qui s'est passé.

**Décision.**

- **Les appuis s'additionnent chez le joueur et attendent.** ✓ les enregistre en un seul tour, ✕ les abandonne. Une série peut retirer
  des points, sans descendre sous 0.
- **Aucun délai ne ferme une série** : l'app ne devine pas quand elle est finie.
- **Un seul joueur à la fois a des points en attente.** Toucher la carte d'un autre ne compte rien : un message dit chez qui des
  points attendent et propose de les valider.
- **Des points en attente se voient** : le total les compte dans une autre couleur, leurs segments restent vides, et le lecteur
  d'écran dit « à valider ».
- **Rien ne se perd en silence.** Les points en attente sont gardés si on quitte l'écran ou l'app. Terminer la partie prévient qu'ils
  ne compteront pas, et ✓ demande confirmation avant de faire gagner.
- **Un appui vaut 1, 5 ou 10 points**, au choix dans les règles, avant le premier tour.
- **Six cartes au plus**, une par joueur. En équipes, une équipe tient une seule carte.

**Conséquences.**

- Les titres qui lisent le score d'un tour sont écartés : un tour ne marque que pour un joueur, et le 0 des autres ne dit rien de leur
  jeu.
- Écarté : fermer une série après quelques secondes. Une hésitation couperait un panier en deux tours.
