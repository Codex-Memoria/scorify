import type { Href } from 'expo-router';
import type { GameId } from '@/domain/game/ids';
import type { TourScreenId } from '@/domain/tour/tourSteps';
import { keysOf } from '@/lib/records';

/**
 * Where each screen of the tour is: its route's file segments (an index route adds none, a group is one) and its address,
 * which a screen of the trial game builds from the game's id.
 */
const ROUTES: Readonly<Record<TourScreenId, { readonly segmentPath: string; readonly href: (gameId: GameId | undefined) => Href }>> = {
  home: { segmentPath: '(tabs)', href: () => '/' },
  playerSheet: { segmentPath: 'players/edit', href: () => '/players/edit' },
  game: { segmentPath: 'game/[id]', href: (id) => ({ pathname: '/game/[id]', params: { id: required(id) } }) },
  roundSheet: { segmentPath: 'game/[id]/round', href: (id) => ({ pathname: '/game/[id]/round', params: { id: required(id) } }) },
  end: { segmentPath: 'game/[id]/end', href: (id) => ({ pathname: '/game/[id]/end', params: { id: required(id) } }) },
};

/** The screen of the tour that `segments` name; undefined for any other, such as another tab or the settings. */
export function tourScreenOf(segments: readonly string[]): TourScreenId | undefined {
  const route = segments.join('/');
  return keysOf(ROUTES).find((screen) => ROUTES[screen].segmentPath === route);
}

/**
 * The address that opens `screen`.
 * @param gameId - the trial game, which the screens of the game need.
 */
export function hrefOf(screen: TourScreenId, gameId?: GameId): Href {
  return ROUTES[screen].href(gameId);
}

/** The id of the trial game a screen of it is opened on: the tour has made it by the time a step opens such a screen. */
function required(gameId: GameId | undefined): GameId {
  if (gameId === undefined) throw new Error('The tour opens a screen of its trial game before it made one');
  return gameId;
}
