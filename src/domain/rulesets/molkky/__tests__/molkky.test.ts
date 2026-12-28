import { describe, expect, it } from '@jest/globals';
import { molkkyGoal, molkkyState, molkkyStateOf, replayMolkkyRounds, throwPoints, throwScores } from '@/domain/rulesets/molkky/molkky';
import type { MolkkyGoal, MolkkyState } from '@/domain/rulesets/molkky/molkky';
import { checkEnd } from '@/domain/game/endConditions';
import { appendRound, removeRound, withRounds } from '@/domain/game/rounds';
import { QUICK_RULES, totals } from '@/domain/game/scoring';
import { toGameId, toParticipantId } from '@/domain/game/ids';
import type { ParticipantId } from '@/domain/game/ids';
import type { Game, MolkkyThrow } from '@/domain/game/types';
import { aMolkkyGame } from '@/test/molkkyGame';
import { bySeat } from '@/test/seats';

const [a, b, c] = [toParticipantId('a'), toParticipantId('b'), toParticipantId('c')];
const ids = [a, b, c];
const t = (by: string, ...pins: number[]): MolkkyThrow => ({ by: toParticipantId(by), pins });

/** The state `throws` leave, one round each. */
const stateAfter = (seats: readonly ParticipantId[], throws: readonly MolkkyThrow[], goal?: MolkkyGoal): MolkkyState =>
  molkkyState(
    seats,
    throws.map((molkky) => ({ scores: {}, molkky })),
    goal
  );

/** A running Mölkky game of a and b, its `throws` scored as the app scores them. */
function molkkyGame(throws: readonly MolkkyThrow[], targetScore?: number): Game {
  const rulesSnapshot = { ...QUICK_RULES, calculator: 'molkky' as const, ...(targetScore === undefined ? {} : { targetScore }) };
  const played = throws.map((molkky, i) => ({ index: i + 1, scores: {}, molkky }));
  return {
    id: toGameId('g'),
    templateId: null,
    name: 'Mölkky',
    rulesSnapshot,
    participants: [
      { id: a, guestName: 'Ana', color: 0 },
      { id: b, guestName: 'Ben', color: 1 },
    ],
    rounds: replayMolkkyRounds([a, b], played, molkkyGoal(rulesSnapshot)),
    status: 'running',
    startedAt: 0,
  };
}

describe('Mölkky', () => {
  it('scores one pin by its number and several by how many fell', () => {
    expect([throwPoints([3]), throwPoints([7, 9]), throwPoints([1, 2, 12]), throwPoints([])]).toEqual([3, 2, 3, 0]);
  });

  it('wins at exactly 50 and drops back to 25 above it', () => {
    const near = [t('a', 12), t('b', 1), t('c', 1), t('a', 12), t('b', 1), t('c', 1), t('a', 12), t('b', 1), t('c', 1), t('a', 11)];
    expect(stateAfter(ids, near).scores[a]).toBe(47);
    expect(stateAfter(ids, [...near, t('b', 1), t('c', 1), t('a', 3)]).winnerId).toBe('a');
    expect(stateAfter(ids, [...near, t('b', 1), t('c', 1), t('a', 9)]).scores[a]).toBe(25);
  });

  it('puts a player out after three misses in a row, back to 0, and skips them', () => {
    const state = stateAfter(ids, [t('a', 5), t('b', 4), t('c'), t('a', 5), t('b', 4), t('c'), t('a', 5), t('b', 4), t('c')]);
    expect(state.out).toEqual(['c']);
    expect(state.scores[c]).toBe(0);
    expect(state.turnId).toBe('a');
  });

  it('names the last player in as the winner when the others are out', () => {
    const state = stateAfter(ids, [t('a', 5), t('b'), t('c'), t('a', 5), t('b'), t('c'), t('a', 5), t('b'), t('c')]);
    expect(state).toMatchObject({ winnerId: 'a', wonBy: 'lastStanding' });
  });

  it('leaves the scores alone for a throw by a player who is not in the game', () => {
    expect(stateAfter(ids, [t('z', 5)]).scores).toEqual({ a: 0, b: 0, c: 0 });
  });

  it('ignores a throw once a player has won', () => {
    const state = stateAfter(ids, [t('a', 12), t('b', 3), t('a', 5)], molkkyGoal({ targetScore: 12 }));
    expect([state.winnerId, state.scores[a], state.scores[b]]).toEqual(['a', 12, 0]);
  });

  it('leaves the score, the misses and the exit of a player already out when they throw again', () => {
    const state = stateAfter([a, b], [t('a'), t('a'), t('a'), t('a', 12)], molkkyGoal({ targetScore: 12 }));
    expect([state.scores[a], state.misses[a], state.out]).toEqual([0, 3, ['a']]);
    expect(state).toMatchObject({ winnerId: 'b', wonBy: 'lastStanding' });
  });

  it('lets a lone player score again after three misses, there being no one left to win', () => {
    const state = stateAfter([a], [t('a'), t('a'), t('a'), t('a', 5)]);
    expect([state.scores[a], state.misses[a], state.out, state.winnerId]).toEqual([5, 0, [], undefined]);
  });

  it('never puts a lone player out, there being no one to be out against', () => {
    const state = stateAfter([a], [t('a', 6), t('a'), t('a'), t('a')]);
    expect([state.scores[a], state.misses[a], state.out, state.turnId]).toEqual([0, 3, [], a]);
  });

  it('lets a lone player score, scores and rounds alike, after three misses', () => {
    const misses = [t('a'), t('a'), t('a')];
    expect(throwScores({ ids: [a], state: stateAfter([a], misses), throwing: t('a', 7) })).toEqual({ a: 7 });
    expect(
      replayMolkkyRounds(
        [a],
        [...misses, t('a', 7)].map((molkky, i) => ({ index: i + 1, scores: {}, molkky }))
      ).map((r) => r.scores[a])
    ).toEqual([0, 0, 0, 7]);
  });

  it('lets a player with the reset variant score after three misses', () => {
    const state = stateAfter([a, b], [t('a'), t('a'), t('a'), t('a', 5)], molkkyGoal({ molkky: { misses: 'reset' } }));
    expect([state.scores[a], state.out, state.winnerId]).toEqual([5, [], undefined]);
  });

  it('names no winner for a lone player still in', () => {
    expect(stateAfter([a], []).winnerId).toBeUndefined();
  });

  it('refuses a game without a player', () => {
    expect(() => stateAfter([], [])).toThrow('A Mölkky game needs at least one player');
  });

  it('only resets to 0 after three misses with the variant', () => {
    const state = stateAfter(
      [a, b],
      [t('a', 6), t('b', 2), t('a'), t('b', 2), t('a'), t('b', 2), t('a')],
      molkkyGoal({ molkky: { misses: 'reset' } })
    );
    expect(state.out).toEqual([]);
    expect([state.scores[a], state.misses[a]]).toEqual([0, 0]);
  });

  it('records a throw as the change in the thrower’s score', () => {
    const state = stateAfter(ids, [
      t('a', 12),
      t('b', 12),
      t('c', 12),
      t('a', 12),
      t('b', 12),
      t('c', 12),
      t('a', 12),
      t('b', 12),
      t('c', 12),
      t('a', 12),
    ]);
    expect(throwScores({ ids, state, throwing: t('b', 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 1, 1, 1) })).toEqual({ a: 0, b: 25 - 36, c: 0 });
  });

  it('scores nothing for a throw by a player already out', () => {
    const state = stateAfter([a, b], [t('a'), t('a'), t('a')]);
    expect(throwScores({ ids: [a, b], state, throwing: t('a', 7) })).toEqual({ a: 0, b: 0 });
  });

  it('plays to the game’s own target, dropping back to half of it', () => {
    const goal = molkkyGoal({ targetScore: 30 });
    const near = [t('a', 12), t('b', 1), t('a', 12)];
    expect(stateAfter([a, b], [...near, t('b', 1), t('a', 9)], goal).scores[a]).toBe(15);
    expect(stateAfter([a, b], [...near, t('b', 1), t('a', 6)], goal)).toMatchObject({ winnerId: 'a', wonBy: 'target' });
  });

  it('ends the game when the last other player is out', () => {
    const throws = [t('a', 5), t('b'), t('a', 5), t('b'), t('a', 5), t('b')];
    const game = molkkyGame(throws, 50);
    expect(checkEnd(game)).toEqual({ ended: true, reason: 'lastStanding', reachedBy: ['a'] });
  });
});

describe('rounds typed by hand', () => {
  const start = aMolkkyGame([], ['a', 'b']);
  const typed = withRounds(start, appendRound([], bySeat({ a: 45, b: 30 }), {}), 1);

  it('count in the score the next throw adds to', () => {
    const state = molkkyStateOf(typed);
    const throwing = t('a', 12);
    const after = withRounds(typed, appendRound(typed.rounds, throwScores({ ids: [a, b], state, throwing }), { molkky: throwing }), 2);

    expect(state.scores).toEqual(totals(typed));
    expect([totals(after), after.status]).toEqual([{ a: 25, b: 30 }, 'running']);
  });

  it('win the game at exactly its target', () => {
    const won = withRounds(typed, appendRound(typed.rounds, bySeat({ a: 5, b: 0 }), {}), 2);

    expect(won).toMatchObject({ status: 'finished', endReason: 'target' });
    expect(molkkyStateOf(won)).toMatchObject({ winnerId: a, wonBy: 'target' });
  });

  it('leave the turn where it was', () => {
    const rounds = appendRound(aMolkkyGame([t('a', 1)], ['a', 'b']).rounds, bySeat({ a: 2, b: 3 }), {});

    expect(molkkyState([a, b], rounds).turnId).toBe(b);
  });
});

describe('a throw deleted', () => {
  it('leaves the last player still in the winner, whatever they threw after', () => {
    const throws = [t('a'), t('b', 5), t('a'), t('b'), t('a', 5), t('b'), t('a'), t('b')];
    const game = aMolkkyGame(throws, ['a', 'b']);
    const cut = withRounds(game, removeRound(game.rounds, 5), 1);

    expect(cut).toMatchObject({ status: 'finished', endReason: 'lastStanding' });
    expect(molkkyStateOf(cut)).toMatchObject({ out: [a], winnerId: b, wonBy: 'lastStanding' });
    expect(totals(cut)).toEqual({ a: 0, b: 5 });
  });

  it('gives the turn to the player who has thrown the fewest times', () => {
    expect(stateAfter(ids, [t('a', 1), t('b', 1), t('a', 1)]).turnId).toBe(c);
    expect(stateAfter(ids, [t('b', 1), t('c', 1)]).turnId).toBe(a);
  });

  it('scores nothing for the throws after a win it brings forward', () => {
    const throws = [t('b', 9), t('b', 12), t('a', 3), t('b', 5)];
    const rounds = throws.map((molkky, i) => ({ index: i + 1, scores: {}, molkky }));
    const replayed = replayMolkkyRounds([a, b], rounds.slice(1), molkkyGoal({ targetScore: 12 }));

    expect(replayed.map((r) => r.scores)).toEqual([bySeat({ a: 0, b: 12 }), bySeat({ a: 0, b: 0 }), bySeat({ a: 0, b: 0 })]);
  });
});

describe('replayMolkkyRounds', () => {
  it('keeps a round without a throw as it is, its scores included', () => {
    const typed = { index: 1, scores: bySeat({ a: 7, b: 3 }) };

    expect(replayMolkkyRounds([a, b], [typed])).toEqual([typed]);
  });

  it('works each throw out again once an earlier one is gone, so totals stay right', () => {
    const ids2 = [a, b];
    const throws = [t('b', 10), t('a', 1), t('b', 12), t('a', 1), t('b', 12), t('a', 1), t('b', 12), t('a', 1), t('b', 12)];
    // b: 10, 22, 34, 46, then 58 → 25. Without the first throw: 12, 24, 36, 48.
    const rounds = throws.map((molkky, i) => ({ index: i + 1, scores: {}, molkky }));
    const replayed = replayMolkkyRounds(ids2, rounds.slice(1));
    const total = (id: ParticipantId) => replayed.reduce((sum, r) => sum + (r.scores[id] ?? 0), 0);
    expect([total(a), total(b)]).toEqual([4, 48]);
    expect(total(b)).toBe(stateAfter(ids2, throws.slice(1)).scores[b]);
  });

  it('keeps the round of a throw after the exit, at 0 points, over a record that scored it', () => {
    const saved = [
      { index: 1, scores: bySeat({ a: 0, b: 0 }), molkky: t('a') },
      { index: 2, scores: bySeat({ a: 0, b: 0 }), molkky: t('a') },
      { index: 3, scores: bySeat({ a: 0, b: 0 }), molkky: t('a') },
      { index: 4, scores: bySeat({ a: 7, b: 0 }), molkky: t('a', 7) },
    ];
    const replayed = replayMolkkyRounds([a, b], saved);
    expect(replayed.map((r) => r.index)).toEqual([1, 2, 3, 4]);
    expect(replayed[3]?.scores).toEqual({ a: 0, b: 0 });
    expect(molkkyState([a, b], saved)).toMatchObject({ scores: { a: 0, b: 0 }, out: ['a'], winnerId: 'b', wonBy: 'lastStanding' });
  });

  it('gives each throw the same score as the state before it, misses and a win included', () => {
    const ids3 = [a, b, c];
    const throws = [t('a', 12), t('b'), t('c', 5), t('b'), t('a', 12), t('b'), t('a', 12), t('c', 7), t('a', 12), t('a', 2), t('c', 9)];
    const replayed = replayMolkkyRounds(
      ids3,
      throws.map((molkky, i) => ({ index: i + 1, scores: {}, molkky }))
    );
    const expected = throws.map((throwing, i) => throwScores({ ids: ids3, state: stateAfter(ids3, throws.slice(0, i)), throwing }));
    expect(replayed.map((r) => r.scores)).toEqual(expected);
  });
});

describe('the end of a Mölkky game', () => {
  const toFifty = [t('a', 12), t('b', 1), t('a', 12), t('b', 1), t('a', 12), t('b', 1), t('a', 12), t('b', 1), t('a', 2)];

  it('comes at exactly 50 when the game sets no target, as a target reached', () => {
    expect(checkEnd(molkkyGame(toFifty))).toEqual({ ended: true, reason: 'target', reachedBy: ['a'] });
  });

  it('comes at the round limit once every player still in has thrown that many times', () => {
    const limited = (throws: readonly MolkkyThrow[]) => {
      const game = aMolkkyGame(throws);

      return checkEnd({ ...game, rulesSnapshot: { ...game.rulesSnapshot, maxRounds: 2 } });
    };
    const turn = [t('a', 1), t('b', 1), t('c', 1)];

    expect(limited([...turn, t('a', 1), t('b', 1)]).ended).toBe(false);
    expect(limited([...turn, t('a', 1), t('b', 1), t('c', 1)])).toMatchObject({ ended: true, reason: 'maxRounds' });
  });

  it('comes at the round limit without the turns of the players out', () => {
    const game = aMolkkyGame([t('a'), t('b', 1), t('c', 1), t('a'), t('b', 1), t('c', 1), t('a'), t('b', 1), t('c', 1), t('b', 1), t('c', 1)]);

    expect(checkEnd({ ...game, rulesSnapshot: { ...game.rulesSnapshot, maxRounds: 4 } })).toMatchObject({ ended: true, reason: 'maxRounds' });
    expect(checkEnd({ ...game, rulesSnapshot: { ...game.rulesSnapshot, maxRounds: 5 } }).ended).toBe(false);
  });

  it('comes at exactly the target the game sets, not past it', () => {
    expect(checkEnd(molkkyGame([t('a', 12), t('b', 1), t('a', 12), t('b', 1), t('a', 9)], 30)).ended).toBe(false);
    expect(checkEnd(molkkyGame([t('a', 12), t('b', 1), t('a', 12), t('b', 1), t('a', 6)], 30))).toEqual({
      ended: true,
      reason: 'target',
      reachedBy: ['a'],
    });
  });
});
