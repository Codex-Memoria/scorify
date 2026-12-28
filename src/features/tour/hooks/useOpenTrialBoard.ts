import { useEffect, useEffectEvent } from 'react';
import { useRouter } from 'expo-router';
import { hrefOf } from '@/features/tour/utils/tourScreens';
import { useTour } from '@/store/selectors';

/**
 * Opens the trial game's board when the tour has made the game, once: the tour goes there by itself, nothing on screen
 * leads to it. The game's other screens are reached by the steps' buttons and by the board itself.
 */
export function useOpenTrialBoard(): void {
  const router = useRouter();
  const gameId = useTour()?.trial?.gameId;
  // An event, not a dependency: a new router on each render must not open the board again.
  const open = useEffectEvent(() => router.push(hrefOf('game', gameId)));
  useEffect(() => {
    if (gameId) open();
  }, [gameId]);
}
