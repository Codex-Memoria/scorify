# 0049 — Une seule configuration native, et une publication approuvée

**Statut.** Acceptée le 2026-12-28.

**Contexte.** Une version envoyée sur un magasin ne se reprend pas. Deux erreurs coûtent cher : publier sans l'avoir voulu, et
publier autre chose que ce qui a été essayé. R8, qui retire le code Java et Kotlin inutilisé, peut en retirer trop : cela ne se voit
qu'en lançant l'app.

**Décision.**

- **Les réglages natifs sont les mêmes pour toutes les builds**, dans `app.json` : R8, réduction des ressources, trois
  architectures. Ce qu'un testeur essaie est ce qui sort.
- **Deux profils, tous deux pour les magasins.** `preview` va aux bêta-testeurs, par la piste de test de Google Play et par
  TestFlight. `production` va au public. Ils ne diffèrent que par leur canal de mise à jour, pour qu'une correction en bêta n'atteigne
  que les testeurs.
- **Une fusion dans `preview` ne publie rien sur les téléphones.** Un mainteneur lance la mise à jour ou la build des testeurs, pour regrouper les
  corrections et ménager le quota d'Expo.
- **Une fusion dans `main` propose la build de la version, un mainteneur l'approuve** dans l'environnement GitHub `production`. Google Play
  reçoit ensuite un brouillon, à ouvrir au public dans la Play Console.
- **Une nouvelle version passe par les magasins.** La mise à jour à distance sert aux corrections : elle se lance à la main, avec la
  même approbation.
- **Chaque environnement a son jeton Expo**, que seule la branche du même usage peut lire : `preview` pour l'un, `main` pour l'autre.
  Seul le second a le rôle qui permet de publier sur le canal `production`, qui est protégé.
- **La version d'exécution est une empreinte du code natif et des deux premiers nombres de la version** (`fingerprint.config.js`). Une
  mise à jour à distance n'atteint donc que les builds de la même version, à la correction près, au même code natif
  ([décision 0050](0050-versions-from-commits.md)).
- **Une mise à jour à distance ne change jamais la forme des données**, pour qu'un retour en arrière reste possible
  ([décision 0034](0034-older-version-newer-data.md)).

**Conséquences.**

- La build publiée est recompilée depuis `main`, avec le même code que la dernière bêta. Elle n'est pas le fichier que les testeurs ont
  installé.
- Une trace d'erreur Java ou Kotlin se lit avec le fichier `mapping.txt` de sa build, que l'AAB transmet à Google Play. Les erreurs
  JavaScript n'en ont pas besoin.
- Le quota gratuit d'Expo compte les installations mises à jour dans le mois. Les versions distribuées par les magasins n'y entrent pas.
- Écarté : ouvrir au public la build des testeurs. Elle suivrait le canal `preview`, et le public recevrait les essais suivants.
- Écarté : des réglages natifs lus dans une variable du serveur de build. L'empreinte calculée sur la machine du mainteneur diffère
  alors de celle du serveur, qui refuse la build.
