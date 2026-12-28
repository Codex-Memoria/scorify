import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import { useMeneSheetScreen } from '@/features/round-entry/mene/hooks/useMeneSheetScreen';
import { TestProviders } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { seatIdsOf } from '@/test/seats';
import fr from '@/i18n/fr';
import { shown } from '@/test/sheets';

/** Starts a pétanque game of « Bleus » against « Rouges », to 13 unless `targetScore` is null, with `menes` already played. */
async function aPetanqueGame(menes: readonly [number, number][] = [], targetScore: number | null = 13) {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Pétanque',
    rules: { ...QUICK_RULES, calculator: 'petanque', ...(targetScore === null ? {} : { targetScore }) },
    participants: [
      { color: 0, teamName: 'Bleus', members: [{ guestName: 'Ana' }] },
      { color: 1, teamName: 'Rouges', members: [{ guestName: 'Ben' }] },
    ],
  });
  const [blue, red] = seatIdsOf(game, 2);
  for (const [b, r] of menes) await testApp().services.games.submitRound(game.id, { [blue]: b, [red]: r });
  setParams({ id: game.id });
  return [blue, red] as const;
}

const renderSheet = () => renderHook(() => useMeneSheetScreen(), { wrapper: TestProviders });

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('useMeneSheetScreen', () => {
  it('waits for the scoring team and its points', async () => {
    const [blue] = await aPetanqueGame();
    const { result } = await renderSheet();

    await act(() => shown(result.current).pickScorer(blue));

    expect(shown(result.current).canValidate).toBe(false);
    expect(shown(result.current).preview).toBe('Choisis l’équipe qui marque et le nombre de points.');
  });

  it('previews the score after the mène and what each team still needs', async () => {
    const [blue] = await aPetanqueGame([[4, 0]]);
    const { result } = await renderSheet();
    await act(() => shown(result.current).pickScorer(blue));

    await act(() => shown(result.current).pickPoints(2));

    expect(shown(result.current).preview).toBe('Bleus +2\u00A0: 6 à 0');
    expect(shown(result.current).teams.map((t) => t.left)).toEqual([9, 13]);
  });

  it('lists the mènes played by the team that scored them', async () => {
    const [blue, red] = await aPetanqueGame([
      [3, 0],
      [0, 1],
    ]);

    const { result } = await renderSheet();

    expect(shown(result.current).log.map((m) => [m.index, m.participant.id, m.points])).toEqual([
      [1, blue, 3],
      [2, red, 1],
    ]);
    expect(shown(result.current).undoLabel).toBe(fr.round.undoNamed('+1', 'Rouges'));
  });

  it('leaves a mène nobody scored out of the list, and can still take it back', async () => {
    const [blue] = await aPetanqueGame([
      [0, 0],
      [3, 0],
    ]);

    const { result } = await renderSheet();

    expect(shown(result.current).log.map((m) => [m.index, m.participant.id, m.points])).toEqual([[2, blue, 3]]);
    expect(shown(result.current).undoLabel).toBe(fr.round.undoNamed('+3', 'Bleus'));
  });

  it('has no target to reach, and no points left to each team, in a game without one', async () => {
    await aPetanqueGame([[4, 0]], null);

    const { result } = await renderSheet();

    expect(shown(result.current).target).toBeUndefined();
    expect(shown(result.current).teams.map((t) => t.left)).toEqual([undefined, undefined]);
  });

  it('saves the team and points picked just before the main button, though the sheet is not drawn again in between', async () => {
    const [blue, red] = await aPetanqueGame();
    const { result } = await renderSheet();
    await act(() => shown(result.current).pickScorer(blue));
    await act(() => shown(result.current).pickPoints(2));
    const { pickScorer, pickPoints, validate } = shown(result.current);

    await act(async () => {
      pickScorer(red);
      pickPoints(4);
      validate();
    });

    expect(testApp().store.getState().games[0]?.rounds[0]?.scores).toEqual({ [blue]: 0, [red]: 4 });
  });

  it('saves nothing until both the team and its points are picked', async () => {
    const [blue] = await aPetanqueGame();
    const { result } = await renderSheet();
    await act(() => shown(result.current).pickScorer(blue));

    await act(async () => shown(result.current).validate());

    expect(testApp().store.getState().games[0]?.rounds).toEqual([]);
  });
});
