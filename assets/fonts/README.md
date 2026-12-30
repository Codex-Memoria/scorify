# Polices

L'app embarque les fichiers de `subset/`, que `scripts/subset-fonts.py` produit : les caractères utiles seulement, avec les signes
★ ♠ ♣ ♥ ♦ ↑ ↓ → pris dans Noto quand la police ne les a pas, et l'espace fine insécable, que le français met avant « ! » et « ? ».
Ne les modifiez pas à la main.

Toutes sont sous licence SIL Open Font License 1.1. Le texte de chacune est dans `licences/`, sous le nom de la famille.

## Familles renommées

Leur licence réserve leur nom, qu'une version réduite n'a pas le droit de porter
([décision 0047](../../docs/fr/decisions/0047-reserved-font-names.md)).

| Dans l'app            | Police d'origine | Auteurs                               |
| --------------------- | ---------------- | ------------------------------------- |
| `ScorifyCalligraphic` | Almendra         | Ana Sanfelippo                        |
| `ScorifyHeadline`     | Playfair Display | The Playfair Display Project Authors  |
| `ScorifyMono`         | IBM Plex Mono    | IBM Corp.                             |
| `ScorifySpace`        | Orbitron         | The Orbitron Project Authors          |
| `ScorifyTerminal`     | Share Tech Mono  | Carrois Type Design, Ralph du Carrois |

## Sources des signes

Ces fichiers de `source/noto/` ne sont pas embarqués dans l'app. Copyright 2022 The Noto Project Authors, licence dans
`source/noto/OFL.txt`.

| Fichier                        | Version | Origine                                                         |
| ------------------------------ | ------- | --------------------------------------------------------------- |
| `NotoSansSymbols2-Regular.ttf` | 2.008   | `NotoSansSymbols2-v2.008` de notofonts/symbols, `unhinted/ttf/` |
| `NotoSansSymbols-Regular.ttf`  | 2.003   | `NotoSansSymbols-v2.003` de notofonts/symbols, `unhinted/ttf/`  |
| `NotoSansSymbols-Bold.ttf`     | 2.003   | la même                                                         |

## Ajouter une police

1. Installez son paquet : `npm install --save-dev @expo-google-fonts/<police>`.
2. Ajoutez-la à `fontAssets`, dans `src/theme/fonts.ts`, sous le nom de son fichier.
3. Si sa licence réserve son nom, donnez-lui-en un autre dans `OWN_NAMES`, dans le script.
4. Lancez `python3 scripts/subset-fonts.py`, après `pip install fonttools==4.63.0`.
5. Si une lettre manque dans une langue, `glyphs.test.ts` le dit : donnez-lui une remplaçante dans `src/theme/fontStandIns.ts`.
