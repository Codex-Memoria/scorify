import { describe, expect, it } from '@jest/globals';
import {
  appendRound,
  assertRoundExists,
  canDeleteRound,
  canEditRound,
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
import type { Calculator, GameRound, RunningGame, YamsEntry } from '@/domain/game/types';
import { toGameId, toParticipantId } from '@/domain/game/ids';
import { aDeal } from '@/test/aDeal';
import { required } from '@/test/required';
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

describe('assertRoundExists', () => {
  it('accepts the rounds the game has and refuses any other index', () => {
    const game = aGame([round(1, 10), round(2, 20)]);

    expect(() => assertRoundExists(game, 2)).not.toThrow();
    for (const index of [0, 3, 1.5]) expect(() => assertRoundExists(game, index)).toThrow(`Round ${index} is not in game g`);
  });
});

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

  it('keeps the deal a Belote round was scored from', () => {
    const deal = aDeal({ belotes: bySeat({ b: 1 }) });

    expect(appendRound([], bySeat({ a: 100, b: 82 }), { deal })[0]).toEqual({ index: 1, scores: { a: 100, b: 82 }, deal });
  });
});

describe('rescoreRound', () => {
  it('changes the scores of one round and keeps what it recorded', () => {
    const throwing = { by: toParticipantId('a'), pins: [4] };
    const rounds = rescoreRound([{ ...round(1, 4), molkky: throwing }, round(2, 5)], 1, bySeat({ a: 6, b: 0 }));

    expect(rounds).toEqual([{ index: 1, scores: { a: 6, b: 0 }, molkky: throwing }, round(2, 5)]);
  });

  it('drops the points a litige held, which typed scores cannot state', () => {
    const rounds = rescoreRound([{ ...round(1, 0, 81), held: 81 }, round(2, 5)], 1, bySeat({ a: 0, b: 80 }));

    expect(rounds).toEqual([round(1, 0, 80), round(2, 5)]);
  });

  it('drops the deal of the round, which typed scores no longer follow', () => {
    const rounds = rescoreRound([{ ...round(1, 100, 62), deal: aDeal() }, round(2, 5)], 1, bySeat({ a: 101, b: 62 }));

    expect(rounds).toEqual([round(1, 101, 62), round(2, 5)]);
  });

  it('drops the deal of the round that took the points of a litige corrected by hand, whose scores keep counting them', () => {
    const litige = { ...round(1, 0, 81), held: 81, deal: aDeal({ takerPoints: 81 }) };
    const taking = { ...round(2, 181, 62), deal: aDeal() };

    const rounds = rescoreRound([litige, taking, { ...round(3, 100, 62), deal: aDeal() }], 1, bySeat({ a: 0, b: 80 }));

    expect(rounds).toEqual([round(1, 0, 80), round(2, 181, 62), { ...round(3, 100, 62), deal: aDeal() }]);
  });

  it('takes the points of a litige corrected by hand off what the litiges after it hold', () => {
    const litige = (index: number, held: number) => ({ ...round(index, 0, 81), held, deal: aDeal({ takerPoints: 81 }) });
    const taking = { ...round(4, 343, 62), deal: aDeal() };

    const rounds = rescoreRound([litige(1, 81), litige(2, 162), litige(3, 243), taking], 1, bySeat({ a: 0, b: 80 }));

    expect(rounds).toEqual([round(1, 0, 80), litige(2, 81), litige(3, 162), round(4, 343, 62)]);
  });

  it('keeps the deal of the round after one that held nothing', () => {
    const next = { ...round(2, 100, 62), deal: aDeal() };

    expect(rescoreRound([{ ...round(1, 100, 62), deal: aDeal() }, next], 1, bySeat({ a: 101, b: 62 }))[1]).toBe(next);
  });
});

describe('dealLostByRescoring', () => {
  const litige = { ...round(1, 0, 81), held: 81, deal: aDeal({ takerPoints: 81 }) };
  const taking = { ...round(2, 181, 62), deal: aDeal() };

  it('is the round that took the points of a litige and keeps a deal', () => {
    expect(dealLostByRescoring([litige, taking], 1)).toBe(2);
  });

  it.each([
    ['holds nothing', [{ ...round(1, 100, 62), deal: aDeal() }, taking], 1],
    ['is the last', [litige], 1],
    ['is followed by a round typed by hand', [litige, round(2, 181, 62)], 1],
    ['does not exist', [litige, taking], 3],
  ])('is none for a round that %s', (_name, rounds, index) => {
    expect(dealLostByRescoring(rounds, index)).toBeUndefined();
  });

  it('skips the litiges in between, which keep their deals', () => {
    const second = { ...litige, index: 2, held: 162 };

    expect(dealLostByRescoring([litige, second, { ...taking, index: 3 }], 1)).toBe(3);
    expect(dealLostByRescoring([litige, second], 1)).toBeUndefined();
  });

  it('is what rescoreRound does: the next round loses its deal exactly then', () => {
    const rounds = [litige, taking];

    expect(rescoreRound(rounds, 1, bySeat({ a: 0, b: 80 }))[1]).toEqual(round(2, 181, 62));
    expect(dealLostByRescoring(rounds, 1)).toBe(2);
  });
});

describe('removeRound', () => {
  it('drops the round and renumbers the later ones', () => {
    expect(removeRound([round(1, 1), round(2, 2), round(3, 3)], 2)).toEqual([round(1, 1), round(2, 3)]);
  });
});

describe('insertRound', () => {
  it.each([1, 2, 3])('puts round %i back at its own index, the later ones renumbered', (index) => {
    const rounds = [round(1, 1), round(2, 2), round(3, 3)];

    expect(insertRound(removeRound(rounds, index), round(index, index))).toEqual(rounds);
  });

  it('keeps the rounds it does not move as they are', () => {
    const first = round(1, 1);
    const back = round(2, 2);

    const [kept, restored] = insertRound([first, round(2, 3)], back);

    expect(kept).toBe(first);
    expect(restored).toBe(back);
  });

  it('refuses an index that leaves a gap or is not a round number', () => {
    for (const index of [0, 3, 1.5])
      expect(() => insertRound([round(1, 1)], round(index, 2))).toThrow(`Round ${index} cannot be put back among 1 rounds`);
  });
});

describe('canInsertRound', () => {
  it('is true for a round number among the rounds or just after them, false for a gap or a number that is none', () => {
    const rounds = [round(1, 1), round(2, 2)];

    expect([0, 1, 2, 3, 4, 1.5].map((index) => canInsertRound(rounds, index))).toEqual([false, true, true, true, false, false]);
  });
});

describe('withRounds', () => {
  it('ends the game when the rounds reach the target, at the time given', () => {
    const game = withRounds(aGame(), [round(1, 120)], 5_000);

    expect(game).toMatchObject({ status: 'finished', endReason: 'target', endedAt: 5_000 });
  });

  it('keeps the end time of a game the rules had already ended', () => {
    const ended = finishGame(aGame([round(1, 120)]), 'target', 3_000);

    expect(withRounds(ended, [round(1, 150)], 5_000)).toMatchObject({ status: 'finished', endedAt: 3_000 });
  });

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

  it('works Mölkky scores out again from the throws', () => {
    const molkky = aGame([], { rulesSnapshot: { ...QUICK_RULES, calculator: 'molkky' } });
    const throws: GameRound[] = [
      { index: 1, scores: bySeat({ a: 0, b: 0 }), molkky: { by: toParticipantId('a'), pins: [7] } },
      { index: 2, scores: bySeat({ a: 0, b: 0 }), molkky: { by: toParticipantId('b'), pins: [1, 2] } },
    ];

    const game = withRounds(molkky, throws, 5_000);

    expect(game.rounds.map((r) => r.scores)).toEqual([
      { a: 7, b: 0 },
      { a: 0, b: 2 },
    ]);
  });
});

describe('withRounds on darts', () => {
  it('scores a visit again once the visit before it is deleted, so it no longer busts', () => {
    const triple20 = { by: toParticipantId('a'), darts: [{ sector: 20, ring: 'triple' as const }] };
    const visits = [1, 2].map((index): GameRound => ({ index, scores: bySeat({ a: 0, b: 0 }), darts: triple20 }));
    const game = aGame(visits, { rulesSnapshot: { ...QUICK_RULES, calculator: 'darts', targetScore: 101 } });

    expect(withRounds(game, visits, 0).rounds.map((r) => r.scores[toParticipantId('a')])).toEqual([60, 0]);
    expect(withRounds(game, removeRound(visits, 1), 0).rounds.map((r) => r.scores[toParticipantId('a')])).toEqual([60]);
  });

  it('scores the visits as they were once a deleted visit is put back', () => {
    const triple20 = { by: toParticipantId('a'), darts: [{ sector: 20, ring: 'triple' as const }] };
    const visits = [1, 2].map((index): GameRound => ({ index, scores: bySeat({ a: 0, b: 0 }), darts: triple20 }));
    const game = aGame(visits, { rulesSnapshot: { ...QUICK_RULES, calculator: 'darts', targetScore: 101 } });
    const before = withRounds(game, visits, 0);
    const deleted = withRounds(game, removeRound(before.rounds, 1), 0);

    const restored = withRounds(deleted, insertRound(deleted.rounds, required(before.rounds[0], 'the first visit')), 0);

    expect(restored.rounds).toEqual(before.rounds);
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

describe('canEditRound', () => {
  it('lets a round be scored again by hand, except one whose scores follow from its record', () => {
    expect(canEditRound(QUICK_RULES)).toBe(true);
    expect(canEditRound({ calculator: 'tarot' })).toBe(true);
    const recorded: Calculator[] = ['molkky', 'darts', 'yams', 'pingPong', 'babyfoot'];
    expect(recorded.filter((calculator) => canEditRound({ calculator }))).toEqual([]);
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

  it.each([
    ['the deal before it held points', [undefined, 80, undefined]],
    ['it held points', [undefined, undefined, 80]],
  ])('always deletes the last round, even when %s', (_case, held) => {
    expect(canDeleteRound(belote(held), 3)).toBe(true);
  });

  it('deletes any round of a game without litige', () => {
    expect(canDeleteRound(aGame([round(1, 10), round(2, 20)]), 1)).toBe(true);
  });
});

describe('scoreInTurn', () => {
  const [a, b] = [toParticipantId('a'), toParticipantId('b')];

  it('gives what a seat scored in an ordinary round', () => {
    expect([scoreInTurn(round(1, 30, 10), a), scoreInTurn(round(1, 30, 10), b)]).toEqual([30, 10]);
  });

  it('gives nothing for a seat the round left out', () => {
    expect(scoreInTurn({ index: 1, scores: bySeat({ a: 5 }) }, b)).toBeUndefined();
  });

  it('gives the points of a Mölkky throw to its thrower only, the others counting 0 in the scores', () => {
    const thrown: GameRound = { index: 1, scores: bySeat({ a: 0, b: 7 }), molkky: { by: b, pins: [7] } };

    expect([scoreInTurn(thrown, a), scoreInTurn(thrown, b)]).toEqual([undefined, 7]);
  });

  it('gives the points of a darts visit to its thrower only, a visit that missed scoring 0', () => {
    const visit: GameRound = { index: 1, scores: bySeat({ a: 0, b: 0 }), darts: { by: a, darts: [] } };

    expect([scoreInTurn(visit, a), scoreInTurn(visit, b)]).toEqual([0, undefined]);
  });
});
