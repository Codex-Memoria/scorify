# 0048 — Les erreurs et les statistiques ne partent qu'avec l'accord de la personne

**Statut.** Acceptée le 2026-12-26.

**Contexte.** Sans aucune mesure, personne ne sait si l'app marche sur d'autres téléphones, ni si on y revient. Mais l'app est
utilisée par des enfants, sans compte, et elle garde des noms et des scores. Son code est libre : elle ne peut contenir aucun
secret.

**Décision.**

- **Rien ne part sans un oui.** L'app pose la question une fois. Fermer la question vaut un non, et les deux réponses ont le même
  poids à l'écran.
- **Deux accords séparés**, dans les paramètres : les erreurs et les statistiques. Retirer l'accord sur les erreurs efface aussi
  celles qui attendaient d'être envoyées.
- **Seul ce qui arrive après le oui part.** Les erreurs notées avant restent sur le téléphone.
- **Jamais un nom, un score, ni un texte saisi.** Un jeu est nommé par son identifiant du catalogue, `quick` pour
  une partie rapide, ou `custom` pour un jeu créé à la main.
- **Aucun identifiant durable.** Un identifiant tiré à chaque lancement, jamais enregistré, relie les événements de ce lancement.
  Pour savoir si les gens reviennent, l'ouverture porte une tranche d'ancienneté (« 7 à 29 jours »), calculée sur le téléphone.
- **Le téléphone compte à notre place.** Une partie dit si c'est la première, la deuxième ou une des suivantes de ce jeu sur ce
  téléphone, le nombre de joueurs, de tours et de minutes, toujours par tranches, et quelles règles diffèrent du catalogue, sans leur
  valeur. C'est assez pour voir quel jeu on rejoue, lequel on abandonne et quel réglage corriger, sans suivre personne
  (`domain/telemetry/usageEvent.ts`).
- **Une statistique dit iPhone ou Android**, pour comparer les deux, sans la version du système ni le modèle du téléphone, qui aident à
  reconnaître quelqu'un.
- **Une erreur part sous un identifiant à elle**, tiré pour elle seule : rien ne relie deux erreurs, ni une erreur aux statistiques.
  Les identifiants des parties et des joueurs sont retirés de son texte, car ils ne changent jamais.
- **Une erreur est gardée sur le téléphone avant de partir**, car une erreur fatale arrête l'app avant la réponse. Celle que le
  serveur n'a pas prise repart une fois, au lancement suivant. Une statistique perdue l'est pour de bon.
- **Un message à l'équipe part quand la personne appuie sur « Envoyer »**, même sans accord sur les statistiques : l'appui vaut accord
  pour ce message-là. L'écran dit ce qui part avec. Le message a son propre identifiant : rien ne le relie au reste, et il s'efface
  seul. S'il n'arrive pas, le texte reste à l'écran.
- **Le mail reste proposé**, car l'app ne peut pas recevoir de réponse.
- **Les testeurs et les développeurs sont comptés à part.** Chaque envoi porte le numéro de son environnement, déduit du canal de
  mise à jour de la build : production, test (`preview`) ou développement (tout le reste, dont une build sans canal). Une mise à jour à
  distance n'y change rien (`domain/telemetry/rybbitSite.ts`).
- **L'adresse du serveur est dans le code** (`domain/telemetry/telemetryUrl.ts`). Tant qu'elle vaut `null`, l'app ne pose pas la
  question, n'envoie rien, et un message à l'équipe s'écrit par mail.

Écartés : une clé de signature, qui serait publique avec le code ; un module d'analyse tout fait, qui envoie aussi la langue et la
taille de l'écran.

**Conséquences.**

- Changer ce qui part demande, dans la même pull request, de mettre à jour la politique de confidentialité, les textes de l'app dans
  les huit langues et les [déclarations faites aux magasins](../RELEASING.md#les-fiches-des-magasins).
- L'en-tête `X-Telemetry-Client: scorify` dit quelle app envoie. Il écarte les robots, sans rien prouver : n'importe qui peut écrire
  au serveur, qui limite le débit et la taille.
- Les parties laissées ouvertes ne se disent pas : ce sont celles commencées, ni finies, ni supprimées. Une partie rouverte puis
  finie compte deux fois comme finie, et `game_reopened` dit combien en retirer.
- Les erreurs et les statistiques partent au même format et se lisent au même endroit (`domain/telemetry/rybbitBody.ts`). Une erreur
  y tient en 4 096 caractères : une longue pile d'appels est coupée.
- Un message à l'équipe est le seul texte libre reçu : il peut contenir un nom malgré la consigne, et s'efface à la main dans ce cas.
- Un message d'erreur ne contient jamais un texte saisi. Un test joue une partie et cherche les noms et les scores dans tout ce
  qui part.
