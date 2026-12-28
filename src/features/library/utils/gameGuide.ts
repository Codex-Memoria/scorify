import { guideText } from '@/catalog/guides';
import type { CatalogGame } from '@/catalog/types';
import type { GameText } from '@/catalog/translations/types';
import { templateRules } from '@/domain/game/templateRules';
import type { GameTemplate, Rules } from '@/domain/game/types';
import type { Dict } from '@/i18n';
import type { Locale } from '@/lib/format';
import type { BoxTile } from '@/features/library/utils/boxFacts';
import { boxCredits, boxTiles } from '@/features/library/utils/boxFacts';
import type { RuleLine } from '@/features/library/utils/ruleLines';
import { ruleLines } from '@/features/library/utils/ruleLines';

/** What only a catalogue game's guide shows: its texts in the language, its box and its official rules. */
export interface CatalogueFacts {
  readonly game: CatalogGame;
  readonly text: GameText;
  /** « Magilano · Alexander Bernhardt · 2015 », or « Jeu traditionnel »; none before the box is checked. */
  readonly credits: string | undefined;
  readonly tiles: readonly BoxTile[];
}

/** What a game's guide shows: its name and the rules a new game of it starts from, read out line by line. */
export interface GameGuide {
  readonly name: string;
  readonly defaults: Rules;
  readonly rules: readonly RuleLine[];
  /** Undefined for a game made by hand, which has its name and rules alone. */
  readonly catalogue: CatalogueFacts | undefined;
}

/** A catalogue game's guide: its texts in the language and its default rules (decision 0007). */
export function catalogueGuide(game: CatalogGame, tr: Dict, locale: Locale): GameGuide {
  const text = guideText(game, locale);
  return {
    name: text.name,
    defaults: game.rules,
    rules: ruleLines(game.rules, tr),
    catalogue: { game, text, credits: boxCredits(tr, game), tiles: boxTiles(tr, game) },
  };
}

/** The guide of a game made by hand: its name and its own rules (decision 0021). */
export function madeGameGuide(template: GameTemplate, tr: Dict): GameGuide {
  const rules = templateRules(template);
  return { name: template.name, defaults: rules, rules: ruleLines(rules, tr), catalogue: undefined };
}
