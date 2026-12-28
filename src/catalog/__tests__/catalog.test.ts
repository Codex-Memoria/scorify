import { isSheetLineKey, MAX_SHEET_BOXES, sheetBoxes } from '@/domain/game/sheetLines';
import { describe, expect, it } from '@jest/globals';
import { withExpansion, withoutExpansion } from '@/catalog/expansions';
import { catalogDraft, catalogGameOf, findAdded, getCatalogGame, templateFromCatalog, withCatalogSheet } from '@/catalog/entries';
import { GUIDE_TRANSLATIONS } from '@/catalog/guides';
import { CATALOG, DISABLED_GAMES } from '@/catalog/list';
import { isFiltering, searchCatalog } from '@/catalog/search';
import { fold } from '@/lib/text';
import { CATALOG_CATEGORIES } from '@/catalog/types';
import { checkEnd } from '@/domain/game/endConditions';
import { canFloorTotals } from '@/domain/game/scoring';
import type { GameTemplate } from '@/domain/game/types';
import { toTemplateId } from '@/domain/game/ids';
import { aGame } from '@/test/aGame';
import { required } from '@/test/required';

const byId = (id: string) =>
  required(
    CATALOG.find((g) => g.id === id),
    `catalogue game ${id}`
  );
const template = (over: Partial<GameTemplate>): GameTemplate => ({ ...byId('skyjo').rules, id: toTemplateId('t'), name: 'x', createdAt: 0, ...over });

describe('catalogue data', () => {
  it('has unique ids and names in each language', () => {
    expect(new Set(CATALOG.map((g) => g.id)).size).toBe(CATALOG.length);
    for (const lang of ['fr', 'en'] as const) {
      expect(new Set(CATALOG.map((g) => fold(g.name[lang]))).size).toBe(CATALOG.length);
    }
  });

  it('lists the games grouped by category, in the order of the category filters', () => {
    const rank = (g: (typeof CATALOG)[number]) => CATALOG_CATEGORIES.indexOf(g.category);
    const misplaced = CATALOG.filter((g, i) => {
      const previous = CATALOG[i - 1];
      return previous !== undefined && rank(g) < rank(previous);
    }).map((g) => g.id);
    expect(misplaced).toEqual([]);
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

  it('gives a game scored once at the end no other way to end', () => {
    expect(CATALOG.filter((g) => g.rules.finalScoring && (g.rules.maxRounds ?? g.rules.targetScore) !== undefined).map((g) => g.id)).toEqual([]);
  });

  it('floors the totals of Azul and Mille Sabords, a round of which can take points off, and only of games that can', () => {
    for (const id of ['azul', 'mille-sabords'] as const) {
      expect(byId(id).rules).toMatchObject({ allowNegative: true, floorAtZero: true });
    }
    expect(CATALOG.filter((g) => g.rules.floorAtZero && !canFloorTotals(g.rules)).map((g) => g.id)).toEqual([]);
  });

  it('ends Take 5 above 66 bull heads, not at 66', () => {
    const after = (a: number) => checkEnd(aGame({ rules: byId('6-qui-prend').rules, guests: ['a', 'b'], rounds: [{ a, b: 10 }] }));

    expect(after(66).ended).toBe(false);
    expect(after(67)).toMatchObject({ ended: true, reason: 'target' });
  });

  // Packets counted during the turn call for the quick buttons; Belote and Coinche count their cards, then type the total. Manille's own sheet
  // needs the bar and its editor hides the setting, so its free entry shows it too (decision 0028).
  it.each([
    ['mille-sabords', true],
    ['10000', true],
    ['mille-bornes', true],
    ['skull-king', true],
    ['belote', false],
    ['coinche', false],
    ['manille', true],
  ])('sets the quick buttons of %s to %s', (id, expected) => {
    expect(byId(id).rules.quickButtons).toBe(expected);
  });

  it('scores Belote and Coinche by tens', () => {
    expect(['belote', 'coinche'].map((id) => byId(id).rules.scoreStep)).toEqual([10, 10]);
  });

  it('leaves the quick buttons out of every game whose step is 1, Manille apart', () => {
    expect(CATALOG.filter((g) => g.rules.scoreStep === 1 && g.rules.quickButtons).map((g) => g.id)).toEqual(['manille']);
  });

  it('gives games with an unverified end no automatic end', () => {
    for (const g of CATALOG.filter((x) => x.incomplete)) {
      expect(g.rules.targetScore ?? g.rules.maxRounds ?? g.rules.finalScoring).toBeUndefined();
    }
  });

  it('offers as new the eight games not confirmed at a table, and hides none of them', () => {
    const unconfirmed = CATALOG.filter((g) => g.unconfirmed).map((g) => g.id);

    expect(unconfirmed.sort()).toEqual(['cascadia', 'dominion', 'everdell', 'harmonies', 'qwixx', 'terraforming-mars', 'welcome-to', 'wingspan']);
    expect(unconfirmed.filter((id) => DISABLED_GAMES.has(id))).toEqual([]);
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

describe('adding a catalogue game', () => {
  it('names the template in the current language and remembers its origin', () => {
    const t = templateFromCatalog({ entry: byId('aventuriers-du-rail'), id: toTemplateId('id1'), locale: 'en', createdAtMs: 42 });
    expect(t).toMatchObject({ id: 'id1', name: 'Ticket to Ride', createdAt: 42, catalogId: 'aventuriers-du-rail' });
  });

  it('finds a game added from the catalogue even after a rename', () => {
    const renamed = template({ name: 'Notre Skyjo', catalogId: 'skyjo' });
    expect(findAdded(byId('skyjo'), [renamed])).toBe(renamed);
  });

  it('recognises a template with no catalogId by its name, in either language', () => {
    const french = template({ name: '6 qui prend' });
    const english = template({ name: 'take 5' });
    expect(findAdded(byId('6-qui-prend'), [french])).toBe(french);
    expect(findAdded(byId('6-qui-prend'), [english])).toBe(english);
  });

  it('does not mistake another catalogue game for this one', () => {
    expect(findAdded(byId('skyjo'), [template({ name: 'Skyjo', catalogId: 'uno' })])).toBeUndefined();
  });
});

describe('catalogGameOf', () => {
  it('names the game of a template by its catalogId, whatever its name is now', () => {
    expect(catalogGameOf(template({ name: 'Notre Skyjo', catalogId: 'skyjo' }))).toBe(byId('skyjo'));
  });

  it('names the game of a template with no catalogId by its name, in either language', () => {
    expect(catalogGameOf(template({ name: '6 qui prend' }))).toBe(byId('6-qui-prend'));
    expect(catalogGameOf(template({ name: 'take 5' }))).toBe(byId('6-qui-prend'));
  });

  it('knows no game for a template of a game the catalogue lost, or one with a name of its own', () => {
    expect(catalogGameOf(template({ name: 'Skyjo', catalogId: 'gone' }))).toBeUndefined();
    expect(catalogGameOf(template({ name: 'Mon jeu' }))).toBeUndefined();
  });
});

describe('catalogDraft', () => {
  it('starts from the rules of the game, with no id and no date', () => {
    expect(catalogDraft(byId('skyjo'), 'en')).toEqual({ ...byId('skyjo').rules, name: 'Skyjo', catalogId: 'skyjo' });
  });

  it.each([
    ['fr', '6 qui prend !'],
    ['en', 'Take 5'],
    ['de', GUIDE_TRANSLATIONS.de['6-qui-prend'].name],
  ] as const)('names the game in %s', (locale, expected) => {
    expect(catalogDraft(byId('6-qui-prend'), locale).name).toBe(expected);
  });
});

describe('catalogue search', () => {
  it('ignores case, accents and punctuation', () => {
    expect(searchCatalog('times up').map((g) => g.id)).toEqual(['time-s-up']);
    expect(searchCatalog('KINGDOMINO').map((g) => g.id)).toEqual(['kingdomino']);
    expect(searchCatalog('wonders').map((g) => g.id)).toEqual(['7-wonders', '7-wonders-duel']);
    expect(searchCatalog('dame de piqué').map((g) => g.id)).toEqual(['dame-de-pique']);
  });

  it('matches the name in either language', () => {
    expect(searchCatalog('ticket').map((g) => g.id)).toEqual(['aventuriers-du-rail']);
    expect(searchCatalog('aventuriers').map((g) => g.id)).toEqual(['aventuriers-du-rail']);
  });

  it('filters by category', () => {
    const dice = searchCatalog('', { category: 'dice' });
    expect(dice.length).toBeGreaterThan(0);
    expect(dice.every((g) => g.category === 'dice')).toBe(true);
  });

  it('filters the short games, as their box says', () => {
    const short = searchCatalog('', { short: true });

    expect(short.map((g) => g.id)).toContain('skyjo');
    expect(short.every((g) => (g.box?.playMinutes?.max ?? Infinity) <= 30)).toBe(true);
  });

  it('filters the games allowed from an age, as their box says', () => {
    const forEight = searchCatalog('', { forAge: 8 });

    expect(forEight.map((g) => g.id)).toContain('skyjo');
    expect(forEight.every((g) => (g.box?.minAge ?? Infinity) <= 8)).toBe(true);
  });

  it('narrows a search by a filter', () => {
    expect(searchCatalog('sky', { category: 'cards' }).map((g) => g.id)).toContain('skyjo');
    expect(searchCatalog('sky', { category: 'dice' })).toEqual([]);
  });

  it('leaves the list whole for short: false', () => {
    expect(searchCatalog('', { short: false }).map((g) => g.id)).toEqual(searchCatalog('').map((g) => g.id));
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

describe('disabled games', () => {
  it('never show in the catalogue, even searched by name', () => {
    expect(searchCatalog('').map((g) => g.id)).not.toContain('catan');
    expect(searchCatalog('catan')).toEqual([]);
    expect(searchCatalog('').length).toBe(CATALOG.length - DISABLED_GAMES.size);
  });

  it('still finds a disabled game by its id', () => {
    expect(getCatalogGame('catan')?.name.fr).toBe('Catan');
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

  it('gives a saved catalogue game that says nothing of lines the ones of the catalogue', () => {
    expect(withCatalogSheet(silent, entry).sheetLines).toEqual(entry.rules.sheetLines);
  });

  it('leaves one total to a user who removed the lines', () => {
    expect(withCatalogSheet({ ...added, sheetLines: [] }, entry).sheetLines).toEqual([]);
  });

  it('adds nothing to a game no longer scored at the end', () => {
    const { finalScoring: _final, ...byRounds } = silent;

    expect(withCatalogSheet(byRounds, entry)).toEqual(byRounds);
  });
});
