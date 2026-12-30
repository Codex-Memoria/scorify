import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import { useMolkkySheetScreen } from '@/features/round-entry/molkky/hooks/useMolkkySheetScreen';
import { TestProviders } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { shown } from '@/test/sheets';

async function renderSheet() {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Mölkky',
    rules: { ...QUICK_RULES, calculator: 'molkky', targetScore: 50 },
    participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
  });
  setParams({ id: game.id });
  return renderHook(() => useMolkkySheetScreen(), { wrapper: TestProviders });
}

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('useMolkkySheetScreen', () => {
  it('scores one pin by its number', async () => {
    const { result } = await renderSheet();

    await act(() => shown(result.current).togglePin(9));

    expect(shown(result.current).throwText).toBe('+9');
    expect(shown(result.current).pinsText).toBe('Quille 9\u00A0: 9 points');
  });

  it('records no throw when its only pin is stood back up just before the main button', async () => {
    const { result } = await renderSheet();
    await act(() => shown(result.current).togglePin(9));
    const { togglePin, recordThrow } = shown(result.current);

    await act(async () => {
      togglePin(9);
      recordThrow();
    });

    expect(testApp().store.getState().games[0]?.rounds).toEqual([]);
  });

  it('records no miss when a pin was tapped just before', async () => {
    const { result } = await renderSheet();
    const { togglePin, recordMiss } = shown(result.current);

    await act(async () => {
      togglePin(9);
      recordMiss();
    });

    expect(testApp().store.getState().games[0]?.rounds).toEqual([]);
    expect(shown(result.current).fallenPins).toEqual([9]);
  });
});
