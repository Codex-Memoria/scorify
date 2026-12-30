import { describe, expect, it } from '@jest/globals';
import { TITLES } from '@/domain/awards/titleCatalog';
import { TITLE_PLACES } from '@/domain/awards/titlePlaces';

describe('TITLE_PLACES', () => {
  it('has places for every title of the catalogue', () => {
    expect(TITLES.filter(({ id }) => TITLE_PLACES[id].length === 0)).toEqual([]);
  });
});
