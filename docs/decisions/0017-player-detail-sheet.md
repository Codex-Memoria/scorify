# 0017 — La fin d'une partie est une liste classée, et chaque place ouvre sa feuille

**Statut.** Acceptée le 2026-11-14.

**Contexte.** L'écran de fin dit qui gagne, dans quel ordre, avec quel titre, et raconte la partie de chacun. Les marches d'un podium ne
portent que trois places et ne tiennent plus au plus grand palier de texte (décision 0014). Un écran dont la forme change avec la taille
du texte ou le nombre de joueurs demande d'être appris deux fois.

**Décision.**

- **Une seule liste classée, à toutes les tailles et pour tout nombre de places.** Une ligne par place : le rang, l'avatar, le nom, le
  titre dessous et le total. La ligne de chaque premier est éclairée, égalité comprise. Au plus grand palier, l'avatar laisse sa largeur
  au nom.
- **Le podium est un supplément.** Il s'ajoute au-dessus de la liste, sauf au plus grand palier. Les lecteurs d'écran le sautent : la
  liste nomme déjà chacun.
- **Toucher une ligne, ou un avatar du podium, ouvre la même feuille du bas.** C'est un contenu et non une question : elle a une poignée,
  un nom et « Fermer », sans « OK » ni « Annuler ». Le fond, le geste retour et un balayage de l'en-tête vers le bas la ferment aussi. Le
  balayage ne part jamais des lignes, qui défilent.
- **La feuille dit la place et le total, le titre et sa rareté, puis six chiffres** : tours en tête, meilleur et pire score, score moyen,
  plus longue série en tête, écart au premier. Le total est nommé (« 1er. Score 57 ») et la rareté est une pastille, pour ne pas se lire
  comme la suite du nom.
- **« Nouveau » marque un titre que le joueur reçoit pour la première fois**, dans cette feuille seulement. Un invité et une équipe n'ont
  pas d'historique, donc jamais cette pastille.
- **Un invité s'enregistre comme joueur depuis sa feuille**, par un bouton qui reste visible sous les lignes qui défilent.

Écarté : une alerte à un bouton, trop étroite pour six chiffres ; un écran entier, qui ferait quitter le classement ; un affichage à part
pour deux joueurs.

**Conséquences.** Les six chiffres viennent de `seatGameDetail`, une fonction pure qui suit les règles du classement : la condition de
victoire dit qui est en tête, une égalité compte pour chacun, une équipe est une place. Le plateau et l'écran de fin partagent
`PodiumStage` ; pendant la partie, ses avatars n'ouvrent rien.
