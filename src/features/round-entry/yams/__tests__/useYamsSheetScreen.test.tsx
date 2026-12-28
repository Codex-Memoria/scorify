import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import { useYamsSheetScreen } from '@/features/round-entry/yams/hooks/useYamsSheetScreen';
import { TestProviders } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { seatIdsOf } from '@/test/seats';
import { shown } from '@/test/sheets';
import { resetApp, testApp } from '@/test/testApp';

/** The first turn of a Yams game of Ana and Ben. */
async function renderSheet() {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Yams',
    rules: { ...QUICK_RULES, maxRounds: 13, calculator: 'yams' },
    participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
  });
  setParams({ id: game.id });
  const hook = await renderHook(() => useYamsSheetScreen(), { wrapper: TestProviders });
  return { ...hook, ids: seatIdsOf(game, 2) };
}

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('useYamsSheetScreen, pressed before the sheet is drawn again', () => {
  it('saves the points written just before the turn is', async () => {
    const { result, ids } = await renderSheet();
    const [ana, ben] = ids;
    await act(() => shown(result.current).show(ana, 'chance'));
    await act(() => shown(result.current).pickPoints(20));
    await act(() => shown(result.current).show(ben, 'chance'));
    const { pickPoints, validate } = shown(result.current);

    await act(async () => {
      pickPoints(12);
      validate();
    });

    expect(testApp().store.getState().games[0]?.rounds[0]?.scores).toEqual({ [ana]: 20, [ben]: 12 });
  });

  it('takes a cross back when it is pressed twice', async () => {
    const { result, ids } = await renderSheet();
    await act(() => shown(result.current).show(ids[0], 'chance'));
    const { toggleCross } = shown(result.current);

    await act(() => {
      toggleCross();
      toggleCross();
    });

    expect(shown(result.current).current?.entry).toBeUndefined();
  });
});
