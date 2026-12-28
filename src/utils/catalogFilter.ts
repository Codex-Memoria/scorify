import type { CatalogFilters } from '@/catalog/search';
import { CATALOG_CATEGORIES } from '@/catalog/types';
import type { Dict } from '@/i18n';
import type { FilterGroup } from '@/lib/filterGroups';

/** The catalogue's filters, as the filter sheet names them. */
export type CatalogGroupKey = 'category' | 'duration' | 'age';

/** The ages the age filter offers, as boxes print them. */
const AGE_CHOICES: readonly number[] = [6, 8, 10, 12];

/** The one choice of the duration group: games of half an hour or less. */
const SHORT_KEY = 'short';

/** The filters that keep every game. */
export const NO_CATALOG_FILTERS: CatalogFilters = {};

/** The groups of the catalogue filter sheet, each with the choice in force. */
export function catalogFilterGroups(tr: Dict, filters: Readonly<CatalogFilters>): FilterGroup<CatalogGroupKey>[] {
  return [categoryGroup(tr, filters), durationGroup(tr, filters), ageGroup(tr, filters)];
}

/** The filters after a choice in a group; an undefined option lifts that group's filter. */
export function chooseCatalogFilter(filters: Readonly<CatalogFilters>, group: CatalogGroupKey, optionKey: string | undefined): CatalogFilters {
  switch (group) {
    case 'category':
      return { ...filters, category: CATALOG_CATEGORIES.find((category) => category === optionKey) };
    case 'duration':
      return { ...filters, short: optionKey === SHORT_KEY };
    case 'age':
      return { ...filters, forAge: AGE_CHOICES.find((age) => String(age) === optionKey) };
  }
}

function categoryGroup(tr: Dict, { category }: Readonly<CatalogFilters>): FilterGroup<CatalogGroupKey> {
  const options = CATALOG_CATEGORIES.map((key) => ({ key, label: tr.catalog.categories[key] }));
  return { key: 'category', label: tr.catalog.category, allLabel: tr.catalog.all, options, selected: options.find((o) => o.key === category) };
}

function durationGroup(tr: Dict, { short }: Readonly<CatalogFilters>): FilterGroup<CatalogGroupKey> {
  const options = [{ key: SHORT_KEY, label: tr.catalog.shortFilter }];
  return { key: 'duration', label: tr.catalog.durationFilter, allLabel: tr.catalog.anyDuration, options, selected: short ? options[0] : undefined };
}

function ageGroup(tr: Dict, { forAge }: Readonly<CatalogFilters>): FilterGroup<CatalogGroupKey> {
  const options = AGE_CHOICES.map((age) => ({ key: String(age), label: tr.catalog.forAge(age) }));
  return { key: 'age', label: tr.catalog.ageFilter, allLabel: tr.catalog.anyAge, options, selected: options.find((o) => o.key === String(forAge)) };
}
