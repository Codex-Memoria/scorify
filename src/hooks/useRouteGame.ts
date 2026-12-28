import type { GameId } from '@/domain/game/ids';
import { toGameId } from '@/domain/game/ids';
import type { Game } from '@/domain/game/types';
import { useLiveGame } from '@/store/selectors';
import { useRouteId } from '@/hooks/useRouteParam';

/** The game the route names, undefined once it is deleted. */
export function useRouteGame(): { readonly id: GameId; readonly game: Game | undefined } {
  const id = toGameId(useRouteId());
  return { id, game: useLiveGame(id) };
}
