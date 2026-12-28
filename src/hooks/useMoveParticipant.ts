import type { GameId, ParticipantId } from '@/domain/game/ids';
import type { Game } from '@/domain/game/types';
import { moveItem } from '@/lib/list';
import { useAction } from './useAction';
import { useServices } from './useServices';

/** Moves a seat one place up or down in the playing order, with a tick; the ends do nothing. */
export function useMoveParticipant(game: Game | undefined): (index: number, direction: -1 | 1) => void {
  const { device, games } = useServices();
  // The tick is part of the action, so a tap ignored while the previous move saves gives none.
  const [reorder] = useAction((gameId: GameId, order: readonly ParticipantId[]) => {
    device.haptics.selection();
    return games.reorderParticipants(gameId, order);
  });
  return (index: number, direction: -1 | 1) => {
    if (!game) return;
    const next = moveItem(game.participants, index, direction);
    if (next === game.participants) return;
    reorder(
      game.id,
      next.map((p) => p.id)
    );
  };
}
