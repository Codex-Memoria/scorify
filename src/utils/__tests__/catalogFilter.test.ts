import { describe, expect, it } from '@jest/globals';
import { catalogFilterGroups, NO_CATALOG_FILTERS } from '@/utils/catalogFilter';
import fr from '@/i18n/fr';
import { activeFilters } from '@/lib/filterGroups';

describe('catalogFilterGroups', () => {
  it('finds no filter in force while none is set', () => {
    expect(activeFilters(catalogFilterGroups(fr, NO_CATALOG_FILTERS))).toEqual([]);
  });
});
