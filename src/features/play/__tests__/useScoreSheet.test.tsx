import { beforeEach, describe, expect, it } from '@jest/globals';
import { renderHook } from '@testing-library/react-native';
import type { RunningGame } from '@/domain/game/types';
import { useScoreSheet } from '@/features/play/hooks/useScoreSheet';
import type { AGameOptions } from '@/test/aGame';
import { aGame } from '@/test/aGame';
import { TestProviders } from '@/test/render';
import { required } from '@/test/required';
import { resetRouter } from '@/test/router';
import { resetApp } from '@/test/testApp';

/** Two seats, a and b, who played two rounds, unless the test gives others. */
function twoSeatGame(options: AGameOptions = {}): RunningGame {
  return aGame({
    guests: ['a', 'b'],
    rounds: [
      { a: 30, b: 10 },
      { a: 5, b: 10 },
    ],
    ...options,
  });
}

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('useScoreSheet', () => {
  it('offers the round menu, except on a read-only sheet', async () => {
    const game = twoSeatGame();

    const editable = await renderHook(() => required(useScoreSheet(game), 'sheet'), { wrapper: TestProviders });
    const recap = await renderHook(() => required(useScoreSheet(game, true), 'sheet'), { wrapper: TestProviders });

    expect(editable.result.current.chooseRoundAction).toBeDefined();
    expect(recap.result.current.chooseRoundAction).toBeUndefined();
  });
});
