import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { useBeloteSheetScreen } from '@/features/round-entry/belote/hooks/useBeloteSheetScreen';
import { aDeal } from '@/test/aDeal';
import { TestProviders } from '@/test/render';
import { required } from '@/test/required';
import { resetRouter, setParams } from '@/test/router';
import { startTeamGame } from '@/test/startTeamGame';
import { resetApp, testApp } from '@/test/testApp';
import { shown } from '@/test/sheets';

/** Starts a game of « Nous » against « Eux » and points the route at it. */
async function aTeamGame(calculator: 'belote' | 'coinche') {
  const game = await startTeamGame(calculator);
  setParams({ id: game.id });
  return game.participants.map((p) => p.id);
}

const renderSheet = () => renderHook(() => useBeloteSheetScreen(), { wrapper: TestProviders });

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('useBeloteSheetScreen', () => {
  it('offers the belote once a suit is trump, and only to one team', async () => {
    await aTeamGame('belote');
    const { result } = await renderSheet();
    await act(() => shown(result.current).pickTrump('hearts'));

    await act(() => shown(result.current).columns[0]?.offers[0]?.onPress());

    expect(shown(result.current).columns[0]).toMatchObject({ bonus: 20, held: [{ key: 'belote' }] });
    expect(shown(result.current).columns[0]?.offers[0]?.disabled).toBe(true);
  });

  it('steps the Coinche bid and names it after the taker and the trump', async () => {
    await aTeamGame('coinche');
    const { result } = await renderSheet();
    await act(() => shown(result.current).columns[0]?.onTake());
    await act(() => shown(result.current).pickTrump('spades'));

    await act(() => shown(result.current).bid.up());

    expect(shown(result.current).bid.title).toBe('Contrat · Nous · 110 ♠');
  });

  it('takes back a capot pressed twice before the sheet is drawn again', async () => {
    await aTeamGame('belote');
    const { result } = await renderSheet();
    const { onToggleCapot } = shown(result.current).split;

    await act(() => {
      onToggleCapot(0);
      onToggleCapot(0);
    });

    expect(shown(result.current).split.capot).toBeUndefined();
  });
});

describe('useBeloteSheetScreen correcting a round', () => {
  /** A game of two teams played from `points` card points of « Nous » taking each deal, the route asking to correct round `edit`. */
  async function aPlayedGame(points: readonly number[], edit: number) {
    const [us] = await aTeamGame('belote');
    const { id } = required(testApp().store.getState().games[0], 'the game');
    for (const takerPoints of points) await testApp().services.games.submitDeal(id, aDeal({ taker: required(us, 'a team'), takerPoints }));
    setParams({ id, edit: String(edit) });
  }

  it('starts from the deal of the round, and names the round it corrects', async () => {
    await aPlayedGame([100, 90], 2);

    const { result } = await renderSheet();

    expect(shown(result.current)).toMatchObject({ title: 'Modifier la donne 2', validateLabel: 'Enregistrer la donne' });
    expect(shown(result.current).columns.map((column) => [column.role, column.score])).toEqual([
      ['taker', 90],
      ['defense', 72],
    ]);
  });
});
