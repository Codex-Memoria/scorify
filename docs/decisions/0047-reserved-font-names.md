# 0047 — Une police au nom réservé prend un nom propre à l'app

**Statut.** Acceptée le 2026-12-27.

**Contexte.** Les polices de l'app sont sous licence SIL Open Font License 1.1. L'app n'embarque que les caractères utiles, avec
quelques signes pris dans Noto : ce sont donc des versions modifiées. La licence interdit à une version modifiée de porter un nom
que les auteurs ont réservé, ce que font cinq familles : Almendra, IBM Plex, Orbitron, Playfair Display et Share Tech.

**Décision.**

- Ces cinq familles portent un nom commençant par « Scorify », dans le code, dans le nom du fichier et à l'intérieur.
  `scripts/subset-fonts.py` les renomme.
- Le copyright, la licence et la marque d'origine restent dans chaque fichier.
- La licence de chaque famille est dans `assets/fonts/licences/`.

Écarté : embarquer les polices entières, sans rien renommer. Elles pèsent 3,5 Mo au lieu de 1,9 Mo, et n'ont pas tous les signes.

**Conséquences.** `fontLicences.test.ts` refuse une police sans licence, ou qui porte un nom réservé.
