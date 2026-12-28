import { describe, expect, it } from '@jest/globals';
import { existsSync } from 'fs';
import { join } from 'path';
import { appendDeal } from '@/domain/game/dealRounds';
import type { EntrySheet } from '@/domain/game/entrySheet';
import { toGameId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Calculator, Game } from '@/domain/game/types';
import { correctionHref, sheetRoute } from '@/features/play/utils/sheetRoute';
import { aBeloteGame } from '@/test/aBeloteGame';
import { aDeal } from '@/test/aDeal';
import { bySeat } from '@/test/seats';

const SHEETS: Record<EntrySheet, true> = {
  tarot: true,
  milleBornes: true,
  uno: true,
  skyjo: true,
  hearts: true,
  yams: true,
  wins: true,
  finishOrder: true,
  molkky: true,
  darts: true,
  babyfoot: true,
  pingPong: true,
  perPoint: true,
  mene: true,
  manille: true,
  belote: true,
  final: true,
  round: true,
};

describe('sheetRoute', () => {
  it('names a screen of the app for every sheet', () => {
    const missing = (Object.keys(SHEETS) as EntrySheet[]).filter(
      (sheet) => !existsSync(join(__dirname, '../../../app/game/[id]', `${sheetRoute(sheet)}.tsx`))
    );
    expect(missing).toEqual([]);
  });
});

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
