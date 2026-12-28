import { useMemo } from 'react';
import type { NameOf } from '@/domain/game/participants';
import { participantNamer } from '@/domain/game/participants';
import type { PreferenceKey } from '@/domain/preferences';
import { templatesByPlays } from '@/domain/stats/stats';
import { PALETTE_SIZE, withLiveColors } from '@/domain/game/colors';
import type { GameId, PlayerId, TemplateId } from '@/domain/game/ids';
import type { TemplatePlays } from '@/domain/game/order';
import type { Game, GameRound, GameTemplate, Player } from '@/domain/game/types';
import type { TourState } from '@/domain/tour/tourState';
import { useAppState } from './StoreProvider';

/**
 * Named reads of the app state for views: games with their players' current colours and names of
 * seats. Views never read the store any other way (decision 0008).
 */

/** Whether the app has loaded its data. */
export function useIsReady(): boolean {
  return useAppState((s) => s.ready);
}

/** How many records the start left out that the user has not been told about. */
export function useUnreadableRecords(): number {
  return useAppState((s) => s.unreadableRecords);
}

/** The guided tour under way and its step, undefined while none runs. */
export function useTour(): TourState | undefined {
  return useAppState((s) => s.tour);
}

/** Whether the home says that the answer about what the app may send was noted. */
export function useIsConsentNoted(): boolean {
  return useAppState((s) => s.isConsentNoted);
}

/** The registered players, in name order. */
export function usePlayers(): readonly Player[] {
  return useAppState((s) => s.players);
}

/** The registered player with this id, undefined once deleted. */
export function usePlayer(id: PlayerId | undefined): Player | undefined {
  return useAppState((s) => s.players.find((p) => p.id === id));
}

/** The saved games, in the order they were added. */
export function useTemplates(): readonly GameTemplate[] {
  return useAppState((s) => s.templates);
}

/** The saved game with this id, undefined without one. */
export function useTemplate(id: TemplateId | null | undefined): GameTemplate | undefined {
  return useAppState((s) => s.templates.find((t) => t.id === id));
}

/** A display preference changed since launch, undefined while only storage holds it. */
export function usePreferenceValue(key: PreferenceKey): string | undefined {
  return useAppState((s) => s.preferences[key]);
}

/**
 * Each game with its players' current colours, kept while the game and the players stay the same
 * objects: saving a round redoes one game, and every screen reading the games shares the work.
 */
const liveGames = new WeakMap<Game, { readonly players: readonly Player[]; readonly live: Game }>();

function liveGameOf(game: Game, players: readonly Player[]): Game {
  const known = liveGames.get(game);
  if (known?.players === players) return known.live;
  const live = withLiveColors(game, players, PALETTE_SIZE);
  liveGames.set(game, { players, live });
  return live;
}

/** A game with its players' current colours: the game only links to registered players. */
export function useLiveGame(id: GameId | undefined): Game | undefined {
  const game = useAppState((s) => s.games.find((g) => g.id === id));
  const players = usePlayers();
  return game && liveGameOf(game, players);
}

/** The round just deleted from this game, which can still be put back; none for another game's, or once the player moved on. */
export function useRemovedRoundOf(gameId: GameId | undefined): GameRound | undefined {
  return useAppState((s) => (s.removedRound?.gameId === gameId ? s.removedRound?.round : undefined));
}

/** Every game with its players' current colours. */
export function useLiveGames(): readonly Game[] {
  const games = useAppState((s) => s.games);
  const players = usePlayers();
  return useMemo(() => games.map((g) => liveGameOf(g, players)), [games, players]);
}

/** The saved games with how many times each was played, most played first, then by name. */
export function useTemplatesByPlays(): readonly TemplatePlays[] {
  const templates = useTemplates();
  const games = useAppState((s) => s.games);
  return useMemo(() => templatesByPlays(templates, games), [templates, games]);
}

/** A seat's display name, `deletedLabel` for a player deleted since. */
export function useParticipantNamer(deletedLabel: string): NameOf {
  const players = usePlayers();
  return useMemo(() => participantNamer(players, deletedLabel), [players, deletedLabel]);
}
