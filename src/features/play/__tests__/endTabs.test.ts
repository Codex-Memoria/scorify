import { describe, expect, it } from '@jest/globals';
import { endTabsOf } from '@/features/play/utils/endTabs';
import { aGame } from '@/test/aGame';

describe('endTabsOf', () => {
  it('offers the result, the rounds and the chart, left to right', () => {
    expect(endTabsOf(aGame())).toEqual(['podium', 'rounds', 'chart']);
  });

  it('offers them all before the game is known', () => {
    expect(endTabsOf(undefined)).toEqual(['podium', 'rounds', 'chart']);
  });

  it('leaves out the chart of a finish order, its one round giving it nothing to draw', () => {
    expect(endTabsOf(aGame({ rules: { calculator: 'finishOrder' } }))).toEqual(['podium', 'rounds']);
  });
});
