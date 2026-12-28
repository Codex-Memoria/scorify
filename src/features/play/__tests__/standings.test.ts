import { describe, expect, it } from '@jest/globals';
import type { GameRound, RunningGame } from '@/domain/game/types';
import { toParticipantId } from '@/domain/game/ids';
import fr from '@/i18n/fr';
import { sheetProgress, standingsOf } from '@/features/play/utils/standings';
import { aGame } from '@/test/aGame';
import { bySeat } from '@/test/seats';

/** One round on the default table: a leads, b and c tie behind. */
const FIRST_ROUND = { a: 30, b: 10, c: 10 };

/** A game of the default table whose rounds are given in full, as a one-thrower game's rounds carry their record. */
const withRounds = (rounds: readonly GameRound[]): RunningGame => ({ ...aGame(), rounds });

/** A Mölkky throw by `by` that scored `points`: the other seats count 0 in the round's scores. */
function molkkyThrow(index: number, by: 'a' | 'b' | 'c', points: number): GameRound {
  const scores = bySeat({ a: 0, b: 0, c: 0, [by]: points });
  return { index, scores, molkky: { by: toParticipantId(by), pins: [points] } };
}

const lastTurns = (game: RunningGame) => standingsOf(fr, game).map((s) => [s.row.participant.id, s.lastTurnScore]);

describe('standingsOf before the first round', () => {
  it('has a finish order tell no place and no points yet, and any other game its zeros', () => {
    expect(standingsOf(fr, aGame({ rules: { calculator: 'finishOrder' } })).map((s) => s.hasScore)).toEqual([false, false, false]);
    expect(standingsOf(fr, aGame()).map((s) => s.hasScore)).toEqual([true, true, true]);
  });

  it('has a finish order tell its places once its round is saved', () => {
    const ranked = aGame({ rules: { calculator: 'finishOrder' }, rounds: [FIRST_ROUND] });

    expect(standingsOf(fr, ranked).every((s) => s.hasScore)).toBe(true);
  });
});

describe('standingsOf for a finish order', () => {
  it('gives no last turn, its one round being the total', () => {
    const game = aGame({ rules: { calculator: 'finishOrder' }, rounds: [FIRST_ROUND] });

    expect(lastTurns(game).map(([, last]) => last)).toEqual([undefined, undefined, undefined]);
  });
});

describe('standingsOf', () => {
  it('lists the seats from first to last with their place, gap and last turn', () => {
    const standings = standingsOf(fr, aGame({ rounds: [FIRST_ROUND] }));

    expect(standings.map((s) => [s.row.participant.id, s.row.rank, s.gap, s.lastTurnScore])).toEqual([
      ['a', 1, fr.game.ahead(20), 30],
      ['b', 2, fr.game.behind(20), 10],
      ['c', 2, fr.game.behind(20), 10],
    ]);
  });

  it('marks every seat tied at the top as the leader', () => {
    const tied = aGame({ rounds: [{ a: 30, b: 30, c: 10 }] });

    expect(standingsOf(fr, tied).map((s) => s.isLeader)).toEqual([true, true, false]);
  });

  it('puts the lowest total first in a game the lowest total wins', () => {
    const lowest = aGame({ rules: { winCondition: 'lowest' }, rounds: [FIRST_ROUND] });

    expect(standingsOf(fr, lowest).map((s) => s.row.participant.id)).toEqual(['b', 'c', 'a']);
  });

  it('reads the last round in an ordinary game, a seat the round left out keeping its own last turn', () => {
    const lateRound = aGame({ rounds: [FIRST_ROUND, { b: 5 }] });

    expect(lastTurns(lateRound)).toEqual([
      ['a', 30],
      ['b', 5],
      ['c', 10],
    ]);
  });

  it('gives each seat of a one-thrower game its own last throw, a seat that did not throw last showing it', () => {
    const molkky = withRounds([molkkyThrow(1, 'a', 5), molkkyThrow(2, 'b', 7), molkkyThrow(3, 'a', 1)]);

    expect(lastTurns(molkky)).toEqual([
      ['b', 7],
      ['a', 1],
      ['c', undefined],
    ]);
  });

  it('shows a score of 0 for a throw that missed, a miss being a turn', () => {
    const missed = withRounds([molkkyThrow(1, 'a', 5), molkkyThrow(2, 'a', 0)]);

    expect(lastTurns(missed).find(([id]) => id === 'a')).toEqual(['a', 0]);
  });

  it('shows no last turn for a seat before its first throw', () => {
    const first = withRounds([molkkyThrow(1, 'a', 5)]);

    expect(standingsOf(fr, first).map((s) => [s.row.participant.id, s.lastTurnScore === undefined])).toEqual([
      ['a', false],
      ['b', true],
      ['c', true],
    ]);
  });

  it('ranks nobody before the first round: no leader, no last turn', () => {
    const standings = standingsOf(fr, aGame());

    expect(standings.map((s) => [s.isRanked, s.isLeader, s.lastTurnScore])).toEqual([
      [false, false, undefined],
      [false, false, undefined],
      [false, false, undefined],
    ]);
  });
});

describe('sheetProgress', () => {
  it('counts the rounds played out of the limit, with ∞ without one', () => {
    expect(sheetProgress(fr, aGame({ rules: { maxRounds: 5 }, rounds: [FIRST_ROUND] }))).toEqual({
      text: fr.roundWords.round.progress(1, 5),
      a11y: fr.roundWords.round.progressA11y(1, 5),
    });
    expect(sheetProgress(fr, aGame({ rounds: [FIRST_ROUND] }))?.text).toBe(fr.roundWords.round.progress(1));
  });

  it('counts nothing for a finish order, one round placing every seat', () => {
    expect(sheetProgress(fr, aGame({ rules: { calculator: 'finishOrder' } }))).toBeUndefined();
  });

  it('counts a darts game in visits each, whatever its round limit', () => {
    const darts = aGame({ rules: { calculator: 'darts', maxRounds: 5, darts: { visits: 10 } } });

    expect(sheetProgress(fr, darts)).toEqual({ text: fr.darts.visitsProgress(0, 10), a11y: fr.darts.visitsProgressA11y(0, 10) });
  });

  it('ignores the round limit of a darts game without a visit limit', () => {
    expect(sheetProgress(fr, aGame({ rules: { calculator: 'darts', maxRounds: 5 }, rounds: [FIRST_ROUND] }))?.text).toBe(
      fr.roundWords.round.progress(1)
    );
  });
});
