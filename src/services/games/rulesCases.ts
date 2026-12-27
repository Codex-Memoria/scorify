import { entrySheet } from '@/domain/game/entrySheet';
import type { GameId } from '@/domain/game/ids';
import { withAmendedRules } from '@/domain/game/rulesAmendment';
import type { Game, Rules } from '@/domain/game/types';
import type { GameContext } from './gameContext';
import { forgettingRemovedRound } from './gameContext';

/** Gives a running game what can still change of `rules` (GamesService.changeRules). */
export async function changeRules(
  { requireGame, putGame, drafts, nowMs, store }: GameContext,
  gameId: GameId,
  rules: Readonly<Rules>
): Promise<Game> {
  const game = requireGame(gameId);
  const amended = withAmendedRules(game, rules, nowMs());
  const isOnAnotherSheet = game.rounds.length === 0 && entrySheet(amended) !== entrySheet(game);
  const saved = await putGame(amended, isOnAnotherSheet ? forgettingRemovedRound(store, gameId) : undefined);
  // What is typed for the first round only fits the sheet it was typed on; after the save, so a failed one keeps it.
  if (isOnAnotherSheet) drafts.clear(gameId);

  return saved;
}
