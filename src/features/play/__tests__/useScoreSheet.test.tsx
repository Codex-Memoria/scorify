import { beforeEach, describe, expect, it } from '@jest/globals';
import { renderHook } from '@testing-library/react-native';
import { finishGame } from '@/domain/game/lifecycle';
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
  it('ranks the seats with their totals and marks the leader', async () => {
    const game = twoSeatGame();

    const { result } = await renderHook(() => required(useScoreSheet(game), 'sheet'), { wrapper: TestProviders });

    expect(result.current.standings.map((s) => [s.row.participant.id, s.row.total, s.isLeader])).toEqual([
      ['a', 35, true],
      ['b', 20, false],
    ]);
  });

  it('marks nobody as leader before the first round', async () => {
    const game = twoSeatGame({ rounds: [] });

    const { result } = await renderHook(() => required(useScoreSheet(game), 'sheet'), { wrapper: TestProviders });

    expect(result.current.standings.some((s) => s.isLeader)).toBe(false);
  });

  it('offers the round menu, except on a read-only sheet', async () => {
    const game = twoSeatGame();

    const editable = await renderHook(() => required(useScoreSheet(game), 'sheet'), { wrapper: TestProviders });
    const recap = await renderHook(() => required(useScoreSheet(game, true), 'sheet'), { wrapper: TestProviders });

    expect(editable.result.current.chooseRoundAction).toBeDefined();
    expect(recap.result.current.chooseRoundAction).toBeUndefined();
  });

  it('names no next dealer once the game is finished', async () => {
    const game = finishGame(twoSeatGame(), 'manual', 0);

    const { result } = await renderHook(() => required(useScoreSheet(game), 'sheet'), { wrapper: TestProviders });

    expect(result.current.nextDealerId).toBeUndefined();
  });

  it('always lists the seats by total, the best first', async () => {
    const game = twoSeatGame({ rounds: [{ a: 5, b: 30 }] });

    const { result } = await renderHook(() => required(useScoreSheet(game), 'sheet'), { wrapper: TestProviders });

    expect(result.current.standings.map((s) => s.row.participant.id)).toEqual(['b', 'a']);
  });

  it('puts the lowest total first in a game the lowest total wins', async () => {
    const game = twoSeatGame({ rules: { winCondition: 'lowest' }, rounds: [{ a: 5, b: 30 }] });

    const { result } = await renderHook(() => required(useScoreSheet(game), 'sheet'), { wrapper: TestProviders });

    expect(result.current.standings.map((s) => s.row.participant.id)).toEqual(['a', 'b']);
  });
});
