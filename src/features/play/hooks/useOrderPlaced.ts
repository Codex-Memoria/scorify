import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { isFinishOrder } from '@/domain/game/counting';
import type { Game } from '@/domain/game/types';
import { useServices } from '@/hooks/useServices';

/**
 * How many seats of a finish order game are placed on its sheet and not saved. The sheet keeps the
 * order in storage and the store knows nothing of it, so it is read again each time the screen
 * gains the focus back.
 */
export function useOrderPlaced(game: Game | undefined): number {
  const { finishOrderDrafts } = useServices();
  const read = useCallback((): number => {
    if (!game || !isFinishOrder(game.rulesSnapshot)) return 0;
    const order = finishOrderDrafts.load(
      game.id,
      game.participants.map((p) => p.id)
    );
    return order?.flat().length ?? 0;
  }, [finishOrderDrafts, game]);
  const [placed, setPlaced] = useState(read);
  // useFocusEffect runs its callback again whenever it is a new function.
  useFocusEffect(useCallback(() => setPlaced(read()), [read]));
  return placed;
}
