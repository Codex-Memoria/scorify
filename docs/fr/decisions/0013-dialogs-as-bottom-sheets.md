# 0013 — Une question se pose dans une feuille du bas, aux boutons empilés

**Statut.** Acceptée le 2026-11-02.

**Contexte.** Une carte centrée avec une rangée de boutons ne tient pas sur un petit téléphone au texte agrandi : les libellés passent
à la ligne, et un long message pousse les boutons hors de l'écran.

**Décision.**

- **Une confirmation ou un choix est une feuille du bas** ; une alerte à un seul bouton reste une carte centrée.
- **Des boutons pleine largeur, empilés.** Le titre et les boutons restent en place, seul le message défile.
- **Un ordre fixe** : l'action qui détruit, l'action par défaut, puis l'annulation tout en bas. Un double appui sur le pied de page
  tombe donc sur l'annulation, et ne valide rien.
- **La feuille se ferme en la glissant vers le bas**, par sa poignée et son titre seulement, pour ne pas gêner le défilement. Glisser
  fait la même chose que toucher le fond : annuler.
- **Elle apparaît en fondu, sans glisser.** Une feuille qui bouge sous le doigt casserait l'ordre fixe.
- **Une information se lit dans l'écran**, dans un bandeau ou sous le champ, et non dans une alerte. L'échec d'une action reste une
  alerte, car il demande une réponse.
- **Le dialogue s'affiche dans l'écran du dessus.** iOS ne montre pas une fenêtre demandée par un écran déjà couvert.
- **Un lecteur d'écran commence par le titre**, et ferme par « Annuler », par Retour ou par son geste d'échappement.

Écarté : une bibliothèque de feuilles natives, un module de plus pour un besoin que React Native couvre.

**Conséquences.** Un écran pose ses questions par `useDialogs`, qui choisit la forme et l'ordre des boutons. Les seuils du balayage
restent à confirmer sur un téléphone.
