# Images et polices

- **Images** (`avatars/`, `brand/`, `images/`, `safeties/`, `splash/`, `themes/`) et captures d'écran (`docs/images/`) : créées par l'association
  [Codex Memoria](https://codex-memoria.fr) pour Scorify. La licence AGPL du dépôt couvre le code, pas ces images : tous droits
  réservés.
- **Scènes des thèmes** (`themes/*/tile-*.webp`) : en WebP de qualité 90, 320 Ko au plus. Celles du thème Contraste sont sans perte, car leur
  jaune doit être exactement celui de la tuile.
- **Polices** (`fonts/`) : chacune garde sa licence, dans [`fonts/licences/`](fonts/licences/).

## Changer l'icône de l'app

L'icône et le logo ont la même source, `brand/scorify-symbol.json` : les formes du symbole et ses couleurs.

1. Modifiez ce fichier, ou la couleur `android.adaptiveIcon.backgroundColor` de `app.json` pour le fond.
2. Lancez `python3 scripts/make-icons.py` depuis la racine, après `pip install Pillow==12.3.0`. Une autre version de Pillow changerait
   les fichiers.

Le champ `mono` d'une forme sert à l'icône d'une seule couleur d'Android : pleine (`solid`), découpée (`hole`) ou absente (`none`).
