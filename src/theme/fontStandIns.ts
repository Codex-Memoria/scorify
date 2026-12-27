import type { Locale } from '@/lib/format';
import { keysOf } from '@/lib/records';
import type { FontName } from './fonts';
import type { Theme } from './theme.types';

/**
 * Fonts that lack letters a language writes, with the bundled font of the same spirit drawn in that
 * language instead, so no word mixes two faces. src/theme/__tests__/glyphs.test.ts reads every
 * font's character map and keeps this table true.
 */
export const FONT_STAND_INS: Readonly<Partial<Record<FontName, { readonly locales: readonly Locale[]; readonly by: FontName }>>> = {
  ScorifyTerminal_400Regular: { locales: ['pl'], by: 'DMMono_400Regular' },
  ScorifySpace_700Bold: { locales: ['pl'], by: 'Exo2_700Bold' },
  ScorifySpace_900Black: { locales: ['pl'], by: 'Exo2_800ExtraBold' },
  ScorifyCalligraphic_700Bold: { locales: ['pl'], by: 'ScorifyCalligraphic_400Regular' },
};

/** The font drawn for `font` in `locale`: itself, or its stand-in where it lacks the language's letters. */
export function fontIn(font: FontName, locale: Locale): FontName {
  const standIn = FONT_STAND_INS[font];
  return standIn?.locales.includes(locale) ? standIn.by : font;
}

/** `theme` with each of its fonts as drawn in `locale`; the same object when none changes. */
export function themeIn(theme: Theme, locale: Locale): Theme {
  const f = theme.fonts;
  const fonts: Theme['fonts'] = {
    ...f,
    display: fontIn(f.display, locale),
    displayBold: fontIn(f.displayBold, locale),
    body: fontIn(f.body, locale),
    bodyMedium: fontIn(f.bodyMedium, locale),
    bodySemi: fontIn(f.bodySemi, locale),
    bodyBold: fontIn(f.bodyBold, locale),
    bodyHeavy: fontIn(f.bodyHeavy, locale),
    mono: fontIn(f.mono, locale),
    monoBold: fontIn(f.monoBold, locale),
  };
  const changed = keysOf(fonts).some((role) => fonts[role] !== f[role]);
  return changed ? { ...theme, fonts } : theme;
}
