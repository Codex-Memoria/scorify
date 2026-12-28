import { isFinishOrder } from '@/domain/game/counting';
import type { Game } from '@/domain/game/types';

/** One of the end screen's tabs. */
export type EndTab = 'podium' | 'rounds' | 'chart';

/** The end screen's tabs, left to right: the result, the rounds, then the chart and its highlights. */
const END_TABS: readonly EndTab[] = ['podium', 'rounds', 'chart'];

/** The tabs of the end screen of `game`: a finish order is one round of places, which a chart and highlights would only repeat. */
export function endTabsOf(game: Readonly<Pick<Game, 'rulesSnapshot'>> | undefined): readonly EndTab[] {
  if (game && isFinishOrder(game.rulesSnapshot)) return END_TABS.filter((tab) => tab !== 'chart');
  return END_TABS;
}
