import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import { MANILLE_COUNTS } from '@/domain/rulesets/manille/manille';
import { useManilleSheetScreen } from '@/features/round-entry/manille/hooks/useManilleSheetScreen';
import { TestProviders } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { required } from '@/test/required';
import { shown } from '@/test/sheets';

/** Starts a Manille game of « Nous » against « Eux » and points the route at it. */
async function aManilleGame() {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Manille',
    rules: { ...QUICK_RULES, calculator: 'manille', teamPlay: true },
    participants: [
      { color: 0, teamName: 'Nous', members: [{ guestName: 'Ana' }, { guestName: 'Cléo' }] },
      { color: 1, teamName: 'Eux', members: [{ guestName: 'Ben' }, { guestName: 'Dan' }] },
    ],
  });
  setParams({ id: game.id });
}

const renderSheet = () => renderHook(() => useManilleSheetScreen(), { wrapper: TestProviders });
const tens = required(MANILLE_COUNTS[0], 'count of tens');

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('useManilleSheetScreen', () => {
  it('gives the other team the rest when one team steps its points', async () => {
    await aManilleGame();
    const { result } = await renderSheet();

    await act(() => shown(result.current).shiftPoints(1, 10));

    expect(shown(result.current).teams.map((t) => [t.points, t.score])).toEqual([
      [24, 0],
      [44, 10],
    ]);
  });

  it('keeps both of two cards counted before the sheet is drawn again, and the total they make', async () => {
    await aManilleGame();
    const { result } = await renderSheet();
    await act(() => shown(result.current).pickMode(0, 'count'));
    const { stepCard, pickMode } = shown(result.current);

    await act(() => {
      stepCard(0, tens, 1);
      stepCard(0, tens, 1);
      pickMode(0, 'total');
    });

    expect(shown(result.current).teams[0]).toMatchObject({ mode: 'total', points: 10, counts: { tens: 2 } });
  });

  it('saves the points stepped and the trumps dropped just before the main button', async () => {
    await aManilleGame();
    const { result } = await renderSheet();
    const { shiftPoints, toggleNoTrump, validate } = shown(result.current);

    await act(async () => {
      shiftPoints(0, 6);
      toggleNoTrump();
      validate();
    });

    expect(Object.values(testApp().store.getState().games[0]?.rounds[0]?.scores ?? {})).toEqual([12, 0]);
  });
});
