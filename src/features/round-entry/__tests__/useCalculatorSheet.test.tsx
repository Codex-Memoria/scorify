import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook, screen } from '@testing-library/react-native';
import type { EntrySheet } from '@/domain/game/entrySheet';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Rules } from '@/domain/game/types';
import fr from '@/i18n/fr';
import { useCalculatorSheet } from '@/features/round-entry/hooks/useCalculatorSheet';
import { TestProviders } from '@/test/render';
import { resetRouter, router, setParams } from '@/test/router';
import { seatIdsOf } from '@/test/seats';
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

  it('is none for a finished game the sheet would add a round to', async () => {
    expect((await sheetGameOfFinished('belote')).game).toBeUndefined();
  });

  it.each<EntrySheet>(['belote', 'finishOrder'])(
    'is the finished game for the %s sheet that corrects one of its rounds, and tells which',
    async (sheet) => {
      const { game, editIndex } = await sheetGameOfFinished(sheet, '1');

      expect(game?.status).toBe('finished');
      expect(editIndex).toBe(1);
    }
  );

  it('is the finished game for the final sheet that corrects a round scored line by line', async () => {
    const rules = { ...QUICK_RULES, finalScoring: true, sheetLines: [{ id: 'trees' }] };
    const participants = [{ guestName: 'Ana', color: 0 }];
    const { id, participants: seats } = await testApp().services.games.start({ templateId: null, name: 'Test', rules, participants });
    await testApp().services.games.submitSheet(id, { [`${seats[0]?.id}`]: { trees: 3 } });
    setParams({ id, edit: '1' });

    const { result } = await renderHook(() => useCalculatorSheet('final'), { wrapper: TestProviders });

    expect(result.current.game?.id).toBe(id);
  });

  it.each<EntrySheet>(['tarot', 'uno', 'yams', 'molkky', 'darts', 'babyfoot', 'final'])(
    'stays none on the %s sheet for a finished game, whatever round the route names, as it would add a round',
    async (sheet) => {
      expect((await sheetGameOfFinished(sheet, '1')).game).toBeUndefined();
    }
  );
});

describe('useCalculatorSheet save', () => {
  /** Saves a round of 10 to 5 from `sheet`, in a game that ends at 10. */
  async function submitLastRound(sheet: EntrySheet): Promise<void> {
    const game = await aRunningGame({ ...QUICK_RULES, targetScore: 10 });
    const [ana, ben] = seatIdsOf(game, 2);
    const { result } = await renderHook(() => useCalculatorSheet(sheet), { wrapper: TestProviders });

    await act(async () => result.current.submit({ [ana]: 10, [ben]: 5 }));
  }

  it('asks before a round that ends the game, and saves nothing yet', async () => {
    await submitLastRound('tarot');

    expect(screen.getByText(fr.game.finishTitle)).toBeOnTheScreen();
    expect(testApp().store.getState().games[0]?.rounds).toHaveLength(0);
  });

  it('asks nothing on the final sheet, whose button already says it ends the game', async () => {
    await submitLastRound('final');

    expect(screen.queryByText(fr.game.finishTitle)).not.toBeOnTheScreen();
    expect(testApp().store.getState().games[0]?.rounds).toHaveLength(1);
  });

  it('saves a round that leaves the game going without asking', async () => {
    const game = await aRunningGame();
    const [ana, ben] = seatIdsOf(game, 2);
    const { result } = await renderHook(() => useCalculatorSheet('tarot'), { wrapper: TestProviders });

    await act(async () => result.current.submit({ [ana]: 10, [ben]: 5 }));

    expect(testApp().store.getState().games[0]?.rounds).toHaveLength(1);
  });
});

describe('useCalculatorSheet exits', () => {
  it('leads the free entry link to the same game in free entry, replacing the sheet', async () => {
    const game = await aRunningGame();
    const { result } = await renderExits();

    result.current.freeEntry();

    expect(router.replace).toHaveBeenCalledWith({ pathname: '/game/[id]/round', params: { id: game.id } });
  });

  it('keeps the round being corrected in the free entry link, which would otherwise open a new round', async () => {
    const game = await aRunningGame();
    setParams({ id: game.id, edit: '2' });
    const { result } = await renderExits();

    result.current.freeEntry();

    expect(router.replace).toHaveBeenCalledWith({ pathname: '/game/[id]/round', params: { id: game.id, edit: '2' } });
  });

  it('goes back to the game from its cancel link', async () => {
    await aRunningGame();
    const { result } = await renderExits();

    result.current.cancel();

    expect(router.back).toHaveBeenCalledTimes(1);
  });
});
