import { waitFor } from '@testing-library/react-native';
import type { GameRound } from '@/domain/game/types';
import { testApp } from './testApp';

const firstGameRounds = (): readonly GameRound[] => testApp().store.getState().games[0]?.rounds ?? [];

/** Runs `action` (a press on a sheet), waits for the round it adds to the first game and returns it. */
export async function roundAddedBy(action: () => Promise<unknown>): Promise<GameRound> {
  const before = firstGameRounds().length;
  await action();
  return waitFor(() => {
    const round = firstGameRounds()[before];
    if (!round) throw new Error(`round ${before + 1} is not saved yet`);
    return round;
  });
}
