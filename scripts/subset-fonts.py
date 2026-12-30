"""Subsets the app's fonts to the characters Scorify can show, into assets/fonts/subset/.

Keeps Latin with accents (French, English and most European names typed by users), typographic
punctuation, arrows and a few symbols, plus every character found in the source and translations, except
in `__tests__` folders, which ship nothing.
Fonts that lack one of the card suits or arrows the app writes get it from Noto Sans Symbols, so
these signs follow the colour and size of their text instead of falling back to the system emoji font;
the font's copyright notice then credits Noto, under the same SIL Open Font License.
Fonts that lack the narrow no-break space get an empty glyph for it: Android otherwise draws it in the system
font, along with the « ! », « ? », « ; » or « : » that follows it in French.
A subset is a modified version of its font. Where the licence reserves the font's name, the subset takes a
name of the app's own (OWN_NAMES, decision 0047). Each family's licence goes to assets/fonts/licences/.
Run from the repo root after adding or changing a font: python3 scripts/subset-fonts.py
(needs fonttools, whose version the output depends on: pip install fonttools==4.63.0).
The fonts are the keys of fontAssets in src/theme/fonts.ts; each one's source is the file of that name, or of
the name it had before OWN_NAMES, in an @expo-google-fonts package.
"""
import pathlib
import re

from fontTools import subset
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'assets' / 'fonts' / 'subset'
LICENCES = ROOT / 'assets' / 'fonts' / 'licences'
SIGN_SOURCES = ROOT / 'assets' / 'fonts' / 'source' / 'noto'

RANGES = [
    (0x0020, 0x007E),  # Basic Latin
    (0x00A0, 0x024F),  # Latin-1 Supplement, Latin Extended-A and B (é, ç, œ, ñ, ł…)
    (0x2000, 0x206F),  # General punctuation: thin spaces, ’ “ ” – — … •
    (0x20A0, 0x20CF),  # Currency (€)
    (0x2100, 0x22FF),  # Letterlike, arrows (↑ ↓ →) and maths (− ×)
    (0x25A0, 0x26FF),  # Shapes and misc symbols (▶ ★ ♠ ♥)
]

# The signs the app writes as text; a font that lacks one gets it from Noto.
STAR_AND_SUITS = (0x2605, 0x2660, 0x2663, 0x2665, 0x2666)  # ★ ♠ ♣ ♥ ♦, from Noto Sans Symbols 2, which only has a regular weight
ARROWS = (0x2191, 0x2193, 0x2192)  # ↑ ↓ →, from Noto Sans Symbols in the regular or the bold weight
STAR_AND_SUITS_FILE = 'NotoSansSymbols2-Regular'
ARROWS_FILE = 'NotoSansSymbols-Regular'
BOLD_ARROWS_FILE = 'NotoSansSymbols-Bold'
BOLD_FROM_WEIGHT = 600  # OS/2 weight class from which a font takes the bold arrows: semi-bold and above
MONO_INK_SHARE = 0.9  # a sign in a fixed-pitch font fills at most this share of the cell, as the font's own signs do
NARROW_NO_BREAK_SPACE = 0x202F
NARROW_SPACE_SHARE = 2 / 3  # of the font's word space, close to the thin spaces that the bundled fonts draw
NOTO_NOTICE = 'Includes signs from Noto Sans Symbols and Noto Sans Symbols 2, Copyright 2022 The Noto Project Authors (https://github.com/notofonts/symbols).'

# The app's own name for each family whose name its licence reserves: the font it comes from, then the new name.
OWN_NAMES = {
    'ScorifyCalligraphic': ('Almendra', 'Scorify Calligraphic'),
    'ScorifyHeadline': ('Playfair Display', 'Scorify Headline'),
    'ScorifyMono': ('IBM Plex Mono', 'Scorify Mono'),
    'ScorifySpace': ('Orbitron', 'Scorify Space'),
    'ScorifyTerminal': ('Share Tech Mono', 'Scorify Terminal'),
}
# What the name table calls the font by: family, unique id, full name, PostScript name, typographic family, compatible name, PostScript prefix.
NAMING_IDS = (1, 3, 4, 6, 16, 18, 25)


def used_characters():
    chars = set()
    for path in (ROOT / 'src').rglob('*.ts*'):
        if '__tests__' in path.parts:
            continue
        chars.update(ch for ch in path.read_text(encoding='utf-8') if ord(ch) > 0x7E)
    return {ord(ch) for ch in chars}


def source_name(name):
    """The file name of the font a bundled one comes from: « IBMPlexMono_700Bold » for « ScorifyMono_700Bold »."""
    family, style = name.split('_')
    original, _ = OWN_NAMES.get(family, (family, None))
    return f'{original.replace(" ", "")}_{style}'


def bundled_fonts():
    """The fonts the app bundles, each with its source file; fails rather than subset nothing."""
    names = re.findall(r"^  (\w+): require\('@/assets/fonts/subset/\1\.ttf'\)", (ROOT / 'src' / 'theme' / 'fonts.ts').read_text(encoding='utf-8'), re.M)
    if not names:
        raise SystemExit('No font found in src/theme/fonts.ts: its fontAssets entries no longer read as expected')
    fonts = []
    for name in names:
        sources = list((ROOT / 'node_modules' / '@expo-google-fonts').glob(f'*/*/{source_name(name)}.ttf'))
        if len(sources) != 1:
            raise SystemExit(f'{source_name(name)}: expected one source file in node_modules/@expo-google-fonts, found {len(sources)}')
        fonts.append((name, sources[0]))
    return fonts


def load_sign_fonts():
    """The Noto files the signs come from, by file name; fails rather than draw a sign from nothing."""
    fonts = {file: TTFont(SIGN_SOURCES / f'{file}.ttf') for file in (STAR_AND_SUITS_FILE, ARROWS_FILE, BOLD_ARROWS_FILE)}
    for file, signs in ((STAR_AND_SUITS_FILE, STAR_AND_SUITS), (ARROWS_FILE, ARROWS), (BOLD_ARROWS_FILE, ARROWS)):
        absent = [f'U+{cp:04X}' for cp in signs if cp not in fonts[file].getBestCmap()]
        if absent:
            raise SystemExit(f'{file}: no glyph for {", ".join(absent)}')
    return fonts


def sign_file(cp, font):
    """The Noto file for a sign: the bold arrows for a bold font, the one weight of the star and suits otherwise."""
    if cp in STAR_AND_SUITS:
        return STAR_AND_SUITS_FILE
    return BOLD_ARROWS_FILE if font['OS/2'].usWeightClass >= BOLD_FROM_WEIGHT else ARROWS_FILE


def fixed_pitch_cell(font):
    """The advance width every glyph of a fixed-pitch font shares, or None for a proportional font."""
    return font['hmtx'][font.getBestCmap()[0x20]][0] if font['post'].isFixedPitch else None


def sign_placement(outline, advance, unit_scale, cell):
    """The scale, horizontal shift and advance width of a sign in the target font.

    A proportional font keeps Noto's advance and side bearings, scaled to the target's units per em.
    A fixed-pitch font gets the cell as advance, the sign shrunk to fit it and centred, so columns stay aligned.
    """
    if cell is None:
        return unit_scale, 0, round(advance * unit_scale)
    ink = outline.xMax - outline.xMin
    scale = min(unit_scale, cell * MONO_INK_SHARE / ink)
    return scale, (cell - ink * scale) / 2 - outline.xMin * scale, cell


def redraw_sign(source, cp, unit_scale, cell):
    """The Noto glyph of a sign redrawn at the target's size, with its advance width."""
    name = source.getBestCmap()[cp]
    outline = source['glyf'][name]
    if outline.isComposite():
        raise SystemExit(f'U+{cp:04X}: Noto draws it as a composite glyph, which the merge does not copy')
    outline.recalcBounds(source['glyf'])
    scale, shift, advance = sign_placement(outline, source['hmtx'][name][0], unit_scale, cell)
    pen = TTGlyphPen(None)
    source.getGlyphSet()[name].draw(TransformPen(pen, (scale, 0, 0, scale, shift, 0)))
    return pen.glyph(), advance


def add_sign(font, cp, glyph, advance):
    """Appends the glyph under a new name and maps the code point to it in every Unicode cmap subtable."""
    name = f'uni{cp:04X}'
    if name in font.getGlyphOrder():
        raise SystemExit(f'{name}: the font already has a glyph of that name')
    glyph.recalcBounds(font['glyf'])
    if not font['hhea'].descent <= glyph.yMin <= glyph.yMax <= font['hhea'].ascent:
        raise SystemExit(f'{name}: the sign leaves the font line ({glyph.yMin}..{glyph.yMax})')
    font.setGlyphOrder([*font.getGlyphOrder(), name])
    font['glyf'][name] = glyph
    font['hmtx'][name] = (advance, glyph.xMin)
    for table in font['cmap'].tables:
        if table.isUnicode() and table.format in (4, 12):
            table.cmap[cp] = name


def add_notice(font):
    """Credits Noto in the copyright notice (name ID 0), where the font keeps its own authors' OFL notice."""
    for record in font['name'].names:
        if record.nameID == 0:
            record.string = f'{record.toUnicode()} {NOTO_NOTICE}'


def add_missing_signs(font, sign_fonts):
    """Merges the signs the font lacks and returns them; the ones it has, arrows included, stay its own."""
    cell = fixed_pitch_cell(font)
    present = font.getBestCmap()
    added = []
    for cp in (cp for cp in (*STAR_AND_SUITS, *ARROWS) if cp not in present):
        source = sign_fonts[sign_file(cp, font)]
        unit_scale = font['head'].unitsPerEm / source['head'].unitsPerEm
        glyph, advance = redraw_sign(source, cp, unit_scale, cell)
        add_sign(font, cp, glyph, advance)
        added.append(cp)
    if added:
        add_notice(font)
    return added


def add_narrow_space(font):
    """Adds the narrow no-break space the font lacks, as wide as the cell in a fixed-pitch font."""
    present = font.getBestCmap()
    if NARROW_NO_BREAK_SPACE in present:
        return
    word_space = font['hmtx'][present[0x20]][0]
    advance = fixed_pitch_cell(font) or round(word_space * NARROW_SPACE_SHARE)
    add_sign(font, NARROW_NO_BREAK_SPACE, TTGlyphPen(None).glyph(), advance)


def take_own_name(font, name):
    """Replaces a reserved font name by the app's own; the copyright, licence and trademark notices stay as they are."""
    family = name.split('_')[0]
    if family not in OWN_NAMES:
        return
    original, own = OWN_NAMES[family]
    for record in font['name'].names:
        if record.nameID in NAMING_IDS:
            record.string = record.toUnicode().replace(original, own).replace(original.replace(' ', ''), family)


def copy_licence(name, source):
    """Writes the licence its package gives a font, under the family's name in the app."""
    licence = (source.parent.parent / 'LICENSE_FONT').read_text(encoding='utf-8')
    (LICENCES / f'{name.split("_")[0]}.txt').write_text(licence, encoding='utf-8')


def main():
    unicodes = {cp for lo, hi in RANGES for cp in range(lo, hi + 1)} | used_characters()
    fonts = bundled_fonts()
    sign_fonts = load_sign_fonts()
    OUT.mkdir(parents=True, exist_ok=True)
    LICENCES.mkdir(parents=True, exist_ok=True)
    options = subset.Options()
    options.layout_features = ['*']  # keep kerning, ligatures and other OpenType features
    options.name_IDs = ['*']
    options.notdef_outline = True
    before = after = 0
    for name, source in fonts:
        target = OUT / f'{name}.ttf'
        font = subset.load_font(str(source), options)
        subsetter = subset.Subsetter(options)
        subsetter.populate(unicodes=unicodes)
        subsetter.subset(font)
        added = add_missing_signs(font, sign_fonts)
        add_narrow_space(font)
        take_own_name(font, name)
        copy_licence(name, source)
        subset.save_font(font, str(target), options)
        before += source.stat().st_size
        after += target.stat().st_size
        print(f'{name:28} {source.stat().st_size / 1024:6.0f} Ko -> {target.stat().st_size / 1024:5.0f} Ko  {"".join(map(chr, added))}')
    print(f'Total {before / 1024:.0f} Ko -> {after / 1024:.0f} Ko')


if __name__ == '__main__':
    main()
