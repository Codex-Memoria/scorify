import { describe, expect, it } from '@jest/globals';
import { existsSync, readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { LOCALES } from '@/lib/format';
import type { Locale } from '@/lib/format';
import { keysOf } from '@/lib/records';
import { themeIn } from '@/theme/fontStandIns';
import type { FontName } from '@/theme/fonts';
import { fontAssets } from '@/theme/fonts';
import { themeList } from '@/theme/themes';
import { fontCodePoints } from '@/test/fontCmap';

const ROOT = join(__dirname, '../../..');
const FONTS = join(ROOT, 'assets/fonts/subset');

/**
 * The letters a language writes in the app: its dictionary, its catalogue texts and its translated
 * game guides (src/catalog/translations, for the languages other than French and English). Punctuation,
 * symbols a font lacks (« », −, ✕) are drawn by the system face without breaking a word, and the
 * ordinal signs ª º sit apart from the number they follow.
 */
function lettersOf(locale: Locale): Set<string> {
  const catalogue = readdirSync(join(ROOT, 'src/catalog/games')).map((name) => readFileSync(join(ROOT, 'src/catalog/games', name), 'utf8'));
  const guides = join(ROOT, `src/catalog/translations/${locale}.ts`);
  const texts = [
    readFileSync(join(ROOT, `src/i18n/${locale}.ts`), 'utf8'),
    ...catalogue.flatMap((source) => textsIn(source, locale)),
    ...(existsSync(guides) ? [readFileSync(guides, 'utf8')] : []),
  ];
  return new Set(
    texts
      .join('')
      .match(/\p{L}/gu)
      ?.filter((ch) => !'ªº'.includes(ch)) ?? []
  );
}

/** The string literals of `source` written for `locale`, such as `fr: '…'`. */
function textsIn(source: string, locale: Locale): string[] {
  return [...source.matchAll(new RegExp(`\\b${locale}: '((?:[^'\\\\]|\\\\.)*)'`, 'g'))].map((m) => m[1] ?? '');
}

const codePoints = new Map(keysOf(fontAssets).map((font) => [font, fontCodePoints(readFileSync(join(FONTS, `${font}.ttf`)))]));
const missing = (font: FontName, letters: Iterable<string>): string[] =>
  [...letters].filter((ch) => !codePoints.get(font)?.has(ch.codePointAt(0) ?? 0));

/**
 * What every font draws itself. The system draws a missing star, suit or arrow in its emoji face and its own colour, and
 * a missing narrow no-break space in its text face, along with the « ! » or « ? » that follows it.
 */
const SIGNS = { 'U+202F': 0x202f, '★': 0x2605, '♠': 0x2660, '♣': 0x2663, '♥': 0x2665, '♦': 0x2666, '↑': 0x2191, '↓': 0x2193, '→': 0x2192 };

describe('bundled fonts', () => {
  it.each(readdirSync(FONTS).filter((name) => name.endsWith('.ttf')))('%s draws the signs of the app itself', (file) => {
    const drawn = fontCodePoints(readFileSync(join(FONTS, file)));
    const lacking = Object.entries(SIGNS).filter(([, codePoint]) => !drawn.has(codePoint));
    expect(lacking.map(([sign]) => sign)).toEqual([]);
  });
});

describe('theme fonts', () => {
  it('read the letters of the translated game guides', () => {
    // « Ź » is written only in the Polish guides (« Źródła różnią się… »).
    expect(lettersOf('pl').has('Ź')).toBe(true);
  });

  it.each(LOCALES)('draw every letter of %s, through their stand-ins', (locale) => {
    const letters = lettersOf(locale);
    const gaps = themeList.flatMap((theme) =>
      Object.entries(themeIn(theme, locale).fonts).flatMap(([role, font]) => {
        if (typeof font !== 'string') return [];
        const lacking = missing(font, letters);
        return lacking.length ? [`${theme.id} ${role} ${font}: ${lacking.join('')}`] : [];
      })
    );
    expect(gaps).toEqual([]);
  });
});
