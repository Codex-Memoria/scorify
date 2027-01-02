import { onlyItem } from '@/lib/list';
import { traitsOf } from './calculators';
import { decidedWinnerOf } from './decidedWinner';
import type { Game, GameRound, Participant, Rules } from './types';
import type { ParticipantId } from './ids';

/** Totals, ranking, score checks and helpers for typing a round's scores. */

/** Rules of a quick game, started without a saved game: highest total wins, no target, no round limit, negatives allowed. */
export const QUICK_RULES: Rules = {
  winCondition: 'highest',
  allowNegative: true,
  scoreStep: 1,
  quickButtons: false,
  minPlayers: 1,
  maxPlayers: 12,
};

/** Rules a catalogue game or a new template starts from: highest total wins, no negatives, steps of 1, two to six players. */
export const DEFAULT_RULES: Rules = {
  winCondition: 'highest',
  allowNegative: false,
  scoreStep: 1,
  quickButtons: false,
  minPlayers: 2,
  maxPlayers: 6,
};

/** `game` as it would stand with `scores` validated as its next round. */
export function withNextRound<G extends Pick<Game, 'rounds'>>(game: G, scores: Readonly<Record<ParticipantId, number>>): G {
  return { ...game, rounds: [...game.rounds, { index: game.rounds.length + 1, scores }] };
}

/** A seat's place in the ranking, with its total and its score in the last round (null before any round). */
export interface RankingEntry {
  readonly participant: Participant;
  readonly total: number;
  /** 1-based; tied totals share the same rank (1, 1, 3). A decided winner is 1 whatever its total, the others follow from 2. */
  readonly rank: number;
  readonly lastRound: number | null;
}

type TotalFloor = Pick<Rules, 'floorAtZero'>;

/** The part of a game that totals and ranking read: its seats, its rounds and whether totals are floored. */
export type Scored = Pick<Game, 'participants' | 'rounds'> & { readonly rulesSnapshot: TotalFloor };

/** Whether a game can floor its totals: free entry with negative scores. A calculator's sheet scores its own rounds, and takes no points off a total. */
export function canFloorTotals(rules: Pick<Rules, 'allowNegative' | 'calculator'>): boolean {
  return rules.allowNegative && traitsOf(rules).floorsTotals;
}

/** `total` once `points` are added: the one place a total is floored, at 0 where the game asks for it (`floorAtZero`, which only free entry holds: applicableRules). */
export function addToTotal(total: number, points: number, rules: TotalFloor): number {
  const sum = total + points;
  return rules.floorAtZero ? Math.max(0, sum) : sum;
}

/** Every seat's total once a round of `scores` follows `sums`; a seat without a score counts 0. */
export function totalsAfter(sums: Readonly<Record<ParticipantId, number>>, scores: GameRound['scores'], game: Scored): Record<ParticipantId, number> {
  return Object.fromEntries(game.participants.map((p) => [p.id, addToTotal(totalOf(sums, p.id), scores[p.id] ?? 0, game.rulesSnapshot)]));
}

/** Each seat's total after each round, from the first to the last: one pass, so a replay never re-adds earlier rounds. */
export function runningTotals(game: Scored): Record<ParticipantId, number>[] {
  let sums = noTotals(game.participants);
  return game.rounds.map((round) => (sums = totalsAfter(sums, round.scores, game)));
}

const noTotals = (participants: Scored['participants']): Record<ParticipantId, number> => Object.fromEntries(participants.map((p) => [p.id, 0]));

/** Each seat's total by participant id once every round is added; 0 before the first. */
export function totals(game: Scored): Record<ParticipantId, number> {
  return game.rounds.reduce((sums, round) => totalsAfter(sums, round.scores, game), noTotals(game.participants));
}

/** Seat `id`'s total in `sums`, which holds every seat of the game: a missing one is a bug, so it throws. */
export function totalOf(sums: Readonly<Record<ParticipantId, number>>, id: ParticipantId): number {
  const total = sums[id];
  if (total === undefined) throw new Error(`No total for seat ${id}`);
  return total;
}

/** A round's scores: `points` for the seat `scorerId`, 0 for every other seat of `seatIds`. */
export function scoresForSeat(seatIds: readonly ParticipantId[], scorerId: ParticipantId, points: number): Record<ParticipantId, number> {
  return Object.fromEntries(seatIds.map((id) => [id, id === scorerId ? points : 0]));
}

/**
 * Ranks the seats by total, best first under the game's win condition; tied totals share a rank.
 * The seat its calculator's end names the winner (decidedWinnerOf) is first, whatever the totals.
 */
export function ranking(game: Pick<Game, 'participants' | 'rounds' | 'rulesSnapshot'>): RankingEntry[] {
  return rankTotals(game.participants, {
    sums: totals(game),
    last: game.rounds[game.rounds.length - 1],
    rules: game.rulesSnapshot,
    winner: decidedWinnerOf(game),
  });
}

/**
 * A stored game's ranking, worked out once per game object: games are never mutated (the store
 * replaces a game it changes), so an entry cannot go stale. Stats, titles and their history read it.
 */
const rankings = new WeakMap<Game, readonly RankingEntry[]>();

/** `ranking` of a stored game, cached by the game object. */
export function rankingOf(game: Game): readonly RankingEntry[] {
  let rows = rankings.get(game);
  if (!rows) {
    rows = ranking(game);
    rankings.set(game, rows);
  }
  return rows;
}

/**
 * Ranks totals already summed, so a caller walking rounds one by one does not re-add every earlier round.
 * @param options.winner - the seat placed first whatever its total; the others rank on their totals behind it.
 */
export function rankTotals(
  participants: readonly Participant[],
  {
    sums,
    last,
    rules,
    winner,
  }: {
    readonly sums: Readonly<Record<ParticipantId, number>>;
    readonly last: Pick<GameRound, 'scores'> | undefined;
    readonly rules: Pick<Rules, 'winCondition'>;
    readonly winner?: ParticipantId | undefined;
  }
): RankingEntry[] {
  const isWinner = ({ participant }: { readonly participant: Participant }): boolean => participant.id === winner;
  const sorted = participants
    .map((participant) => ({ participant, total: totalOf(sums, participant.id) }))
    .sort(
      (a, b) => Number(isWinner(b)) - Number(isWinner(a)) || Number(isBetter(b.total, a.total, rules)) - Number(isBetter(a.total, b.total, rules))
    );
  const contenders = sorted.filter((row) => !isWinner(row));
  const placedAhead = sorted.length - contenders.length;

  return sorted.map((row) => ({
    participant: row.participant,
    total: row.total,
    rank: isWinner(row) ? 1 : 1 + placedAhead + contenders.filter((o) => isBetter(o.total, row.total, rules)).length,
    lastRound: last ? (last.scores[row.participant.id] ?? 0) : null,
  }));
}

function isBetter(a: number, b: number, rules: Pick<Rules, 'winCondition'>) {
  return rules.winCondition === 'highest' ? a > b : a < b;
}

/** The seats ranked first: several when their totals tie, the decided winner alone otherwise. */
export function leaders(game: Game): RankingEntry[] {
  return rankingOf(game).filter((r) => r.rank === 1);
}

/** How far a seat stands from the first place, or the sole leader's lead over the second, in points. */
export interface LeadGap {
  readonly side: 'ahead' | 'behind';
  readonly points: number;
}

/**
 * The gap between `row` and the first place, in points whatever the win condition (Skyjo: the
 * lowest wins); for a sole leader, its lead over the second. None for places shared at the top, and
 * where the places stand on no better total (a decided winner holds no more points than the seat behind it).
 * @param rows - the game's ranking, first place first.
 */
export function leadGap(rows: readonly RankingEntry[], row: Readonly<RankingEntry>, rules: Pick<Rules, 'winCondition'>): LeadGap | undefined {
  const [first, second] = rows;
  if (!first) return undefined;
  const sign = rules.winCondition === 'highest' ? 1 : -1;
  if (row.rank > 1) return gapOf('behind', sign * (first.total - row.total));
  if (second && second.rank > 1) return gapOf('ahead', sign * (row.total - second.total));

  return undefined;
}

/** `points` of better total between two places, none when they are not any. */
const gapOf = (side: LeadGap['side'], points: number): LeadGap | undefined => (points > 0 ? { side, points } : undefined);

/** The seat leading the game, the first of those tied at the top; none before the first round. */
export function leaderOf(game: Game): Participant | undefined {
  return game.rounds.length === 0 ? undefined : leaders(game)[0]?.participant;
}

/** Why a typed score is refused: not a whole number, or negative where the rules forbid it. */
export type ScoreError = 'notInteger' | 'negative';

/** The target offered when a target is switched on: low for games where the lowest total wins. */
export function defaultTarget(winCondition: Rules['winCondition']): number {
  return winCondition === 'lowest' ? 100 : 1000;
}

/** Validates a round's raw score against the rules; returns an error code or null. */
export function validateScore(value: number, rules: Pick<Rules, 'allowNegative'>): ScoreError | null {
  if (!Number.isInteger(value)) return 'notInteger';
  if (!rules.allowNegative && value < 0) return 'negative';
  return null;
}

/** The step score buttons move by: the game's, at least 1, as scores are whole numbers. */
export function scoreStepOf(rules: Pick<Rules, 'scoreStep'>): number {
  return Math.max(1, rules.scoreStep);
}

/** `value` as the rules allow it: raised to 0 unless the game allows negative scores. */
export function clampScore(value: number, rules: Pick<Rules, 'allowNegative'>): number {
  return rules.allowNegative ? value : Math.max(0, value);
}

/** Quick-add amounts under a score for a step from scoreStepOf: one, five and ten steps (1 / 5 / 10 by default, 100 / 500 / 1 000 for Mille Sabords). */
export function quickSteps(step: number): number[] {
  return [step, step * 5, step * 10];
}

/** Whether a game of this score step starts with quick buttons: above a step of 1, scores build by packets; at 1, players type their total. */
export function hasQuickButtonsByDefault(step: number): boolean {
  return step > 1;
}

/** Whether a game can choose its quick buttons: not when a bar is the entry itself and so always shows, as in Manille and Klaverjas. */
export function canChooseQuickButtons(rules: Pick<Rules, 'calculator'>): boolean {
  return traitsOf(rules).choosesQuickButtons;
}

/** What roundBalance works out for a round; every field is absent when the game has no usual round total. */
export interface RoundBalance {
  /** The one player not entered yet, with the score deduced from the round total, until that player's score is typed. */
  readonly auto?: { readonly participantId: ParticipantId; readonly value: number };
  /** Points still to share out while several players are missing. */
  readonly remaining?: number;
  /** When everyone is entered by hand: how far the typed scores are from the round total (0 = exact). */
  readonly gap?: number;
}

/**
 * For games whose rounds add up to a fixed total: deduces the last player's score, or says what is
 * left to share out. `entered` holds the players whose score was typed or adjusted by hand.
 */
export function roundBalance(
  participantIds: readonly ParticipantId[],
  {
    scores,
    entered,
    total,
  }: {
    readonly scores: Readonly<Record<ParticipantId, number | null>>;
    readonly entered: ReadonlySet<ParticipantId>;
    readonly total: number | undefined;
  }
): RoundBalance {
  if (total === undefined) return {};
  const missing = participantIds.filter((id) => !entered.has(id));
  const sum = participantIds.filter((id) => entered.has(id)).reduce((acc, id) => acc + (scores[id] ?? 0), 0);
  const last = onlyItem(missing);
  if (last !== undefined) return { auto: { participantId: last, value: total - sum } };
  if (missing.length > 1) return { remaining: total - sum };
  return { gap: sum - total };
}
