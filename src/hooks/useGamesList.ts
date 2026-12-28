import { useState } from 'react';
import type { CatalogFilters } from '@/catalog/search';
import { useI18n } from '@/i18n';
import { useTemplatesByPlays } from '@/store/selectors';
import type { FilterModel } from '@/lib/filterGroups';
import type { CatalogGroupKey } from '@/utils/catalogFilter';
import { catalogFilterGroups, chooseCatalogFilter, NO_CATALOG_FILTERS } from '@/utils/catalogFilter';
import type { GamesSection } from '@/utils/gameSections';
import { gameSections } from '@/utils/gameSections';

/** The games list: its search and filters, and the sections they leave. */
export interface GamesListModel {
  readonly query: string;
  readonly setQuery: (query: string) => void;
  readonly filters: FilterModel<CatalogGroupKey>;
  /** Lifts every filter; the search stays. */
  readonly clearFilters: () => void;
  /** « Tes jeux » then « Tous les jeux », each left out when empty. */
  readonly sections: readonly GamesSection[];
}

/** The games the user plays and the rest of the catalogue, searched and filtered (decision 0021). */
export function useGamesList(): GamesListModel {
  const { locale, tr } = useI18n();
  const templates = useTemplatesByPlays();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<CatalogFilters>(NO_CATALOG_FILTERS);
  return {
    query,
    setQuery,
    filters: {
      groups: catalogFilterGroups(tr, filter),
      choose: (group, optionKey) => setFilter((f) => chooseCatalogFilter(f, group, optionKey)),
    },
    clearFilters: () => setFilter(NO_CATALOG_FILTERS),
    sections: gameSections({ templates, query, filters: filter, locale }),
  };
}
