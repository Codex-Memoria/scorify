import { useState } from 'react';
import { useRouter } from 'expo-router';
import type { CatalogFilters } from '@/catalog/search';
import { isFiltering } from '@/catalog/search';
import { useServices } from '@/hooks/useServices';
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
  /** Asks the team for the game searched, named as it was typed; undefined while a filter may hide it, or with no server to ask. */
  readonly propose: (() => void) | undefined;
}

/** The games the user plays and the rest of the catalogue, searched and filtered (decision 0021). */
export function useGamesList(): GamesListModel {
  const { locale, tr } = useI18n();
  const router = useRouter();
  const { feedback } = useServices();
  const templates = useTemplatesByPlays();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<CatalogFilters>(NO_CATALOG_FILTERS);
  const missingName = query.trim();
  const canPropose = feedback.takesMessages() && missingName !== '' && !isFiltering(filter);

  return {
    query,
    setQuery,
    filters: {
      groups: catalogFilterGroups(tr, filter),
      choose: (group, optionKey) => setFilter((f) => chooseCatalogFilter(f, group, optionKey)),
    },
    clearFilters: () => setFilter(NO_CATALOG_FILTERS),
    sections: gameSections({ templates, query, filters: filter, locale }),
    propose: canPropose ? () => router.push({ pathname: '/message', params: { kind: 'missingGame', text: missingName } }) : undefined,
  };
}
