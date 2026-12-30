import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import { useWinsSheetScreen } from '@/features/round-entry/wins/hooks/useWinsSheetScreen';
import { TestProviders } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { seatIdsOf } from '@/test/seats';
import { shown } from '@/test/sheets';

async function renderSheet() {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Uno No Mercy',
    rules: { ...QUICK_RULES, calculator: 'wins' },
    participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
  });
  setParams({ id: game.id });
  const hook = await renderHook(() => useWinsSheetScreen(), { wrapper: TestProviders });
  return {
    ...hook,
    ids: seatIdsOf(game, 2),
  };
}

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('useWinsSheetScreen', () => {
  it('counts the round’s win for the player picked, who then leads', async () => {
    const { result, ids } = await renderSheet();

    await act(() => shown(result.current).toggleWinner(ids[1]));

    expect(shown(result.current).options.map((o) => o.detail)).toEqual(['0 victoire', '1 victoire · en tête']);
    expect(shown(result.current).verdict).toBe('Ben gagne la manche.');
  });

  it('names a team that wins the round with no verb that would agree with its name', async () => {
    const game = await testApp().services.games.start({
      templateId: null,
      name: 'Presages',
      rules: { ...QUICK_RULES, calculator: 'wins', teamPlay: true },
      participants: ['Les Bleus', 'Les Rouges'].map((teamName, color) => ({
        teamName,
        color,
        members: [{ guestName: `${teamName} 1` }, { guestName: `${teamName} 2` }],
      })),
    });
    setParams({ id: game.id });
    const { result } = await renderHook(() => useWinsSheetScreen(), { wrapper: TestProviders });

    await act(() => shown(result.current).toggleWinner(seatIdsOf(game, 2)[0]));

    expect(shown(result.current).verdict).toBe('Manche gagnée : Les Bleus.');
  });

  it('unpicks a player tapped twice before the sheet is drawn again', async () => {
    const { result, ids } = await renderSheet();
    const { toggleWinner } = shown(result.current);

    await act(() => {
      toggleWinner(ids[0]);
      toggleWinner(ids[0]);
    });

    expect(shown(result.current).hasWinner).toBe(false);
  });
});
