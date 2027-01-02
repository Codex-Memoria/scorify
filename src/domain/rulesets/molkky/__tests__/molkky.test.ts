import { describe, expect, it } from '@jest/globals';
import { molkkyGoal, molkkyState, molkkyStateOf, replayMolkkyRounds, throwScores } from '@/domain/rulesets/molkky/molkky';
import type { MolkkyGoal, MolkkyState } from '@/domain/rulesets/molkky/molkky';
import { checkEnd } from '@/domain/game/endConditions';
import { appendRound, removeRound, withRounds } from '@/domain/game/rounds';
import { totals } from '@/domain/game/scoring';
import { toParticipantId } from '@/domain/game/ids';
import type { ParticipantId } from '@/domain/game/ids';
import type { MolkkyThrow } from '@/domain/game/types';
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

describe('Mölkky', () => {
  it('ignores a throw once a player has won', () => {
    const state = stateAfter(ids, [t('a', 12), t('b', 3), t('a', 5)], molkkyGoal({ targetScore: 12 }));
    expect([state.winnerId, state.scores[a], state.scores[b]]).toEqual(['a', 12, 0]);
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

  it('plays to the game’s own target, dropping back to half of it', () => {
    const goal = molkkyGoal({ targetScore: 30 });
    const near = [t('a', 12), t('b', 1), t('a', 12)];
    expect(stateAfter([a, b], [...near, t('b', 1), t('a', 9)], goal).scores[a]).toBe(15);
    expect(stateAfter([a, b], [...near, t('b', 1), t('a', 6)], goal)).toMatchObject({ winnerId: 'a', wonBy: 'target' });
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
});

describe('a throw deleted', () => {
  it('leaves the last player still in the winner at 50, whatever they threw after', () => {
    const throws = [t('a'), t('b', 5), t('a'), t('b'), t('a', 5), t('b'), t('a'), t('b')];
    const game = aMolkkyGame(throws, ['a', 'b']);
    const cut = withRounds(game, removeRound(game.rounds, 5), 1);

    expect(cut).toMatchObject({ status: 'finished', endReason: 'lastStanding' });
    expect(molkkyStateOf(cut)).toMatchObject({ out: [a], winnerId: b, wonBy: 'lastStanding' });
    expect(totals(cut)).toEqual({ a: 0, b: 50 });
  });
});

describe('replayMolkkyRounds', () => {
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
    expect(molkkyState([a, b], saved)).toMatchObject({ scores: { a: 0, b: 50 }, out: ['a'], winnerId: 'b', wonBy: 'lastStanding' });
  });
});

describe('the end of a Mölkky game', () => {
  it('comes at the round limit once every player still in has thrown that many times', () => {
    const limited = (throws: readonly MolkkyThrow[]) => {
      const game = aMolkkyGame(throws);

      return checkEnd({ ...game, rulesSnapshot: { ...game.rulesSnapshot, maxRounds: 2 } });
    };
    const turn = [t('a', 1), t('b', 1), t('c', 1)];

    expect(limited([...turn, t('a', 1), t('b', 1)]).ended).toBe(false);
    expect(limited([...turn, t('a', 1), t('b', 1), t('c', 1)])).toMatchObject({ ended: true, reason: 'maxRounds' });
  });
});
