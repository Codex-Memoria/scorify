import { describe, expect, it } from '@jest/globals';
import fr from '@/i18n/fr';
import { sheetLineName } from '@/utils/sheetLineName';

describe('sheetLineName', () => {
  it.each([
    { case: 'the word of the user', line: { id: 'custom-1', name: 'Bonus' }, name: 'Bonus' },
    { case: 'the word of the user over the dictionary’s', line: { id: 'cards', name: 'Mes cartes' }, name: 'Mes cartes' },
    { case: 'the dictionary’s word for a line of the catalogue', line: { id: 'cards' }, name: fr.sheetLines.cards },
    { case: 'its id when nothing names it', line: { id: 'custom-1' }, name: 'custom-1' },
  ])('is $case', ({ line, name }) => {
    expect(sheetLineName(fr, line)).toBe(name);
  });
});
