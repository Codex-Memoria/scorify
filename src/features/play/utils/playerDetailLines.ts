import { isFinishOrder } from '@/domain/game/counting';
import type { Rules } from '@/domain/game/types';
import type { SeatGameDetail } from '@/domain/stats/seatGameDetail';
import type { Dict } from '@/i18n';
import { roundWordingOf } from '@/utils/roundWording';

/** One figure of a player's detail: what it measures, and its value written out. */
export interface DetailLine {
  readonly label: string;
  readonly value: string;
}

/**
 * The six lines of a player's detail on a game, in the order of decision 0017: rounds in
 * the lead, best, worst and average score, longest streak, gap to first. A game without rounds has none.
 * The average is rounded to the nearest whole point, as scores are whole numbers. A finish order has
 * none: it is one round, so what is measured round by round says nothing, and its gap to first is its
 * place less one, which the sheet's header already tells.
 */
export function playerDetailLines(tr: Dict, detail: SeatGameDetail, rules: Readonly<Pick<Rules, 'calculator'>>): readonly DetailLine[] {
  const { scores } = detail;
  if (!scores || isFinishOrder(rules)) return [];
  const { format, end } = tr;
  const words = roundWordingOf(tr, rules);
  return [
    { label: words.inLead, value: end.detail.roundsInLeadValue(detail.roundsInLead, detail.rounds) },
    { label: end.detail.bestScore, value: format.score(scores.best) },
    { label: end.detail.worstScore, value: format.score(scores.worst) },
    { label: end.detail.averageScore, value: format.score(Math.round(scores.average)) },
    { label: end.detail.longestStreak, value: words.count(detail.longestLeadStreak) },
    { label: end.detail.gapToFirst, value: format.score(detail.gapToFirst) },
  ];
}
