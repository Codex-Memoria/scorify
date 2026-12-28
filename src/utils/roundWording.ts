import type { Rules } from '@/domain/game/types';
import { traitsOf } from '@/domain/game/calculators';
import { isFinishOrder } from '@/domain/game/counting';
import type { Dict } from '@/i18n';
import type { RoundWords } from '@/i18n/roundWords';

/** How a game names its rounds everywhere outside their entry sheet, a score of a round said as screens write it. */
export interface RoundWording extends Omit<RoundWords, 'cellA11y'> {
  /** What a screen reader says of a seat's score in round `index`. */
  readonly cellA11y: (name: string, index: number, score: number) => string;
  /** A seat's score written out with its unit, where a bare figure would be read as something else; none where the figure says it. */
  readonly scoreText: (score: number) => string | undefined;
}

/**
 * The words for a game's rounds, by the noun its calculator gives them. A finish order is one round placing
 * every seat, which the table calls the order: its score sheet says « le classement », never « tour 1 », and its
 * scores are « points de classement », where a bare 3 beside the first seat of four would read as a place.
 */
export function roundWordingOf(tr: Dict, rules: Readonly<Pick<Rules, 'calculator'>>): RoundWording {
  const { roundNoun } = traitsOf(rules);
  const words = tr.roundWords[roundNoun === 'visit' ? 'round' : roundNoun];
  const wording: RoundWording = {
    ...words,
    cellA11y: (name, index, score) => words.cellA11y(name, index, tr.format.score(score)),
    scoreText: () => undefined,
  };
  if (!isFinishOrder(rules)) return wording;
  return {
    ...wording,
    detail: () => tr.finishOrder.detail,
    title: () => tr.finishOrder.title,
    actionsA11y: () => tr.finishOrder.actionsA11y,
    cellA11y: (name, _index, score) => `${name}, ${tr.finishOrder.points(score)}`,
    scoreText: tr.finishOrder.points,
    removed: () => tr.finishOrder.removed,
  };
}
