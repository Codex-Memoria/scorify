import { describe, expect, it } from '@jest/globals';
import { appendDeal } from '@/domain/game/dealRounds';
import { toGameId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Calculator, Game } from '@/domain/game/types';
import { correctionHref } from '@/features/play/utils/sheetRoute';
import { aBeloteGame } from '@/test/aBeloteGame';
import { aDeal } from '@/test/aDeal';
import { bySeat } from '@/test/seats';

describe('correctionHref', () => {
  const game = (calculator: Calculator): Game => ({ ...aBeloteGame(), id: toGameId('g1'), rulesSnapshot: { ...QUICK_RULES, calculator } });

  it('sends the correction of a round to free entry', () => {
    expect(correctionHref(game('wins'), 2)).toEqual({ pathname: '/game/[id]/round', params: { id: 'g1', edit: '2' } });
  });

  it('sends the correction of a finish order to the order sheet', () => {
    expect(correctionHref(game('finishOrder'), 1)).toEqual({ pathname: '/game/[id]/finish-order', params: { id: 'g1', edit: '1' } });
  });

  it('sends the correction of a Belote deal to the deal sheet, and that of a round typed by hand to free entry', () => {
    const played = aBeloteGame({ rounds: [{ index: 1, scores: bySeat({ a: 100, b: 62 }) }] });
    const dealt = { ...played, rounds: [...played.rounds, ...appendDeal(played, aDeal()).slice(1)] };

    expect(correctionHref(dealt, 2)).toEqual({ pathname: '/game/[id]/belote', params: { id: dealt.id, edit: '2' } });
    expect(correctionHref(dealt, 1)).toEqual({ pathname: '/game/[id]/round', params: { id: dealt.id, edit: '1' } });
  });
});
