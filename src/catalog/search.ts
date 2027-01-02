import { OFFERED_GAMES } from './list';
import { GUIDE_TRANSLATIONS } from './guides';
import type { CatalogCategory, CatalogGame } from './types';
import { fold } from '@/lib/text';

/** What narrows the catalogue beside the search: a category, a short game, the age of the youngest player. */
export interface CatalogFilters {
  readonly category?: CatalogCategory | undefined;
  /** Only games whose box says they last half an hour or less. */
  readonly short?: boolean | undefined;
  /** Only games the box allows from this age or younger; a game whose age is unknown is left out. */
  readonly forAge?: number | undefined;
}

/** Longest box playing time a « short » game may have, in minutes. */
const SHORT_GAME_MINUTES = 30;

// Shown games with their names in every language and their aliases, computed once: the search runs on every keystroke.
const searchable = OFFERED_GAMES.map((game) => ({
  game,
  key: [game.name.fr, game.name.en, ...Object.values(GUIDE_TRANSLATIONS).map((t) => t[game.id].name), ...(game.aliases ?? [])]
    .map(searchKey)
    .join(' '),
}));

/** Whether any filter is in force. */
export function isFiltering({ category, short, forAge }: Readonly<CatalogFilters>): boolean {
  return category !== undefined || short === true || forAge !== undefined;
}

/** Search on the name in every language and on the aliases, ignoring case, accents, punctuation and spaces; disabled games never show. */
export function searchCatalog(query: string, filters: CatalogFilters = {}): readonly CatalogGame[] {
  const q = searchKey(query);
  return searchable.filter(({ game, key }) => matchesFilters(game, filters) && (!q || key.includes(q))).map(({ game }) => game);
}

/** A name as it is searched, its words joined: « 10 000 » answers « 10000 », and « Baby-foot » « babyfoot ». */
function searchKey(name: string): string {
  return fold(name).replaceAll(' ', '');
}

function matchesFilters(game: CatalogGame, { category, short, forAge }: CatalogFilters): boolean {
  const { playMinutes, minAge } = game.box ?? {};
  if (category && game.category !== category) return false;
  if (short && !(playMinutes && playMinutes.max <= SHORT_GAME_MINUTES)) return false;
  return forAge === undefined || (minAge !== undefined && minAge <= forAge);
}
