import { describe, expect, it } from '@jest/globals';
import { catalogFilterGroups, chooseCatalogFilter, NO_CATALOG_FILTERS } from '@/utils/catalogFilter';
import fr from '@/i18n/fr';
import { activeFilters } from '@/lib/filterGroups';

describe('catalogFilterGroups', () => {
  it('offers the category, the duration and the age, « all » named for each', () => {
    const groups = catalogFilterGroups(fr, NO_CATALOG_FILTERS);

    expect(groups.map((group) => [group.key, group.label, group.allLabel])).toEqual([
      ['category', fr.catalog.category, fr.catalog.all],
      ['duration', fr.catalog.durationFilter, fr.catalog.anyDuration],
      ['age', fr.catalog.ageFilter, fr.catalog.anyAge],
    ]);
  });

  it('turns « under 30 min » into the one choice of the duration group', () => {
    const [, duration] = catalogFilterGroups(fr, NO_CATALOG_FILTERS);

    expect(duration?.options).toEqual([{ key: 'short', label: fr.catalog.shortFilter }]);
  });

  it('lists the categories and the ages the box prints', () => {
    const [category, , age] = catalogFilterGroups(fr, NO_CATALOG_FILTERS);

    expect(category?.options.map((option) => option.label)).toEqual(Object.values(fr.catalog.categories));
    expect(age?.options.map((option) => option.label)).toEqual([6, 8, 10, 12].map(fr.catalog.forAge));
  });

  it('finds no filter in force while none is set', () => {
    expect(activeFilters(catalogFilterGroups(fr, NO_CATALOG_FILTERS))).toEqual([]);
  });

  it('names the choice in force in each group', () => {
    const groups = catalogFilterGroups(fr, { category: 'dice', short: true, forAge: 8 });

    expect(activeFilters(groups)).toEqual([
      { groupKey: 'category', label: fr.catalog.categories.dice },
      { groupKey: 'duration', label: fr.catalog.shortFilter },
      { groupKey: 'age', label: fr.catalog.forAge(8) },
    ]);
  });
});

describe('chooseCatalogFilter', () => {
  it('sets the category, the short games and the age one at a time', () => {
    const dice = chooseCatalogFilter(NO_CATALOG_FILTERS, 'category', 'dice');
    const short = chooseCatalogFilter(dice, 'duration', 'short');

    expect(chooseCatalogFilter(short, 'age', '8')).toEqual({ category: 'dice', short: true, forAge: 8 });
  });

  it('lifts the filter of the group only', () => {
    const filters = { category: 'dice', short: true, forAge: 8 } as const;

    expect(chooseCatalogFilter(filters, 'category', undefined)).toEqual({ category: undefined, short: true, forAge: 8 });
    expect(chooseCatalogFilter(filters, 'duration', undefined)).toEqual({ category: 'dice', short: false, forAge: 8 });
    expect(chooseCatalogFilter(filters, 'age', undefined)).toEqual({ category: 'dice', short: true, forAge: undefined });
  });
});
