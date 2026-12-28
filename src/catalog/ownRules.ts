import type { Game, GameTemplate, Rules } from '@/domain/game/types';
import { templateRules } from '@/domain/game/templateRules';
import { withCatalogSheet } from './entries';
import type { CatalogGame } from './types';

/**
 * The rules a game to play has of its own, those of its template on its catalogue sheet or else of its catalogue
 * entry: what a game's target and round limit are compared with. None for a quick game.
 */
export function ownRulesOf(template: GameTemplate | undefined, entry: CatalogGame | undefined): Rules | undefined {
  return template ? withCatalogSheet(templateRules(template), entry) : entry?.rules;
}

/**
 * The rules another game like `game` starts from: its own, on the lines its template has since or else on its
 * catalogue sheet when it was played without saying anything of lines (decision 0042).
 */
export function replayRulesOf(
  game: Readonly<Pick<Game, 'rulesSnapshot'>>,
  template: GameTemplate | undefined,
  entry: CatalogGame | undefined
): Rules {
  const rules = game.rulesSnapshot;
  const chosen = template?.sheetLines;
  const isSilent = rules.sheetLines === undefined && rules.finalScoring;

  return withCatalogSheet(isSilent && chosen ? { ...rules, sheetLines: chosen } : rules, entry);
}
