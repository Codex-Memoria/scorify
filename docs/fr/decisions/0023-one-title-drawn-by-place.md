# 0023 — Un seul titre par joueur, tiré parmi ceux que sa place permet

**Statut.** Acceptée le 2026-11-15.

**Contexte.** À la fin d'une partie, chaque joueur reçoit un titre. Donner toujours le plus prestigieux a été simulé puis écarté :
le vainqueur sans histoire ne recevait plus jamais « Champion », et un titre rare sortait aussi souvent qu'un commun.

**Décision.**

- **Un titre par siège, tiré au sort** parmi ceux que le siège remplit et que sa place permet. Un titre n'est donné qu'une fois
  par partie, sauf entre sièges à égalité quand il n'en reste pas d'autre.
- **Deux sortes de titres.** Un titre de _performance_ dit ce que le siège a fait. Un titre de _place_ n'a pour condition que la
  place : chaque siège en remplit un, donc aucun ne repart sans rien. Une performance pèse huit fois plus.
- **Cinq bandes de places** : gagnant, podium, milieu, bas, dernier (`titleBands.ts`). Chaque titre déclare les siennes. Les
  titres les plus moqueurs sont réservés au dernier.
- **Le grade du gagnant plafonne les autres** : personne ne reçoit un titre plus prestigieux que le sien. On tire donc le gagnant
  d'abord, puis du dernier au deuxième, le bas ayant le moins de choix.
- **La mémoire du joueur compte.** Le titre de sa partie précédente ne revient qu'en dernier recours, un titre récent pèse moins,
  un titre jamais reçu pèse plus. Un invité et une équipe n'ont pas de mémoire.
- **Le tirage est reproductible** : sa graine est l'identifiant de la partie. Corriger un tour puis revenir en arrière redonne les
  mêmes titres.
- **Un titre ne dit que ce que sa condition vérifie.** Son nom ne promet ni un nombre exact quand elle compte « au moins », ni un
  superlatif quand elle ne compare pas la table.

**Conséquences.**

- Une partie ne garde que l'identifiant du titre, sa valeur et son rival. Son nom, son texte et son grade viennent de l'app.
- Un titre inconnu de cette version est retiré à la lecture, sans refuser la partie : il est décoratif, les scores ne le sont pas.
- `everySeatTitled.test.ts` vérifie qu'aucun siège ne reste sans titre, `titleOdds.test.ts` qu'aucun titre n'est impossible à
  recevoir ni ne domine, sur une série fixe de parties simulées.
