import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import { useSkyjoSheetScreen } from '@/features/round-entry/skyjo/hooks/useSkyjoSheetScreen';
import fr from '@/i18n/fr';
import { heardAnnouncements } from '@/test/a11y';
import { TestProviders } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { seatIdsOf } from '@/test/seats';
import { shown } from '@/test/sheets';

async function renderSheet(targetScore?: number, teams = false) {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Skyjo',
    rules: {
      ...QUICK_RULES,
      winCondition: 'lowest',
      allowNegative: true,
      calculator: 'skyjo',
      ...(targetScore === undefined ? {} : { targetScore }),
      ...(teams ? { teamPlay: true } : {}),
    },
    participants: teams
      ? ['Les Bleus', 'Les Rouges'].map((teamName, color) => ({
          teamName,
          color,
          members: [{ guestName: `${teamName} 1` }, { guestName: `${teamName} 2` }],
        }))
      : ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
  });
  setParams({ id: game.id });
  const hook = await renderHook(() => useSkyjoSheetScreen(), { wrapper: TestProviders });
  return {
    ...hook,
    ids: seatIdsOf(game, 2),
  };
}

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('useSkyjoSheetScreen', () => {
  it('says the total a keypad card or a step sets, but not a typed one', async () => {
    const { result, ids } = await renderSheet();
    const said = heardAnnouncements();

    await act(() => shown(result.current).dispatch({ type: 'typeTotal', participantId: ids[0], text: '4' }));
    await act(() => shown(result.current).dispatch({ type: 'stepTotal', participantId: ids[0], delta: 5 }));
    await act(() => shown(result.current).dispatch({ type: 'pickMode', participantId: ids[1], mode: 'grid' }));
    await act(() => shown(result.current).dispatch({ type: 'selectCard', card: { participantId: ids[1], index: 0 } }));
    await act(() => shown(result.current).dispatch({ type: 'putCard', value: 12 }));

    expect(said).toEqual([
      fr.common.labelled(fr.skyjo.totalLabel('Ana'), fr.format.score(9)),
      fr.common.labelled(fr.skyjo.totalLabel('Ben'), fr.format.score(12)),
    ]);
  });

  it('asks who ended the round before scoring it', async () => {
    const { result } = await renderSheet();

    expect(shown(result.current).notice).toEqual({ text: 'Choisis qui a fini la manche pour voir les scores.', tone: 'muted' });
    expect(shown(result.current).canValidate).toBe(false);
  });

  it('doubles the finisher who does not have the lowest total', async () => {
    const { result, ids } = await renderSheet();
    await act(() => shown(result.current).dispatch({ type: 'typeTotal', participantId: ids[0], text: '14' }));
    await act(() => shown(result.current).dispatch({ type: 'typeTotal', participantId: ids[1], text: '9' }));

    await act(() => shown(result.current).dispatch({ type: 'toggleFinisher', participantId: ids[0] }));

    expect(shown(result.current).seats.map((s) => [s.score, s.isDoubled])).toEqual([
      [28, true],
      [9, false],
    ]);
    expect(shown(result.current).canValidate).toBe(true);
  });

  it('points at a total no grid can make', async () => {
    const { result, ids } = await renderSheet();
    await act(() => shown(result.current).dispatch({ type: 'typeTotal', participantId: ids[1], text: '500' }));

    await act(() => shown(result.current).dispatch({ type: 'toggleFinisher', participantId: ids[0] }));

    expect(shown(result.current).notice).toEqual({ text: 'Total impossible · Ben\u00A0: entre −24 et 144.', tone: 'danger' });
  });

  it('names a team that wins the game with no verb that would agree with its name', async () => {
    const { result, ids } = await renderSheet(100, true);
    await act(() => shown(result.current).dispatch({ type: 'typeTotal', participantId: ids[0], text: '101' }));

    await act(() => shown(result.current).dispatch({ type: 'toggleFinisher', participantId: ids[1] }));

    expect(shown(result.current).gameOverText).toBe('Quelqu’un atteint 100. Victoire\u00A0: Les Rouges avec 0.');
  });

  it('names the winner once the round makes someone reach the target', async () => {
    const { result, ids } = await renderSheet(100);
    await act(() => shown(result.current).dispatch({ type: 'typeTotal', participantId: ids[0], text: '101' }));

    await act(() => shown(result.current).dispatch({ type: 'toggleFinisher', participantId: ids[1] }));

    expect(shown(result.current).gameOverText).toBe('Quelqu’un atteint 100\u00A0: Ben gagne la partie avec 0.');
  });

  it('saves the total stepped just before the main button, though the sheet is not drawn again in between', async () => {
    const { result, ids } = await renderSheet();
    await act(() => shown(result.current).dispatch({ type: 'toggleFinisher', participantId: ids[0] }));
    await act(() => shown(result.current).dispatch({ type: 'typeTotal', participantId: ids[1], text: '20' }));
    const { dispatch, validate } = shown(result.current);

    await act(async () => {
      dispatch({ type: 'stepTotal', participantId: ids[1], delta: 5 });
      validate();
    });

    expect(testApp().store.getState().games[0]?.rounds[0]?.scores).toEqual({ [ids[0]]: 0, [ids[1]]: 25 });
  });

  it('saves nothing when a total no grid can make is typed just before the main button', async () => {
    const { result, ids } = await renderSheet();
    await act(() => shown(result.current).dispatch({ type: 'toggleFinisher', participantId: ids[0] }));
    const { dispatch, validate } = shown(result.current);

    await act(async () => {
      dispatch({ type: 'typeTotal', participantId: ids[1], text: '999' });
      validate();
    });

    expect(testApp().store.getState().games[0]?.rounds).toHaveLength(0);
  });

  it('says the total two steps make before the sheet is drawn again', async () => {
    const said = heardAnnouncements();
    const { result, ids } = await renderSheet();
    const { dispatch } = shown(result.current);

    await act(() => {
      dispatch({ type: 'stepTotal', participantId: ids[1], delta: 5 });
      dispatch({ type: 'stepTotal', participantId: ids[1], delta: 5 });
    });

    expect(said.at(-1)).toBe(fr.common.labelled(fr.skyjo.totalLabel('Ben'), fr.format.score(10)));
  });
});
