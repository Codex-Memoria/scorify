import { describe, expect, it } from '@jest/globals';
import { isPlayedWith, withExpansion, withoutExpansion } from '@/catalog/expansions';
import type { CatalogExpansion } from '@/catalog/types';

const SHEET = [{ id: 'trees' }, { id: 'guilds' }, { id: 'coins' }];
const ADDING: CatalogExpansion = { name: { fr: 'Ajout', en: 'Addition' }, lines: [{ id: 'temples' }] };
const REPLACING: CatalogExpansion = { ...ADDING, replaces: [{ id: 'guilds' }] };

describe('an expansion of a sheet', () => {
  it('puts its lines after those of the game when it replaces none, and takes them back', () => {
    const played = withExpansion(SHEET, ADDING);

    expect(played.map(({ id }) => id)).toEqual(['trees', 'guilds', 'coins', 'temples']);
    expect(withoutExpansion(played, ADDING)).toEqual(SHEET);
  });

  it('puts its lines in the place of those it replaces, and gives them back', () => {
    const played = withExpansion(SHEET, REPLACING);

    expect(played.map(({ id }) => id)).toEqual(['trees', 'temples', 'coins']);
    expect(withoutExpansion(played, REPLACING)).toEqual(SHEET);
  });

  it('changes nothing when it is already played, or already left out', () => {
    const played = withExpansion(SHEET, REPLACING);

    expect(isPlayedWith(played, REPLACING)).toBe(true);
    expect(withExpansion(played, REPLACING)).toBe(played);
    expect(withoutExpansion(SHEET, REPLACING)).toBe(SHEET);
  });
});
