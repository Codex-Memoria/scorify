import { QUICK_RULES } from '@/domain/game/scoring';
import type { Game, Rules } from '@/domain/game/types';
import { seatIdsOf } from './seats';
import { testApp } from './testApp';

const FINISH_ORDER_RULES: Rules = { ...QUICK_RULES, calculator: 'finishOrder', allowNegative: false, minPlayers: 2 };

/** A game of Uno by finish order, played by guests in one round: the first name finishes first, the last one last. */
export async function playFinishOrder(names: readonly string[]): Promise<Game> {
  const { services } = testApp();
  const game = await services.games.start({
    templateId: null,
    name: 'Uno',
    rules: FINISH_ORDER_RULES,
    participants: names.map((guestName, color) => ({ guestName, color })),
  });
  const places = seatIdsOf(game, names.length).map((id, i) => [id, names.length - 1 - i]);
  await services.games.submitRound(game.id, Object.fromEntries(places));
  return game;
}
