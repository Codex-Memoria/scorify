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

/** Asking the team for a game the catalogue lacks. */
export interface MissingGameProposal {
  /** The game searched, as it was typed, when none matches and no filter may hide it. */
  readonly name: string | undefined;
  readonly write: () => void;
}

/** The games list: its search and filters, and the sections they leave. */
export interface GamesListModel {
  readonly query: string;
  readonly setQuery: (query: string) => void;
  readonly filters: FilterModel<CatalogGroupKey>;
  /** Lifts every filter; the search stays. */
  readonly clearFilters: () => void;
  /** « Tes jeux » then « Tous les jeux », each left out when empty. */
  readonly sections: readonly GamesSection[];
  /** Undefined with no server to ask. */
  readonly proposal: MissingGameProposal | undefined;
}

/** The games the user plays and the rest of the catalogue, searched and filtered (decision 0021). */
export function useGamesList(): GamesListModel {
  const { locale, tr } = useI18n();
  const router = useRouter();
  const { feedback } = useServices();
  const templates = useTemplatesByPlays();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<CatalogFilters>(NO_CATALOG_FILTERS);
  const sections = gameSections({ templates, query, filters: filter, locale });
  const name = sections.length === 0 && !isFiltering(filter) ? query.trim() : undefined;
  const write = (): void => router.push({ pathname: '/message', params: { kind: 'missingGame', ...(name === undefined ? {} : { text: name }) } });

  return {
    query,
    setQuery,
    filters: {
      groups: catalogFilterGroups(tr, filter),
      choose: (group, optionKey) => setFilter((f) => chooseCatalogFilter(f, group, optionKey)),
    },
    clearFilters: () => setFilter(NO_CATALOG_FILTERS),
    sections,
    proposal: feedback.takesMessages() ? { name, write } : undefined,
  };
}
