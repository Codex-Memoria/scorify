import { itemAt, onlyItem } from '@/lib/list';
import { seededRandom } from '@/lib/random';
import type { Timeline, TimelineGame } from './timeline';
import { buildTimeline, lastRankAt, rankAt, rowsAt, soleLastAt, soleLeaderAt, totalAt, uniqueBest } from './timeline';
import { traitsOf } from '@/domain/game/calculators';
import type { GameId, ParticipantId } from '@/domain/game/ids';

/** What just happened in a round, told like a commentator: one highlight per round at most. */

/** The kinds of moment a round highlight tells. */
export type RoundHighlightId =
  | 'takesLead'
  | 'allTied'
  | 'caughtUp'
  | 'roundStreak'
  | 'bestRoundYet'
  | 'breakaway'
  | 'gapClosed'
  | 'bigClimb'
  | 'bigDrop'
  | 'doubleUp'
  | 'leavesLast'
  | 'newLast'
  | 'reverseRound'
  | 'blankRound';

/** Highlights about one seat, every one but the table-wide `allTied`. */
type SeatHighlightId = Exclude<RoundHighlightId, 'allTied'>;

/** What a seat detector finds. */
interface SeatFound {
  readonly participantId: ParticipantId;
  /** The figure the text quotes: rounds in a row, a round score, a gap in points or places. */
  readonly value?: number;
}

/** A round's highlight: the table-wide `allTied`, or a seat's highlight with the figure its text quotes. */
export type RoundHighlight = { readonly id: 'allTied' } | ({ readonly id: SeatHighlightId } & SeatFound);

/** A round streak this long is worth telling. */
const STREAK = 3;
/** Moves of fewer places are ordinary. */
const BIG_MOVE = 2;

/** A timeline plus, for each round, the best score of any earlier round (`sign`-adjusted). */
type HighlightTimeline = Timeline & { readonly bestBefore: readonly number[] };

/** Finds what a seat highlight is about; {@link seat} names it. */
type SeatDetector = (t: HighlightTimeline, round: number) => SeatFound | undefined;
type Detector = (t: HighlightTimeline, round: number) => RoundHighlight | undefined;

/** The sole leader of a round and the sole runner-up. */
interface LeaderPair {
  readonly leader: ParticipantId;
  readonly chaser: ParticipantId;
}

const takesLead: SeatDetector = (t, k) => {
  const now = soleLeaderAt(t, k);
  return now !== undefined && now !== soleLeaderAt(t, k - 1) ? { participantId: now } : undefined;
};

/** The sole leader is caught: still first, but sharing the top now. */
const caughtUp: SeatDetector = (t, k) => {
  const before = soleLeaderAt(t, k - 1);
  const caught = before !== undefined && soleLeaderAt(t, k) === undefined && rankAt(t, k, before) === 1;
  return caught ? { participantId: before } : undefined;
};

const roundScore = (t: Timeline, k: number, id: ParticipantId) => itemAt(t.game.rounds, k, 'Game rounds').scores[id] ?? 0;

const roundStreak: SeatDetector = (t, k) => {
  const winner = t.roundWinners[k];
  if (winner === undefined) return undefined;
  let run = 1;
  while (run <= k && t.roundWinners[k - run] === winner) run += 1;
  return run >= STREAK ? { participantId: winner, value: run } : undefined;
};

/** This round's top score beats every earlier round of the game. */
const bestRoundYet: SeatDetector = (t, k) => {
  const winner = t.roundWinners[k];
  if (winner === undefined || k < 2) return undefined;
  const score = roundScore(t, k, winner);
  return t.sign * score > itemAt(t.bestBefore, k, 'Best score before each round') ? { participantId: winner, value: score } : undefined;
};

/** The seat that moved the most places in one direction, when it alone did and by enough. */
function biggestMove(t: Timeline, k: number, direction: 1 | -1): SeatFound | undefined {
  const moves = t.game.participants.map((p) => ({ id: p.id, places: direction * (rankAt(t, k - 1, p.id) - rankAt(t, k, p.id)) }));
  const most = Math.max(...moves.map((m) => m.places));
  const top = onlyItem(moves.filter((m) => m.places === most));
  return most >= BIG_MOVE && top ? { participantId: top.id, value: most } : undefined;
}

/** Last after `round`, alone or tied. */
const isLastAt = (t: Timeline, round: number, id: ParticipantId) => rankAt(t, round, id) === lastRankAt(t, round);

const newLast: SeatDetector = (t, k) => {
  const now = soleLastAt(t, k);
  return t.seats >= 3 && now !== undefined && now !== soleLastAt(t, k - 1) ? { participantId: now } : undefined;
};

/** Every total is the same, and was not before. */
const allTied: Detector = (t, k) => {
  const equal = (round: number) => new Set(rowsAt(t, round).map((r) => r.total)).size === 1;
  return equal(k) && !equal(k - 1) ? { id: 'allTied' } : undefined;
};

const gapToLeader = (t: Timeline, k: number, pair: LeaderPair) => Math.abs(totalAt(t, k, pair.leader) - totalAt(t, k, pair.chaser));

/** The same leader, alone, after both rounds, and the sole runner-up now. */
function leaderAndChaser(t: Timeline, k: number): LeaderPair | undefined {
  const leader = soleLeaderAt(t, k);
  const second = onlyItem(rowsAt(t, k).filter((r) => r.rank === 2));
  if (leader === undefined || leader !== soleLeaderAt(t, k - 1) || !second) return undefined;
  return { leader, chaser: second.participant.id };
}

/** The leader at least doubles a lead over the runner-up. */
const breakaway: SeatDetector = (t, k) => {
  const pair = leaderAndChaser(t, k);
  if (!pair) return undefined;
  const before = gapToLeader(t, k - 1, pair);
  const now = gapToLeader(t, k, pair);
  return before > 0 && now >= 2 * before ? { participantId: pair.leader, value: now } : undefined;
};

/** The runner-up at least halves the gap to the leader. */
const gapClosed: SeatDetector = (t, k) => {
  const pair = leaderAndChaser(t, k);
  if (!pair) return undefined;
  const before = gapToLeader(t, k - 1, pair);
  const now = gapToLeader(t, k, pair);
  return now > 0 && now * 2 <= before ? { participantId: pair.chaser, value: now } : undefined;
};

/** One round worth at least the whole total before it, where points are good. */
const doubleUp: SeatDetector = (t, k) => {
  if (t.sign === -1) return undefined;
  const doubled = (id: ParticipantId) => totalAt(t, k - 1, id) > 0 && roundScore(t, k, id) >= totalAt(t, k - 1, id);
  const best = uniqueBest(t, (id) => (doubled(id) ? roundScore(t, k, id) : -Infinity));
  return best !== undefined && doubled(best) ? { participantId: best, value: roundScore(t, k, best) } : undefined;
};

/** The sole last place hands the lantern on, without merely sharing it now. */
const leavesLast: SeatDetector = (t, k) => {
  const before = soleLastAt(t, k - 1);
  return t.seats >= 3 && before !== undefined && !isLastAt(t, k, before) ? { participantId: before } : undefined;
};

/** The heaviest loss of the round, as a positive number of points, where points are good. */
const reverseRound: SeatDetector = (t, k) => {
  if (t.sign === -1) return undefined;
  const worst = uniqueBest(t, (id) => -roundScore(t, k, id));
  return worst !== undefined && roundScore(t, k, worst) < 0 ? { participantId: worst, value: -roundScore(t, k, worst) } : undefined;
};

/** The only one to score nothing while everyone else scored, where points are good and every seat plays the round. */
const blankRound: SeatDetector = (t, k) => {
  if (t.sign === -1 || traitsOf(t.game.rulesSnapshot).turnPerSeat) return undefined;
  const blank = onlyItem(t.game.participants.filter((p) => roundScore(t, k, p.id) === 0));
  const others = t.game.participants.filter((p) => roundScore(t, k, p.id) > 0);
  return blank && others.length === t.seats - 1 ? { participantId: blank.id } : undefined;
};

/** Turns a seat detector into a detector of the highlight `id`. */
const seat =
  (id: SeatHighlightId, detector: SeatDetector): Detector =>
  (t, k) => {
    const found = detector(t, k);
    return found && { id, ...found };
  };

/** Most telling first. */
const DETECTORS: readonly Detector[] = [
  seat('takesLead', takesLead),
  allTied,
  seat('caughtUp', caughtUp),
  seat('roundStreak', roundStreak),
  seat('bestRoundYet', bestRoundYet),
  seat('bigClimb', (t, k) => biggestMove(t, k, 1)),
  seat('bigDrop', (t, k) => biggestMove(t, k, -1)),
  seat('breakaway', breakaway),
  seat('gapClosed', gapClosed),
  seat('doubleUp', doubleUp),
  seat('leavesLast', leavesLast),
  seat('newLast', newLast),
  seat('reverseRound', reverseRound),
  seat('blankRound', blankRound),
];

function highlightTimeline(game: TimelineGame): HighlightTimeline {
  const t = buildTimeline(game);
  let best = -Infinity;
  const bestBefore = game.rounds.map((round) => {
    const before = best;
    for (const p of game.participants) best = Math.max(best, t.sign * (round.scores[p.id] ?? 0));
    return before;
  });
  return { ...t, bestBefore };
}

/** The most telling highlight of a round: detectors run in order and stop at the first match. */
function mostTelling(t: HighlightTimeline, round: number): RoundHighlight | undefined {
  if (round < 1 || t.seats < 2) return undefined;
  for (const detect of DETECTORS) {
    const found = detect(t, round);
    if (found) return found;
  }
  return undefined;
}

/** The most telling highlight of the latest round, if anything stood out. */
export function latestHighlight(game: TimelineGame): RoundHighlight | undefined {
  return mostTelling(highlightTimeline(game), game.rounds.length - 1);
}

/** The most telling highlight of each round that had one, with its 0-based round, for the timeline of a whole game. */
export function gameHighlights(game: TimelineGame): (RoundHighlight & { readonly round: number })[] {
  const t = highlightTimeline(game);
  return game.rounds.flatMap((_, round) => {
    const highlight = mostTelling(t, round);
    return highlight ? [{ ...highlight, round }] : [];
  });
}

/** A highlight to word: where it came up, which one it is, and how many wordings it has. */
export interface HighlightVariantInput {
  readonly gameId: GameId;
  readonly round: number;
  readonly id: RoundHighlightId;
  readonly variants: number;
}

/**
 * Which of a highlight's `variants` words it, the same for a given game, round and highlight, so the
 * live banner and the end-screen timeline agree.
 */
export function highlightVariant({ gameId, round, id, variants }: HighlightVariantInput): number {
  return Math.floor(seededRandom(`${gameId}:${round}:${id}`)() * variants);
}
