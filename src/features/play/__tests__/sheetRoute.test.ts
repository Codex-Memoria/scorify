import { describe, expect, it } from '@jest/globals';
import { toGameId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Calculator, Game } from '@/domain/game/types';
import { correctionHref } from '@/features/play/utils/sheetRoute';
import { aBeloteGame } from '@/test/aBeloteGame';

describe('correctionHref', () => {
  const game = (calculator: Calculator): Game => ({ ...aBeloteGame(), id: toGameId('g1'), rulesSnapshot: { ...QUICK_RULES, calculator } });

  it('sends the correction of a finish order to the order sheet', () => {
    expect(correctionHref(game('finishOrder'), 1)).toEqual({ pathname: '/game/[id]/finish-order', params: { id: 'g1', edit: '1' } });
  });
});
