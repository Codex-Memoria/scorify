# 0020 — Une partie qui n'est pas terminée ne laisse pas de trace

**Statut.** Acceptée le 2026-11-15.

**Contexte.** Des parties restent « En cours » bien après la soirée où elles ont été jouées, et l'historique les accumule. Un état
« abandonnée » a été envisagé, puis écarté : une partie qui n'a pas été au bout n'apprend rien, ni dans l'historique, ni dans les
statistiques.

**Décision.**

- **Une partie compte quand on la termine.** « Terminer » enregistre le classement du moment, et la partie reste dans l'historique.
- **Une partie jamais terminée se supprime, et ne laisse rien** : ni état « abandonnée », ni compteur, ni saisie en cours.
  Sur le téléphone, s'entend : avec l'accord de la personne, une statistique dit qu'une partie de ce jeu a été supprimée, et après
  combien de tours environ (décision 0048).
- **Une partie sans tour ne se termine pas** : l'app propose de la supprimer.
- **Plusieurs parties en cours se suppriment d'un coup.** Chacune est supprimée comme une seule le serait : un échec n'arrête pas
  les autres, et l'erreur finale les nomme toutes.

**Conséquences.**

- Aucune suppression n'est écrite dans le journal d'erreurs : y noter une partie supprimée en garderait la trace. Ce journal peut
  être partagé, et ne sert qu'aux erreurs.
- Les saisies en cours d'une partie s'effacent après elle, dans le même appel (`GameDrafts`).
- Une partie terminée sans tour qui existe déjà reste lisible.
