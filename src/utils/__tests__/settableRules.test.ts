import { describe, expect, it } from '@jest/globals';
import { getCatalogGame } from '@/catalog/entries';
import { toTemplateId } from '@/domain/game/ids';
import { finishGame } from '@/domain/game/lifecycle';
import type { RunningGame } from '@/domain/game/types';
import { aGame } from '@/test/aGame';
import { required } from '@/test/required';
import { canChangeRules } from '@/utils/settableRules';

/** A game of the catalogue entry `catalogId`, not started. */
function aCatalogGame(catalogId: string): RunningGame {
  const entry = required(getCatalogGame(catalogId), catalogId);

  return aGame({ templateId: toTemplateId('t'), catalogId, rules: entry.rules });
}

describe('changing the rules of a game from its menu', () => {
  it('is offered while the rules card has something to set', () => {
    expect(canChangeRules(aGame())).toBe(true);
    expect(canChangeRules(aGame({ rules: { calculator: 'finishOrder' } }))).toBe(true);
    expect(canChangeRules(aCatalogGame('skyjo'))).toBe(true);
    expect(canChangeRules(aCatalogGame('harmonies'))).toBe(true);
  });

  it('is not offered for a game scored once at the end without an expansion, nor for a saved finish order', () => {
    expect(canChangeRules(aCatalogGame('cascadia'))).toBe(false);
    expect(canChangeRules(aGame({ templateId: toTemplateId('t'), rules: { calculator: 'finishOrder' } }))).toBe(false);
  });

  it('is not offered once nothing can change: darts under way, a game that is over', () => {
    const rounds = [{ a: 5, b: 3, c: 1 }];

    expect(canChangeRules(aGame({ rounds, rules: { calculator: 'darts' } }))).toBe(false);
    expect(canChangeRules(finishGame(aGame({ rounds }), 'manual', 1))).toBe(false);
  });
});
