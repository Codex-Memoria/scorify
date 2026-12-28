import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { MOST_ANNOUNCEMENTS } from '@/domain/rulesets/belote/belote';
import { useBeloteSheetScreen } from '@/features/round-entry/belote/hooks/useBeloteSheetScreen';
import fr from '@/i18n/fr';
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
  it('scores nothing until a team takes', async () => {
    await aTeamGame('belote');

    const { result } = await renderSheet();

    expect(shown(result.current).canValidate).toBe(false);
    expect(shown(result.current).verdict).toEqual({ text: 'Choisis l’équipe qui prend pour voir les scores.', tone: 'muted' });
    expect(shown(result.current).columns.map((c) => c.role)).toEqual([undefined, undefined]);
  });

  it('holds the taker’s points on an even split', async () => {
    await aTeamGame('belote');
    const { result } = await renderSheet();

    await act(() => shown(result.current).columns[1]?.onTake());

    expect(shown(result.current).columns.map((c) => [c.role, c.score, c.total])).toEqual([
      ['defense', 81, 81],
      ['taker', 0, 0],
    ]);
    expect(shown(result.current).verdict.tone).toBe('plain');
  });

  it('offers the belote once a suit is trump, and only to one team', async () => {
    await aTeamGame('belote');
    const { result } = await renderSheet();
    await act(() => shown(result.current).pickTrump('hearts'));

    await act(() => shown(result.current).columns[0]?.offers[0]?.onPress());

    expect(shown(result.current).columns[0]).toMatchObject({ bonus: 20, held: [{ key: 'belote' }] });
    expect(shown(result.current).columns[0]?.offers[0]?.disabled).toBe(true);
  });

  it('turns the announcements off for a team that holds the most a deal records, and only for it', async () => {
    await aTeamGame('belote');
    const { result } = await renderSheet();
    const announcements = (column: number) => shown(result.current).columns[column]?.offers.filter((offer) => offer.key !== 'belote');

    for (let held = 0; held < MOST_ANNOUNCEMENTS; held++) await act(() => announcements(0)?.[0]?.onPress());

    expect(shown(result.current).columns[0]?.held).toHaveLength(MOST_ANNOUNCEMENTS);
    expect(announcements(0)?.every((offer) => offer.disabled)).toBe(true);
    expect(announcements(1)?.every((offer) => !offer.disabled)).toBe(true);
  });

  it('steps the Coinche bid and names it after the taker and the trump', async () => {
    await aTeamGame('coinche');
    const { result } = await renderSheet();
    await act(() => shown(result.current).columns[0]?.onTake());
    await act(() => shown(result.current).pickTrump('spades'));

    await act(() => shown(result.current).bid.up());

    expect(shown(result.current).bid.title).toBe('Contrat · Nous · 110 ♠');
  });

  it('counts both of two presses on the bid that come before the sheet is drawn again', async () => {
    await aTeamGame('coinche');
    const { result } = await renderSheet();
    const { bid } = shown(result.current);

    await act(() => {
      bid.up();
      bid.up();
    });

    expect(shown(result.current).bid.text).toBe('120');
  });

  it('counts both of two presses on the card points that come before the sheet is drawn again', async () => {
    await aTeamGame('belote');
    const { result } = await renderSheet();
    const { split } = shown(result.current);

    await act(() => {
      split.onStep(-1);
      split.onStep(-1);
    });

    expect(shown(result.current).split.left).toBe(79);
  });

  it('keeps the card points of a team between none and all of them', async () => {
    await aTeamGame('belote');
    const { result } = await renderSheet();
    await act(() => shown(result.current).split.onChange(162));

    await act(() => shown(result.current).split.onStep(1));

    expect(shown(result.current).split.left).toBe(162);
  });

  it('saves the deal as changed just before the main button, though the sheet is not drawn again in between', async () => {
    const [us, them] = await aTeamGame('belote');
    const { result } = await renderSheet();
    await act(() => shown(result.current).columns[0]?.onTake());
    const { columns, split, validate } = shown(result.current);

    await act(async () => {
      columns[1]?.onTake();
      split.onStep(-11);
      validate();
    });

    expect(testApp().store.getState().games[0]?.rounds[0]?.scores).toEqual({ [required(us, 'a team')]: 70, [required(them, 'a team')]: 92 });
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

  it('carries what the round before it held, not what the last round holds', async () => {
    await aPlayedGame([81, 100, 100], 2);

    const { result } = await renderSheet();

    expect(shown(result.current).carried).toBe(81);
  });

  it('is unavailable for a round whose litige a later round took, which free entry corrects', async () => {
    await aPlayedGame([81, 100], 1);

    const { result } = await renderSheet();

    expect(result.current).toMatchObject({ unavailable: 'wrongSheet', message: fr.errors.dealLitigeTaken });
  });

  it('is unavailable for a round that keeps no deal, or that does not exist', async () => {
    const [us, them] = await aTeamGame('belote');
    const { id } = required(testApp().store.getState().games[0], 'the game');
    await testApp().services.games.submitRound(id, { [required(us, 'a team')]: 100, [required(them, 'a team')]: 62 });
    setParams({ id, edit: '1' });
    const typed = await renderSheet();
    setParams({ id, edit: '4' });
    const missing = await renderSheet();

    expect(typed.result.current).toMatchObject({ unavailable: 'wrongSheet', message: fr.errors.dealNoDeal });
    expect(missing.result.current).toMatchObject({ unavailable: 'wrongSheet' });
  });
});
