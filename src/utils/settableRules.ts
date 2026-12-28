import { getCatalogGame } from '@/catalog/entries';
import type { CatalogExpansion } from '@/catalog/types';
import { isFinishOrder } from '@/domain/game/counting';
import { rulesOpeningOf } from '@/domain/game/rulesAmendment';
import type { Game, Rules } from '@/domain/game/types';
import { isOffered } from '@/utils/expansionEdit';

/** What decides, besides its rules, what the rules card has to set for a game. */
export interface SettableRulesInput {
  readonly isQuick: boolean;
  readonly expansions: readonly CatalogExpansion[];
}

/**
 * Whether the rules card has anything to set: not for a saved finish order, nor for a game scored once at the
 * end that offers no expansion, whose card only holds a note.
 */
export function hasSettableRules(rules: Readonly<Rules>, { isQuick, expansions }: Readonly<SettableRulesInput>): boolean {
  if (isQuick || expansions.some((expansion) => isOffered(rules, expansion))) return true;

  return !isFinishOrder(rules) && !rules.finalScoring;
}

/** Whether the menu of `game` offers to change its rules. */
export function canChangeRules(game: Readonly<Game>): boolean {
  const { kind } = rulesOpeningOf(game);
  if (kind !== 'all') return kind === 'end';
  const expansions = getCatalogGame(game.catalogId)?.expansions ?? [];

  return hasSettableRules(game.rulesSnapshot, { isQuick: game.templateId === null, expansions });
}
