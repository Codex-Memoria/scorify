import { describe, expect, it } from '@jest/globals';
import fr from '@/i18n/fr';
import { sheetProgress, standingsOf } from '@/features/play/utils/standings';
import { aGame } from '@/test/aGame';

/** One round on the default table: a leads, b and c tie behind. */
const FIRST_ROUND = { a: 30, b: 10, c: 10 };

describe('standingsOf before the first round', () => {
  it('has a finish order tell no place and no points yet, and any other game its zeros', () => {
    expect(standingsOf(fr, aGame({ rules: { calculator: 'finishOrder' } })).map((s) => s.hasScore)).toEqual([false, false, false]);
    expect(standingsOf(fr, aGame()).map((s) => s.hasScore)).toEqual([true, true, true]);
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
});

describe('sheetProgress', () => {
  it('counts the rounds played out of the limit, with ∞ without one', () => {
    expect(sheetProgress(fr, aGame({ rules: { maxRounds: 5 }, rounds: [FIRST_ROUND] }))).toEqual({
      text: fr.roundWords.round.progress(1, 5),
      a11y: fr.roundWords.round.progressA11y(1, 5),
    });
    expect(sheetProgress(fr, aGame({ rounds: [FIRST_ROUND] }))?.text).toBe(fr.roundWords.round.progress(1));
  });

  it('counts a darts game in visits each, whatever its round limit', () => {
    const darts = aGame({ rules: { calculator: 'darts', maxRounds: 5, darts: { visits: 10 } } });

    expect(sheetProgress(fr, darts)).toEqual({ text: fr.darts.visitsProgress(0, 10), a11y: fr.darts.visitsProgressA11y(0, 10) });
  });
});
