import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import fr from '@/i18n/fr';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Rules } from '@/domain/game/types';
import { useRoundSheetScreen } from '@/features/round-entry/hooks/useRoundSheetScreen';
import type { LayoutYEvent } from '@/features/round-entry/hooks/useScrollToSeat';
import { heardAnnouncements } from '@/test/a11y';
import { TestProviders } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { seatIdsOf } from '@/test/seats';
import { shown } from '@/test/sheets';

/** Starts a game of `names` under `rules` and points the route at it. */
async function aGame(rules: Partial<Rules> = {}, params: Record<string, string> = {}, names: readonly string[] = ['Ana', 'Ben']) {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Test',
    rules: { ...QUICK_RULES, ...rules },
    participants: names.map((guestName, color) => ({ guestName, color })),
  });
  setParams({ id: game.id, ...params });
  return game;
}

const renderSheet = () => renderHook(() => useRoundSheetScreen(), { wrapper: TestProviders });

/** A layout event saying where a view starts down its parent, all the sheet reads of it. */
const layoutAt = (y: number): LayoutYEvent => ({ nativeEvent: { layout: { y } } });

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('useRoundSheetScreen', () => {
  it('says the floored total when a button takes a score below the total', async () => {
    const said = heardAnnouncements();
    const game = await aGame({ scoreStep: 100, floorAtZero: true });
    const [ana] = seatIdsOf(game, 1);
    await testApp().services.games.submitRound(game.id, { [ana]: 300 });
    const { result } = await renderSheet();

    await act(() => shown(result.current).actions.bump(ana, -500));

    expect(said).toEqual([fr.common.labelled('Ana', fr.roundWords.round.stepped(fr.format.score(-500), fr.format.score(0)))]);
  });

  it('names the player of the team who deals, and marks the team', async () => {
    const game = await testApp().services.games.start({
      templateId: null,
      name: 'Belote',
      rules: { ...QUICK_RULES, rotatingDealer: true },
      participants: [
        { teamName: 'Nous', members: [{ guestName: 'Ana' }, { guestName: 'Cléo' }], color: 0 },
        { teamName: 'Eux', members: [{ guestName: 'Ben' }, { guestName: 'Dan' }], color: 1 },
      ],
    });
    setParams({ id: game.id });
    const { result } = await renderSheet();

    expect(shown(result.current).noteSuffix).toBe(fr.round.dealer('Ana'));
    expect(shown(result.current).seats.map((seat) => seat.isDealer)).toEqual([true, false]);
  });

  it('asks for the scores to fix in the plural when several are flagged', async () => {
    const game = await aGame();
    const [ana, ben] = seatIdsOf(game, 2);
    const { result } = await renderSheet();

    await act(() => shown(result.current).actions.type(ana, 'abc'));
    await act(() => shown(result.current).actions.type(ben, '1,5'));

    expect(shown(result.current).validateReason).toBe('Corrige les scores signalés');
  });

  it('brings the first flagged score into view on a press of the main button, saving nothing', async () => {
    const game = await aGame();
    const [ana, ben] = seatIdsOf(game, 2);
    const { result } = await renderSheet();
    const scrollTo = jest.fn();
    // The sheet's scroll view hands its handle over through the ref, and each layout says where a seat starts.
    Object.assign(shown(result.current).scroll.ref, { current: { scrollTo } });
    await act(() => shown(result.current).scroll.onColumnLayout(layoutAt(20)));
    await act(() => shown(result.current).scroll.onSeatLayout(ana, layoutAt(0)));
    await act(() => shown(result.current).scroll.onSeatLayout(ben, layoutAt(180)));
    await act(() => shown(result.current).actions.type(ben, 'abc'));

    await act(() => shown(result.current).validate());

    expect(scrollTo).toHaveBeenCalledWith({ y: 200, animated: true });
    expect(
      testApp()
        .store.getState()
        .games.find((g) => g.id === game.id)?.rounds
    ).toHaveLength(0);
  });

  it('marks the leader the typed round makes, and nobody before anyone scores', async () => {
    const game = await aGame();
    const [ana, ben] = seatIdsOf(game, 2);
    const { result } = await renderSheet();
    expect(shown(result.current).seats.map((seat) => seat.isLeader)).toEqual([false, false]);

    await act(() => shown(result.current).actions.type(ben, '8'));
    await act(() => shown(result.current).actions.type(ana, '3'));

    expect(shown(result.current).seats.map((seat) => seat.isLeader)).toEqual([false, true]);
  });

  it('deduces the last score from the round total and says so', async () => {
    const game = await aGame({ roundTotal: 100 });
    const [ana] = seatIdsOf(game, 1);
    const { result } = await renderSheet();

    await act(() => shown(result.current).actions.type(ana, '30'));

    expect(shown(result.current).seats[1]).toMatchObject({ text: '70', isDeduced: true });
    expect(shown(result.current).noteSuffix).toContain('dernier score déduit du total');
  });

  it('starts at 0 the scores of a round without a total', async () => {
    await aGame();

    const { result } = await renderSheet();

    expect(shown(result.current).seats).toMatchObject([{ text: '0' }, { text: '0' }]);
  });

  it('names the seats that reach the target', async () => {
    const game = await aGame({ targetScore: 50 });
    const [ana, ben] = seatIdsOf(game, 2);
    const { result } = await renderSheet();

    await act(() => shown(result.current).actions.type(ben, '60'));
    expect(shown(result.current).end).toEqual({ reason: 'target', who: ['Ben'], target: 50 });

    await act(() => shown(result.current).actions.type(ana, '10'));
    expect(shown(result.current).end).toEqual({ reason: 'target', who: ['Ben'], target: 50, outcome: { names: ['Ben'], total: 60 } });
    expect(shown(result.current).seats[1]?.reachesTarget).toBe(true);
  });

  it('only saves a corrected round of a game ended by hand, whatever the correction reaches', async () => {
    const game = await aGame({ targetScore: 50 });
    const [a, b] = seatIdsOf(game, 2);
    await testApp().services.games.submitRound(game.id, { [a]: 5, [b]: 8 });
    await testApp().services.games.finish(game.id);
    setParams({ id: game.id, edit: '1' });
    const { result } = await renderSheet();

    await act(() => shown(result.current).actions.type(b, '70'));

    expect(shown(result.current).validateLabel).toBe('Enregistrer le tour');
    expect(shown(result.current).end).toBeUndefined();
  });

  it('keeps the focus on a seat when a late blur of another seat comes in', async () => {
    const game = await aGame();
    const [ana, ben] = seatIdsOf(game, 2);
    const { result } = await renderSheet();
    await act(() => shown(result.current).actions.focus(ben));

    await act(() => shown(result.current).actions.blur(ana));

    expect(shown(result.current).seats.map((seat) => seat.tone)).toEqual(['plain', 'marked']);
  });

  it('ticks when a button steps a score', async () => {
    const game = await aGame();
    const [ana] = seatIdsOf(game, 1);
    const { result } = await renderSheet();

    await act(() => shown(result.current).actions.bump(ana, 1));

    expect(testApp().haptics.felt).toEqual(['selection']);
  });
});
