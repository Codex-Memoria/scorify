import { isSheetLineKey, MAX_SHEET_BOXES, sheetBoxes } from '@/domain/game/sheetLines';
import { describe, expect, it } from '@jest/globals';
import { withExpansion, withoutExpansion } from '@/catalog/expansions';
import { getCatalogGame, templateFromCatalog, withCatalogSheet } from '@/catalog/entries';
import { CATALOG } from '@/catalog/list';
import { isFiltering, searchCatalog } from '@/catalog/search';
import { fold } from '@/lib/text';
import type { GameTemplate } from '@/domain/game/types';
import { toTemplateId } from '@/domain/game/ids';
import { required } from '@/test/required';

describe('catalogue data', () => {
  it('has unique ids and names in each language', () => {
    expect(new Set(CATALOG.map((g) => g.id)).size).toBe(CATALOG.length);
    for (const lang of ['fr', 'en'] as const) {
      expect(new Set(CATALOG.map((g) => fold(g.name[lang]))).size).toBe(CATALOG.length);
    }
  });

  it('gives box facts that hold together: a plausible year, a playing time from short to long, a child’s age', () => {
    const odd = CATALOG.flatMap(({ id, box }) => {
      if (!box) return [];
      const { year, playMinutes, minAge, designers } = box;
      const wrong = [
        year !== undefined && (year < 1800 || year > 2100),
        playMinutes !== undefined && (playMinutes.min < 1 || playMinutes.max < playMinutes.min),
        minAge !== undefined && (minAge < 1 || minAge > 18),
        designers !== undefined && designers.some((name) => name.trim() === ''),
      ];
      return wrong.some(Boolean) ? [id] : [];
    });
    expect(odd).toEqual([]);
  });

  it('gives every game consistent rules', () => {
    for (const g of CATALOG) {
      const r = g.rules;
      expect(r.maxPlayers).toBeGreaterThanOrEqual(r.minPlayers);
      expect(r.minPlayers).toBeGreaterThanOrEqual(1);
      expect(r.scoreStep).toBeGreaterThanOrEqual(1);
    }
  });

  it('names each sheet line by a dictionary key, on games scored at the end that can take its total', () => {
    const sheets = CATALOG.filter((game) => game.rules.sheetLines);

    expect(sheets.map((game) => game.id)).toEqual(expect.arrayContaining(['harmonies', '7-wonders', 'wingspan']));
    for (const { id, rules } of sheets) {
      const lines = rules.sheetLines ?? [];
      expect({ id, finalScoring: rules.finalScoring }).toEqual({ id, finalScoring: true });
      expect({ id, keys: lines.every((line) => isSheetLineKey(line.id) && line.name === undefined) }).toEqual({ id, keys: true });
      expect({ id, unique: new Set(lines.map((line) => line.id)).size }).toEqual({ id, unique: lines.length });
      expect({ id, canSubtract: rules.allowNegative || lines.every((line) => !line.subtracts) }).toEqual({ id, canSubtract: true });
    }
  });

  it('leaves room on the sheet for all its expansions, whose lines the dictionaries name too', () => {
    for (const { id, rules, expansions = [] } of CATALOG) {
      const base = rules.sheetLines ?? [];
      const lines = expansions.reduce(withExpansion, base);
      expect({ id, comesBack: expansions.reduce(withoutExpansion, lines) }).toEqual({ id, comesBack: base });
      expect({ id, known: lines.every((line) => isSheetLineKey(line.id)) }).toEqual({ id, known: true });
      expect(new Set(lines.map((line) => line.id)).size).toBe(lines.length);
      expect(sheetBoxes(lines).length).toBeLessThanOrEqual(MAX_SHEET_BOXES);
    }
  });

  it('writes the summary and scoring help in both languages', () => {
    for (const g of CATALOG) {
      for (const text of [g.name, g.summary, g.scoringHelp, ...(g.variants ? [g.variants] : [])]) {
        expect(text.fr.trim().length).toBeGreaterThan(0);
        expect(text.en.trim().length).toBeGreaterThan(0);
      }
    }
  });
});

describe('catalogue search', () => {
  it('matches the name in either language', () => {
    expect(searchCatalog('ticket').map((g) => g.id)).toEqual(['aventuriers-du-rail']);
    expect(searchCatalog('aventuriers').map((g) => g.id)).toEqual(['aventuriers-du-rail']);
  });

  it.each([
    ['1000 sabords', 'mille-sabords'],
    ['mille sabords', 'mille-sabords'],
    ['10000', '10000'],
    ['babyfoot', 'babyfoot'],
    ['belote contree', 'coinche'],
  ])('finds « %s » however it is written', (query, id) => {
    expect(searchCatalog(query).map((g) => g.id)).toEqual([id]);
  });
});

describe('isFiltering', () => {
  it.each([
    [{}, false],
    [{ category: undefined, forAge: undefined }, false],
    [{ short: false }, false],
    [{ category: 'dice' }, true],
    [{ short: true }, true],
    [{ forAge: 8 }, true],
  ] as const)('is %j: %s', (filters, expected) => {
    expect(isFiltering(filters)).toBe(expected);
  });
});

describe('withCatalogSheet', () => {
  it('gives saved lines the boxes of the catalogue, while they fit on the sheet', () => {
    const boxed = required(getCatalogGame('harmonies'), 'Harmonies');
    const silent = (boxed.rules.sheetLines ?? []).map(({ id }) => ({ id }));
    const own = Array.from({ length: 10 }, (_, i) => ({ id: `custom-${i + 1}`, name: 'L' }));

    expect(withCatalogSheet({ ...boxed.rules, sheetLines: silent }, boxed).sheetLines).toEqual(boxed.rules.sheetLines);
    expect(withCatalogSheet({ ...boxed.rules, sheetLines: [...silent, ...own] }, boxed).sheetLines).toEqual([...silent, ...own]);
  });

  const entry = required(getCatalogGame('7-wonders'), 'the catalogue game');
  const added = templateFromCatalog({ entry, id: toTemplateId('t1'), locale: 'fr', createdAtMs: 0 });
  const { sheetLines: _added, ...rest } = added;
  const silent: GameTemplate = rest;

  it('adds nothing to a game no longer scored at the end', () => {
    const { finalScoring: _final, ...byRounds } = silent;

    expect(withCatalogSheet(byRounds, entry)).toEqual(byRounds);
  });
});
