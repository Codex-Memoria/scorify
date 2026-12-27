import { describe, expect, it } from '@jest/globals';
import { seededRandom } from '@/lib/random';
import { awardTitles } from '@/domain/awards/awardTitles';
import type { ParticipantId } from '@/domain/game/ids';
import { toGameId, toParticipantId } from '@/domain/game/ids';
import { MAX_PLAYERS } from '@/domain/game/playerRange';
import { QUICK_RULES, scoresForSeat } from '@/domain/game/scoring';
import type { FinishedGame, Rules } from '@/domain/game/types';
import { finishOrderScores } from '@/domain/rulesets/finishOrder/finishOrder';

/**
 * Every seat of a finished game gets a title (decision 0023), whatever the table size, the ties
 * and the way the game is counted: the generic titles of each place cover what no performance does.
 */

const SEEDS = 5;
const SIZES = [...Array.from({ length: 7 }, (_, i) => i + 2), 12, MAX_PLAYERS];
const ROUND_COUNTS = [1, 4] as const;

/** A table's final standing as groups of tied seats, best group first: [1, 2, 1] ties the second and the third. */
type Shape = readonly number[];

const COUNTINGS = ['highest', 'lowest', 'wins', 'finishOrder'] as const;
type TestedCounting = (typeof COUNTINGS)[number];

const RULES: Readonly<Record<TestedCounting, Partial<Rules>>> = {
  highest: {},
  lowest: { winCondition: 'lowest' },
  wins: { calculator: 'wins' },
  finishOrder: { calculator: 'finishOrder', allowNegative: false },
};

/** The shapes of a table of `seats`: all apart, all tied, a tie at the top, in the middle and at the foot, and half the table tied last. */
function shapesOf(seats: number): readonly Shape[] {
  const apart = Array.from({ length: seats }, () => 1);
  const shapes: Shape[] = [apart, [seats]];
  if (seats >= 3) shapes.push([2, ...apart.slice(2)], [...apart.slice(2), 2]);
  if (seats >= 4) shapes.push([1, 2, ...apart.slice(3)]);
  if (seats >= 5) shapes.push([...apart.slice(0, Math.ceil(seats / 2)), seats - Math.ceil(seats / 2)]);
  return shapes;
}

const seatsOf = (seats: number): ParticipantId[] => Array.from({ length: seats }, (_, i) => toParticipantId(`s${i + 1}`));

/** The total each seat ends with: the best group first when the highest wins, the lowest total first when the lowest does. */
function totalsOf(shape: Shape, lowestWins: boolean): number[] {
  return shape.flatMap((size, group) => Array.from({ length: size }, () => (lowestWins ? group + 1 : shape.length - group) * 10));
}

/** `total` spread over `rounds` rounds, each seat's rounds different from the others', the last one making up the rest. */
function roundsOf(total: number, seat: number, rounds: number): number[] {
  const shares = Array.from({ length: rounds - 1 }, (_, r) => Math.floor((total * (((r + 1) * (seat + 3)) % 7)) / (7 * rounds)));
  return [...shares, total - shares.reduce((a, b) => a + b, 0)];
}

/** The rounds of a points game that ends on the totals of `shape`. */
function pointRounds(ids: readonly ParticipantId[], shape: Shape, lowestWins: boolean, rounds: number): Record<ParticipantId, number>[] {
  const totals = totalsOf(shape, lowestWins);
  const spread = totals.map((total, seat) => roundsOf(total, seat, rounds));
  return Array.from({ length: rounds }, (_, r) => Object.fromEntries(ids.map((id, seat) => [id, spread[seat]?.[r] ?? 0])));
}

/** A game of the rounds a win count `shape` asks for: the group of rank g wins as many rounds as there are groups below it. */
function winRounds(ids: readonly ParticipantId[], shape: Shape): Record<ParticipantId, number>[] {
  const groups = shape.length;
  const winners = shape.flatMap((size, group) =>
    Array.from({ length: size * (groups - 1 - group) }, (_, n) => ids[shape.slice(0, group).reduce((a, b) => a + b, 0) + (n % size)])
  );
  if (winners.length === 0) return [Object.fromEntries(ids.map((id) => [id, 0]))];
  return winners.map((winner) => (winner ? scoresForSeat(ids, winner, 1) : {}));
}

/** The ids of the seats of `shape`'s groups, in finishing order. */
function orderOf(ids: readonly ParticipantId[], shape: Shape): ParticipantId[][] {
  let next = 0;
  return shape.map((size) => ids.slice(next, (next += size)));
}

/** The rounds of a game counted with `counting` that ends in the standing `shape`. */
function scoresOfGame(counting: TestedCounting, ids: readonly ParticipantId[], shape: Shape, rounds: number): Record<ParticipantId, number>[] {
  if (counting === 'finishOrder') return [finishOrderScores(ids, orderOf(ids, shape))];
  if (counting === 'wins') return winRounds(ids, shape);
  return pointRounds(ids, shape, counting === 'lowest', rounds);
}

function gameOf(counting: TestedCounting, shape: Shape, rounds: number, seed: number): FinishedGame {
  const ids = seatsOf(shape.reduce((a, b) => a + b, 0));
  const scores = scoresOfGame(counting, ids, shape, rounds);
  return {
    id: toGameId(`${counting}-${shape.join('+')}-${rounds}-${seed}`),
    templateId: null,
    name: 'Every seat',
    rulesSnapshot: { ...QUICK_RULES, ...RULES[counting] },
    participants: ids.map((id, color) => ({ id, guestName: id, color })),
    rounds: scores.map((roundScores, i) => ({ index: i + 1, scores: roundScores })),
    status: 'finished',
    endReason: 'manual',
    startedAt: 0,
    endedAt: 0,
  };
}

/** The games of a counting and a table size that leave a seat without a title, each with the seats left out. */
function gamesWithAnUntitledSeat(counting: TestedCounting, seats: number): string[] {
  const roundCounts = counting === 'highest' || counting === 'lowest' ? ROUND_COUNTS : ([1] as const);
  return shapesOf(seats).flatMap((shape) =>
    roundCounts.flatMap((rounds) =>
      Array.from({ length: SEEDS }, (_, seed) => {
        const game = gameOf(counting, shape, rounds, seed);
        const titled = new Set(awardTitles(game, seededRandom(game.id), new Map()).map((t) => t.participantId));
        const left = game.participants.filter((p) => !titled.has(p.id)).map((p) => p.id);
        return left.length === 0 ? [] : [`${shape.join('+')} in ${game.rounds.length} rounds (seed ${seed}): ${left.join(' ')}`];
      }).flat()
    )
  );
}

describe('the titles of a finished game', () => {
  it.each(COUNTINGS.flatMap((counting) => SIZES.map((seats) => ({ counting, seats }))))(
    'give every seat of $seats counted with $counting a title, ties and one-round games included',
    ({ counting, seats }) => {
      expect(gamesWithAnUntitledSeat(counting, seats)).toEqual([]);
    }
  );

  it('give every seat of a one-round game in wins a title, the whole table tied for last but the winner', () => {
    const game = gameOf('wins', [1, MAX_PLAYERS - 1], 1, 0);
    const lastRound = game.rounds.at(-1)?.scores ?? {};

    const titled = awardTitles(game, seededRandom(game.id), new Map());

    expect(Object.values(lastRound).filter((score) => score === 0)).toHaveLength(MAX_PLAYERS - 1);
    expect(new Set(titled.map((t) => t.participantId)).size).toBe(MAX_PLAYERS);
  });
});
