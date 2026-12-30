# 0034 — Une donnée que l'app ne sait pas lire est refusée, jamais devinée

**Statut.** Acceptée le 2026-11-19.

**Contexte.** Une donnée relue peut être abîmée, écrite à la main, ou venir d'une version plus récente. La remplacer par une
valeur par défaut fausserait des scores sans le dire. La réécrire sans ce qu'on n'a pas compris effacerait ce qu'une version
plus récente y a mis.

**Décision.**

- **Chaque enregistrement est reconstruit champ par champ** (`domain/decode/`) : il se lit en entier, ou il est refusé. Le refus
  nomme le champ et la raison, par exemple `rounds[2].index: not round 3`, jamais la valeur : le journal d'erreurs ne contient
  ni nom ni score.
- **Une clé inconnue est refusée** comme une valeur inconnue.
- **Un enregistrement refusé reste intact** là où il est stocké, et n'empêche pas d'ouvrir les autres. Une sauvegarde, elle, est
  refusée en entier : en importer la moitié perdrait des parties sans le dire.
- **Trois exceptions, chacune sans effet sur les scores** :
  - un titre inconnu est retiré ([décision 0023](0023-one-title-drawn-by-place.md)) ;
  - une règle connue que le calculateur du jeu ne lit pas est retirée ([décision 0039](0039-calculator-table.md)) ;
  - une saisie en cours, qui n'est pas encore une partie, accepte des clés inconnues.

**Conséquences.**

- Ajouter un champ à un enregistrement demande de l'ajouter à son décodeur, et d'augmenter `BACKUP_VERSION` : une version plus
  ancienne répond alors « fichier plus récent » au lieu de « fichier abîmé ».
- Revenir à une version plus ancienne cache les parties écrites par la nouvelle, sans les perdre.
