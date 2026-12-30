import { beforeEach, describe, expect, it } from '@jest/globals';
import { renderHook } from '@testing-library/react-native';
import type { EntrySheet } from '@/domain/game/entrySheet';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Rules } from '@/domain/game/types';
import { useCalculatorSheet } from '@/features/round-entry/hooks/useCalculatorSheet';
import { TestProviders } from '@/test/render';
import { resetRouter, router, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';

/** Starts a game of Ana and Ben and points the route at it. */
async function aRunningGame(rules: Readonly<Rules> = QUICK_RULES) {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Test',
    rules,
    participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
  });
  setParams({ id: game.id });
  return game;
}

const renderExits = () => renderHook(() => useCalculatorSheet('round').exits, { wrapper: TestProviders });

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('useCalculatorSheet game', () => {
  /** The sheet's game for a finished game of Ana and Ben, as the route asks, to add a round or to correct round 1. */
  async function sheetGameOfFinished(sheet: EntrySheet, edit?: string) {
    const game = await aRunningGame();
    await testApp().services.games.finish(game.id);
    setParams({ id: game.id, ...(edit === undefined ? {} : { edit }) });
    const { result } = await renderHook(() => useCalculatorSheet(sheet), { wrapper: TestProviders });

    return result.current;
  }

  it.each<EntrySheet>(['tarot', 'uno', 'yams', 'molkky', 'darts', 'babyfoot', 'final'])(
    'stays none on the %s sheet for a finished game, whatever round the route names, as it would add a round',
    async (sheet) => {
      expect((await sheetGameOfFinished(sheet, '1')).game).toBeUndefined();
    }
  );
});

describe('useCalculatorSheet exits', () => {
  it('keeps the round being corrected in the free entry link, which would otherwise open a new round', async () => {
    const game = await aRunningGame();
    setParams({ id: game.id, edit: '2' });
    const { result } = await renderExits();

    result.current.freeEntry();

    expect(router.replace).toHaveBeenCalledWith({ pathname: '/game/[id]/round', params: { id: game.id, edit: '2' } });
  });
});
