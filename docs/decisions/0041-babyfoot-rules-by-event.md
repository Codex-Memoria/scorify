# 0041 — Un match de baby-foot se compte par événements

**Statut.** Acceptée le 2026-12-21.

**Contexte.** Au bar, trois coups ne sont pas un simple but : le but marqué depuis les demis, deux demis de suite, et la gamelle, où
la balle entre et ressort. Leur valeur change selon la table.

**Décision.**

- Un match est la lecture d'une liste d'événements : but, demi ou gamelle, chacun d'un côté. `babyfootMatch` en tire le score, les
  points en suspens et le vainqueur.
- Les variantes (`BabyfootVariants`) se choisissent pour la partie. Sans variante, ce sont les règles de la fédération, où chaque
  but vaut 1.
- La manche enregistrée ne garde que le score final.

**Conséquences.** Annuler le dernier événement suffit à revenir en arrière, points en suspens compris.
