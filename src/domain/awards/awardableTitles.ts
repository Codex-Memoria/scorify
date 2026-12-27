import { traitsOf } from '@/domain/game/calculators';
import type { Counting } from '@/domain/game/counting';
import { countingOf } from '@/domain/game/counting';
import { isWonByLastStanding } from '@/domain/game/decidedWinner';
import type { Game } from '@/domain/game/types';
import type { CatalogTitle, TitleId } from './titleCatalog';
import { TITLES } from './titleCatalog';

/**
 * Titles whose condition reads how many points a seat scored, not where it finished. In a finish
 * order those points are only the seats minus the place, so each would read the places as a score:
 * a gap of one place is « 1 point », a round's score is a place.
 */
export const SCORE_READING_TITLES: ReadonlySet<TitleId> = new Set<TitleId>([
  // The winner's total against the runner-up's, as a ratio.
  'otherDimension',
  'merciless',
  'crushing',
  'comfortable',
  // The gap between the two best totals, which a finish order makes 1 whatever the game.
  'photoFinish',
  'heartbreak',
  // The gap to a total close above or far below, which a finish order makes a number of places.
  'almost',
  'lostFromSight',
  // A total against the target, below zero, or against the totals of earlier games.
  'bullseye',
  'inTheRed',
  'personalBest',
  // One round's score, or how the round scores spread.
  'bestRound',
  'worstRound',
  'blank',
  'metronome',
  'diesel',
  'fireworks',
]);

/** Titles that read a small gap to the seat just ahead: counted in wins, that gap is one win, which fits nearly every seat. */
const WINS_GAP_TITLES: ReadonlySet<TitleId> = new Set<TitleId>(['almost']);

/**
 * Titles that claim a gap or a tie of the final totals, the best score of the last round, or a rise,
 * a fall or a count of changes in the standing by totals. In a game won by the last player in, the
 * players out are reset to 0 and the places come from who stayed in: these titles would read that
 * reset as play.
 */
export const STANDING_TITLES: ReadonlySet<TitleId> = new Set<TitleId>([
  'photoFinish',
  'heartbreak',
  'twins',
  'miracle',
  'lastGasp',
  'lateSurge',
  'closer',
  'sleeper',
  'neckAndNeck',
  'comeback',
  'climber',
  'slide',
  'fadeOut',
  'bigDive',
  'bigJump',
  'rollerCoaster',
  'nailBiter',
]);

/** Titles that read one round's score or how the rounds spread: in a game counted point by point a round scores for one seat, and the 0 of the others says nothing of their play. */
const POINT_ROUND_TITLES: ReadonlySet<TitleId> = new Set<TitleId>(['bestRound', 'worstRound', 'blank', 'metronome', 'diesel', 'fireworks']);

/** Titles that read a 0 as a round played for nothing: where a round is one seat's turn, it is the turn of another. */
export const IDLE_SEAT_TITLES: ReadonlySet<TitleId> = new Set<TitleId>(['blank', 'metronome']);

const NO_TITLES: ReadonlySet<TitleId> = new Set();

/** The titles that cannot be awarded for each way of counting; points, which every title was written for, excludes none. */
const EXCLUDED: Readonly<Record<Counting, ReadonlySet<TitleId>>> = {
  points: NO_TITLES,
  wins: WINS_GAP_TITLES,
  finishOrder: SCORE_READING_TITLES,
  perPoint: POINT_ROUND_TITLES,
};

/** The titles `game` can award: all but those its way of counting excludes (EXCLUDED), those a round of one seat misleads and, when the last player in won it, STANDING_TITLES. */
export function awardableTitles(game: Pick<Game, 'participants' | 'rounds' | 'rulesSnapshot'>): readonly CatalogTitle[] {
  const excluded = new Set([
    ...EXCLUDED[countingOf(game.rulesSnapshot)],
    ...(traitsOf(game.rulesSnapshot).turnPerSeat ? IDLE_SEAT_TITLES : NO_TITLES),
    ...(isWonByLastStanding(game) ? STANDING_TITLES : NO_TITLES),
  ]);

  return excluded.size === 0 ? TITLES : TITLES.filter(({ id }) => !excluded.has(id));
}
