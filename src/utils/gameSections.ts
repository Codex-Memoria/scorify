import { catalogGameOf } from '@/catalog/entries';
import { guideText } from '@/catalog/guides';
import type { CatalogFilters } from '@/catalog/search';
import { isFiltering, searchCatalog } from '@/catalog/search';
import type { CatalogGame } from '@/catalog/types';
import type { TemplatePlays } from '@/domain/game/order';
import type { Locale } from '@/lib/format';
import { matchesQuery } from '@/lib/text';

/** A game of the user's own: played, adapted or made by hand, with its plays and the catalogue game it comes from. */
export interface MyGameEntry extends TemplatePlays {
  readonly kind: 'mine';
  readonly catalog: CatalogGame | undefined;
}

/** A catalogue game nobody has played, with its name in the language. */
export interface CatalogueGameEntry {
  readonly kind: 'catalogue';
  readonly game: CatalogGame;
  readonly name: string;
}

/** A row of the games list. */
export type GameEntry = MyGameEntry | CatalogueGameEntry;

/** « Tes jeux » then « Tous les jeux ». */
export type GamesSectionKey = 'mine' | 'all';

/** One section of the games list, shaped for a `SectionList`. */
export interface GamesSection {
  readonly key: GamesSectionKey;
  readonly data: readonly GameEntry[];
}

/** What the games list is made of. */
export interface GamesSource {
  /** The user's games, most played first, then by name, as `templatesByPlays` gives them. */
  readonly templates: readonly TemplatePlays[];
  readonly query: string;
  readonly filters: Readonly<CatalogFilters>;
  readonly locale: Locale;
}

/**
 * Splits the games into the user's own, most played first, and the rest of the catalogue, by name; an empty section is left out.
 * The search and the filters narrow both: a game whose facts are unknown, as one made by hand, does not pass a filter.
 */
export function gameSections({ templates, query, filters, locale }: Readonly<GamesSource>): GamesSection[] {
  const found = searchCatalog(query, filters);
  const foundIds = new Set(found.map((game) => game.id));
  const filtering = isFiltering(filters);
  const mine = templates
    .map((entry): MyGameEntry => ({ kind: 'mine', ...entry, catalog: catalogGameOf(entry.template) }))
    .filter(({ template, catalog }) => (catalog !== undefined && foundIds.has(catalog.id)) || (!filtering && matchesQuery(template.name, query)));
  const adopted = new Set(templates.flatMap(({ template }) => catalogGameOf(template)?.id ?? []));
  const rest = found
    .filter((game) => !adopted.has(game.id))
    .map((game): CatalogueGameEntry => ({ kind: 'catalogue', game, name: guideText(game, locale).name }))
    .sort((a, b) => a.name.localeCompare(b.name));
  const sections: readonly GamesSection[] = [
    { key: 'mine', data: mine },
    { key: 'all', data: rest },
  ];
  return sections.filter((section) => section.data.length > 0);
}

/** A row's stable key: its template's id, or its catalogue id. */
export function gameEntryKey(entry: GameEntry): string {
  return entry.kind === 'mine' ? entry.template.id : entry.game.id;
}
