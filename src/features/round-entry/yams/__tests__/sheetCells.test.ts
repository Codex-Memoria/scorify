import { describe, expect, it } from '@jest/globals';
import type { YamsBox } from '@/domain/game/types';
import fr from '@/i18n/fr';
import { bonusMark, bonusText, cellState, cellText, cellValueOf } from '@/features/round-entry/yams/utils/sheetCells';

const filled: ReadonlyMap<YamsBox, number> = new Map([
  ['ones', 3],
  ['twos', 0],
]);

describe('yams sheet cells', () => {
  it('reads a box written earlier, whatever this turn picks', () => {
    const cell = cellValueOf(filled, { box: 'ones', points: 5 }, 'ones');

    expect(cell).toEqual({ written: 3, isPicked: true, value: 3 });
    expect(cellState(fr, cell)).toBe('3, déjà écrit');
  });

  it('tells a box crossed out earlier and one crossed out this turn apart', () => {
    const earlier = cellValueOf(filled, undefined, 'twos');
    const now = cellValueOf(filled, { box: 'yams', points: 0 }, 'yams');

    expect([cellState(fr, earlier), cellText(earlier)]).toEqual(['rayé', '✕']);
    expect([cellState(fr, now), cellText(now)]).toEqual(['rayé ce tour', '✕']);
  });

  it('leaves a free box empty, whatever this turn picks elsewhere', () => {
    const cell = cellValueOf(filled, { box: 'chance', points: 20 }, 'threes');

    expect([cellState(fr, cell), cellText(cell)]).toEqual(['libre', '']);
  });

  it('shows the bonus once earned, else what the upper section still needs, or 0 once out of reach', () => {
    const column = { filled, entry: undefined, totals: { upper: 3, bonus: 0, total: 3 } };
    const outOfReach = new Map<YamsBox, number>([...filled, ['threes', 0]]);

    expect(bonusText(fr, { ...column, totals: { upper: 70, bonus: 35, total: 105 } })).toBe('+35');
    expect(bonusText(fr, column)).toBe('reste 60');
    expect(bonusText(fr, { ...column, filled: outOfReach, entry: { box: 'sixes', points: 0 } })).toBe('0');
  });

  it('marks the bonus on the whole sheet as earned, still open, or lost', () => {
    const column = { filled, entry: undefined, totals: { upper: 3, bonus: 0, total: 3 } };
    const outOfReach = new Map<YamsBox, number>([...filled, ['threes', 0]]);

    expect(bonusMark({ ...column, totals: { upper: 70, bonus: 35, total: 105 } })).toBe('35');
    expect(bonusMark(column)).toBe('–');
    expect(bonusMark({ ...column, filled: outOfReach, entry: { box: 'sixes', points: 0 } })).toBe('0');
  });
});
