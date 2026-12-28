# 0029 — La visite guidée se déroule sur les vrais écrans, par une seule couche de bulles

**Statut.** Acceptée le 2026-11-19.

**Contexte.** Une app de comptage se découvre souvent en pleine soirée jeux, sans mode d'emploi. Des écrans d'explication à part
seraient vite faux : ils ne suivraient pas les vrais écrans. Et montrer le tableau, le graphique et le classement demande une
partie déjà jouée, que la personne n'a pas.

**Décision.**

- **La visite montre les vrais écrans.** Une seule couche s'ajoute à la racine de l'app : un voile, une découpe autour du vrai bouton,
  et une bulle à côté. Le bouton se signale lui-même (`useTourTarget`), sans conteneur autour qui changerait sa taille.
- **La couche a trois états** (`tourLayerState`) : la bulle sur l'écran de l'étape, rien sur l'écran que son bouton vient d'ouvrir,
  et partout ailleurs un écran grisé et retenu.
- **Elle ne retient jamais l'écran pour rien.** Si le bouton visé ne se montre pas en une seconde, si la partie d'essai n'est pas faite
  en dix, ou si l'accueil ne revient pas en deux, la visite s'arrête et l'erreur est notée.
- **La visite fait jouer une vraie partie d'essai** : deux tours déjà joués, le dernier à saisir. Le service la crée, pas un écran.
- **Rien n'en reste.** Ce que la visite va créer est noté avant d'être créé. La partie et ses joueurs sont effacés une fois l'accueil
  revenu, donc jamais sous un de leurs écrans, ou au démarrage suivant si l'app a été fermée en route.
- **Le joueur créé pendant la visite est un vrai joueur.** La dernière bulle demande s'il faut le garder ; quitter autrement le garde,
  car c'est la réponse qui ne perd rien.
- **Elle est proposée une fois**, à la première arrivée sur l'accueil. Refuser laisse une bulle sur les réglages, où elle se relance.

Écartés : une `Modal`, qui est sous Android une fenêtre à part ; des rectangles gardés dans le store, faux dès qu'un écran défile ; un
bouton de la visite pour passer du tableau au graphique, alors que l'écran de partie peut lire l'étape.

**Conséquences.**

- Les écrans ignorent la visite, sauf pour dire où sont leurs boutons. Une étape s'achève d'après le store : un joueur apparaît, la
  partie d'essai se termine.
- La bulle est modale pour un lecteur d'écran, et le bouton Retour d'Android quitte la visite.
- Sous iOS, une feuille s'affiche au-dessus de la couche : la visite ne guide donc jamais dans une feuille. La saisie d'un tour y est
  une page.
