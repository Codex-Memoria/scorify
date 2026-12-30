import { describe, expect, it } from '@jest/globals';
import {
  appendRound,
  canDeleteRound,
  canInsertRound,
  dealLostByRescoring,
  insertRound,
  removeRound,
  rescoreRound,
  roundAt,
  scoreInTurn,
  withRounds,
} from '@/domain/game/rounds';
import { QUICK_RULES } from '@/domain/game/scoring';
import { finishGame } from '@/domain/game/lifecycle';
import type { GameRound, RunningGame, YamsEntry } from '@/domain/game/types';
import { toGameId, toParticipantId } from '@/domain/game/ids';
import { aDeal } from '@/test/aDeal';
import { bySeat } from '@/test/seats';

/** A running game of two guests, a and b, with `rounds` played. */
function aGame(rounds: GameRound[] = [], overrides: Partial<RunningGame> = {}): RunningGame {
  return {
    id: toGameId('g'),
    templateId: null,
    name: 'Test',
    rulesSnapshot: { ...QUICK_RULES, targetScore: 100 },
    participants: [
      { id: toParticipantId('a'), guestName: 'Ana', color: 0 },
      { id: toParticipantId('b'), guestName: 'Ben', color: 1 },
    ],
    rounds,
    status: 'running',
    startedAt: 0,
    ...overrides,
  };
}

const round = (index: number, a: number, b = 0): GameRound => ({ index, scores: bySeat({ a, b }) });

describe('roundAt', () => {
  it('gives the round of that number and refuses any other index', () => {
    const game = aGame([round(1, 10), round(2, 20)]);

    expect(roundAt(game, 2)).toEqual(round(2, 20));
    for (const index of [0, 3, 1.5]) expect(() => roundAt(game, index)).toThrow(`Round ${index} is not in game g`);
  });
});

describe('appendRound', () => {
  it('numbers the new round after the others and keeps only the records made', () => {
    const rounds = appendRound([round(1, 10)], bySeat({ a: 5, b: 0 }), { held: 81 });

    expect(rounds).toEqual([round(1, 10), { index: 2, scores: { a: 5, b: 0 }, held: 81 }]);
  });

  it('keeps a match and a Mölkky throw', () => {
    const [added] = appendRound([], bySeat({ a: 1, b: 0 }), { match: [bySeat({ a: 10, b: 8 })], molkky: { by: toParticipantId('a'), pins: [1] } });

    expect(added).toEqual({ index: 1, scores: { a: 1, b: 0 }, match: [{ a: 10, b: 8 }], molkky: { by: 'a', pins: [1] } });
  });

  it('keeps a darts visit', () => {
    const darts = { by: toParticipantId('a'), darts: [{ sector: 20, ring: 'triple' as const }] };

    expect(appendRound([], bySeat({ a: 60, b: 0 }), { darts })[0]).toEqual({ index: 1, scores: { a: 60, b: 0 }, darts });
  });
});

describe('rescoreRound', () => {
  it('takes the points of a litige corrected by hand off what the litiges after it hold', () => {
    const litige = (index: number, held: number) => ({ ...round(index, 0, 81), held, deal: aDeal({ takerPoints: 81 }) });
    const taking = { ...round(4, 343, 62), deal: aDeal() };

    const rounds = rescoreRound([litige(1, 81), litige(2, 162), litige(3, 243), taking], 1, bySeat({ a: 0, b: 80 }));

    expect(rounds).toEqual([round(1, 0, 80), litige(2, 81), litige(3, 162), round(4, 343, 62)]);
  });
});

describe('dealLostByRescoring', () => {
  const litige = { ...round(1, 0, 81), held: 81, deal: aDeal({ takerPoints: 81 }) };
  const taking = { ...round(2, 181, 62), deal: aDeal() };

  it('skips the litiges in between, which keep their deals', () => {
    const second = { ...litige, index: 2, held: 162 };

    expect(dealLostByRescoring([litige, second, { ...taking, index: 3 }], 1)).toBe(3);
    expect(dealLostByRescoring([litige, second], 1)).toBeUndefined();
  });
});

describe('insertRound', () => {
  it('keeps the rounds it does not move as they are', () => {
    const first = round(1, 1);
    const back = round(2, 2);

    const [kept, restored] = insertRound([first, round(2, 3)], back);

    expect(kept).toBe(first);
    expect(restored).toBe(back);
  });
});

describe('canInsertRound', () => {
  it('is true for a round number among the rounds or just after them, false for a gap or a number that is none', () => {
    const rounds = [round(1, 1), round(2, 2)];

    expect([0, 1, 2, 3, 4, 1.5].map((index) => canInsertRound(rounds, index))).toEqual([false, true, true, true, false, false]);
  });
});

describe('withRounds', () => {
  it('reopens a game the new rounds no longer end', () => {
    const ended = finishGame(aGame([round(1, 120)]), 'target', 3_000);

    const game = withRounds(ended, [round(1, 20)], 5_000);

    expect(game.status).toBe('running');
    expect(game).not.toHaveProperty('endReason');
    expect(game).not.toHaveProperty('endedAt');
  });

  it('keeps a game finished by hand finished', () => {
    const manual = finishGame(aGame([round(1, 20)]), 'manual', 3_000);

    expect(withRounds(manual, [], 5_000)).toMatchObject({ status: 'finished', endReason: 'manual', rounds: [] });
  });
});

describe('withRounds on Yams', () => {
  const turn = (index: number, a: YamsEntry, scoreA: number): GameRound => ({ index, scores: bySeat({ a: scoreA, b: 0 }), yams: bySeat({ a }) });

  it('moves the upper bonus to the turn that now reaches 63 once an earlier turn is deleted', () => {
    // 30 + 25 + 12 reaches 63 on the third turn; without the sixes, 25 + 12 never does.
    const rounds = [turn(1, { box: 'sixes', points: 30 }, 30), turn(2, { box: 'fives', points: 25 }, 25), turn(3, { box: 'fours', points: 12 }, 47)];
    const game = aGame(rounds, { rulesSnapshot: { ...QUICK_RULES, calculator: 'yams' } });

    const next = withRounds(game, removeRound(rounds, 1), 0);

    expect(next.rounds.map((r) => r.scores[toParticipantId('a')])).toEqual([25, 12]);
  });
});

describe('canDeleteRound', () => {
  const belote = (held: (number | undefined)[]) =>
    aGame(
      held.map((h, i) => ({ ...round(i + 1, 10), ...(h ? { held: h } : {}) })),
      { rulesSnapshot: { ...QUICK_RULES, calculator: 'belote' } }
    );

  it('keeps a Belote deal that held points, or took them, unless it is the last one', () => {
    const game = belote([undefined, 80, undefined, undefined]);
    expect([1, 2, 3, 4].map((index) => canDeleteRound(game, index))).toEqual([true, false, false, true]);
  });
});

describe('scoreInTurn', () => {
  const [a, b] = [toParticipantId('a'), toParticipantId('b')];

  it('gives the points of a darts visit to its thrower only, a visit that missed scoring 0', () => {
    const visit: GameRound = { index: 1, scores: bySeat({ a: 0, b: 0 }), darts: { by: a, darts: [] } };

    expect([scoreInTurn(visit, a), scoreInTurn(visit, b)]).toEqual([0, undefined]);
  });
});
