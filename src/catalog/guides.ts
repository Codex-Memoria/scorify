import type { Locale } from '@/lib/format';
import type { CatalogGame, Localized } from './types';
import type { GameText, GuideTranslations } from './translations/types';
import de from './translations/de';
import es from './translations/es';
import it from './translations/it';
import nl from './translations/nl';
import pl from './translations/pl';
import pt from './translations/pt';

/** Guides written in French and English live with each game; the other languages live apart. */
export const GUIDE_TRANSLATIONS: Readonly<Record<Exclude<Locale, 'fr' | 'en'>, GuideTranslations>> = { de, es, it, pt, nl, pl };

/** What a box is called in this language: its French name in French, its English one elsewhere. */
export function boxName(name: Localized, locale: Locale): string {
  return locale === 'fr' ? name.fr : name.en;
}

/**
 * A game's name and guide in this language: from the game itself in French and English, from its
 * full translation otherwise (translations.test.ts checks their texts are filled and their variants match the game's).
 */
export function guideText(game: CatalogGame, locale: Locale): GameText {
  if (locale !== 'fr' && locale !== 'en') return GUIDE_TRANSLATIONS[locale][game.id];
  const pick = (text: Localized): string => text[locale];
  return {
    name: pick(game.name),
    summary: pick(game.summary),
    scoringHelp: pick(game.scoringHelp),
    ...(game.tieBreak === undefined ? {} : { tieBreak: pick(game.tieBreak) }),
    ...(game.variants === undefined ? {} : { variants: pick(game.variants) }),
  };
}
