# 0009 — Une fonctionnalité range ses vues par rôle ; le store se découpe en tranches

**Statut.** Acceptée le 2026-10-20. Précise les décisions 0006 et 0008.

**Contexte.**

- Sans règle, écrans, composants et hooks d'une fonctionnalité se mélangent à plat.
- Certaines opérations touchent tout l'état : importer une sauvegarde remplace joueurs, jeux et parties ensemble, et doit
  laisser l'état cohérent.

**Décision.**

```text
features/<fonctionnalité>/
  screens/      un fichier par écran, PlayerEditScreen.tsx, rendu par sa route dans app/
  components/   les composants propres à la fonctionnalité
  hooks/        les hooks d'écran et les hooks propres à la fonctionnalité
  utils/        ses fonctions pures : textes affichés, réducteurs, styles calculés
  __tests__/    ses tests
store/
  slices/       une tranche par ensemble de données
  store.ts      le store unique, assemblé à partir des tranches
  selectors.ts  les lectures nommées
```

- Un sous-dossier n'existe que s'il a du contenu, et ne contient que ce que son nom annonce.
- Le store reste **unique**, comme le recommande Zustand pour une app de cette taille : un seul `set` suffit à une opération
  qui touche plusieurs tranches.
- Une tranche ne contient que son état et ses setters.

**Conséquences.**

- On trouve un écran, ses composants et son hook au même endroit, sous des noms prévisibles.
- Une opération qui touche tout l'état reste atomique.
- Une tranche se teste sans base ni service.
