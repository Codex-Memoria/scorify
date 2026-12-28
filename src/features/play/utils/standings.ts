import { traitsOf } from '@/domain/game/calculators';
import { isFinishOrder } from '@/domain/game/counting';
import type { RankingEntry } from '@/domain/game/scoring';
import type { ParticipantId } from '@/domain/game/ids';
import { scoreInTurn } from '@/domain/game/rounds';
import { ranking } from '@/domain/game/scoring';
import type { Game } from '@/domain/game/types';
import { dartsVisits, visitsEach } from '@/domain/rulesets/darts/dartsState';
import { podiumEntries } from '@/features/play/utils/podiumPlaces';
import type { SpokenLine } from '@/features/play/utils/spokenLine';
import type { Dict } from '@/i18n';
import { roundWordingOf } from '@/utils/roundWording';

/** A line of the score sheet: a seat at its place, its gap to the leader and what it scored in its last turn. */
export interface Standing {
  readonly row: RankingEntry;
  /** « 6 pts derrière », or the sole leader's lead; none for places shared at the top. */
  readonly gap: string | undefined;
  /** Whether a round was played: before it, every seat ranks first and the places mean nothing. */
  readonly isRanked: boolean;
  /** Whether the line has a place and points to tell: a finish order has neither until its order is saved, other games always, a 0 being a score. */
  readonly hasScore: boolean;
  /** Whether the seat has the high score, a tie included; nobody before the first round. */
  readonly isLeader: boolean;
  /** The points the seat scored in its own latest turn (scoreInTurn); none before its first turn. */
  readonly lastTurnScore: number | undefined;
}

/**
 * The seats of `game` from first to last, each with its gap to the leader and its last turn's score;
 * a finish order has no turn to speak of, its one round being its total.
 */
export function standingsOf(tr: Dict, game: Readonly<Game>): Standing[] {
  const isRanked = game.rounds.length > 0;
  const countsRounds = !isFinishOrder(game.rulesSnapshot);
  return podiumEntries(tr, ranking(game), game.rulesSnapshot).map(({ row, gap }) => ({
    row,
    gap,
    isRanked,
    hasScore: countsRounds || isRanked,
    isLeader: isRanked && row.rank === 1,
    lastTurnScore: countsRounds ? lastTurnScore(game, row.participant.id) : undefined,
  }));
}

/**
 * The sheet's progress, « Tour 2 / 5 », and how a screen reader says it: rounds played out of the limit, ∞ without one,
 * or a darts game's visits each out of its limit; none for a finish order, which is one round placing every seat.
 */
export function sheetProgress(tr: Dict, game: Readonly<Game>): SpokenLine | undefined {
  if (isFinishOrder(game.rulesSnapshot)) return undefined;
  const limit = game.rulesSnapshot.darts?.visits;
  if (limit === undefined) {
    // A darts game never ends on its round limit (checkEnd), one round being a visit.
    const maxRounds = traitsOf(game.rulesSnapshot).roundLimit ? game.rulesSnapshot.maxRounds : undefined;
    const words = roundWordingOf(tr, game.rulesSnapshot);
    return { text: words.progress(game.rounds.length, maxRounds), a11y: words.progressA11y(game.rounds.length, maxRounds) };
  }
  const each = visitsEach(
    game.participants.map((p) => p.id),
    dartsVisits(game.rounds)
  );
  return { text: tr.darts.visitsProgress(each, limit), a11y: tr.darts.visitsProgressA11y(each, limit) };
}

/** What `seat` scored in the latest round it took part in; none before its first turn. */
function lastTurnScore(game: Readonly<Game>, seat: ParticipantId): number | undefined {
  for (let i = game.rounds.length - 1; i >= 0; i--) {
    const round = game.rounds[i];
    const score = round && scoreInTurn(round, seat);
    if (score !== undefined) return score;
  }
  return undefined;
}
