import { describe, expect, it } from '@jest/globals';
import { getCatalogGame } from '@/catalog/entries';
import { ownRulesOf, replayRulesOf } from '@/catalog/ownRules';
import { toTemplateId } from '@/domain/game/ids';
import type { GameTemplate, Rules } from '@/domain/game/types';
import { required } from '@/test/required';

const HARMONIES = required(getCatalogGame('harmonies'), 'Harmonies in the catalogue');
const { sheetLines: _lines, ...SILENT } = HARMONIES.rules;
const COMPOSED = [{ id: 'custom-1', name: 'Bonus' }];

/** The user's Harmonies, on these rules. */
const savedWith = (rules: Partial<Rules>): GameTemplate => ({
  ...SILENT,
  ...rules,
  id: toTemplateId('harmonies'),
  name: 'Harmonies',
  createdAt: 0,
  catalogId: HARMONIES.id,
});

describe('ownRulesOf', () => {
  it('gives the rules of the saved game, on the catalogue sheet', () => {
    const rules = ownRulesOf(savedWith({ maxPlayers: 2 }), HARMONIES);

    expect(rules).toMatchObject({ maxPlayers: 2, sheetLines: HARMONIES.rules.sheetLines });
    expect(rules).not.toHaveProperty('catalogId');
  });

  it('gives the rules of the catalogue to a game not saved yet, and none to a quick game', () => {
    expect(ownRulesOf(undefined, HARMONIES)).toBe(HARMONIES.rules);
    expect(ownRulesOf(undefined, undefined)).toBeUndefined();
  });
});

describe('replayRulesOf', () => {
  it.each([
    ['gives the catalogue sheet to a game played before it', {}, HARMONIES.rules.sheetLines],
    ['keeps one total once the user removed the lines', { sheetLines: [] }, []],
    ['takes the lines the user composed since', { sheetLines: COMPOSED }, COMPOSED],
    ['gives a line kept from before its boxes the ones of the catalogue', { sheetLines: [{ id: 'animals' }] }, [{ id: 'animals', boxes: 8 }]],
  ])('%s', (_name, kept, expected) => {
    expect(replayRulesOf({ rulesSnapshot: SILENT }, savedWith(kept), HARMONIES).sheetLines).toEqual(expected);
  });

  it('keeps the lines the game was played on, whatever its saved game has since', () => {
    const played = { ...SILENT, sheetLines: COMPOSED };

    expect(replayRulesOf({ rulesSnapshot: played }, savedWith({ sheetLines: [] }), HARMONIES).sheetLines).toEqual(COMPOSED);
  });
});
