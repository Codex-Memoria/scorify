import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook, screen } from '@testing-library/react-native';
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
  it('says the game is gone', async () => {
    setParams({ id: 'missing' });

    const { result } = await renderSheet();

    expect(result.current).toMatchObject({ unavailable: 'missing' });
  });

  it('keeps a stepped score at zero when the game counts no negatives', async () => {
    const game = await aGame({ allowNegative: false, scoreStep: 5 });
    const [ana] = seatIdsOf(game, 1);
    const { result } = await renderSheet();

    await act(() => shown(result.current).actions.bump(ana, -5));

    expect(shown(result.current).seats[0]?.text).toBe('0');
  });

  it.each<[string, Partial<Rules>, number]>([
    ['brings the total back to zero under the floor', { floorAtZero: true }, 0],
    ['lets the total go below zero without the floor', {}, -200],
  ])('previews a negative round on a total of 300: it %s', async (_name, rules, expected) => {
    const game = await aGame({ scoreStep: 100, ...rules });
    const [ana] = seatIdsOf(game, 1);
    await testApp().services.games.submitRound(game.id, { [ana]: 300 });
    const { result } = await renderSheet();

    await act(() => shown(result.current).actions.type(ana, '-500'));

    expect(shown(result.current).seats[0]).toMatchObject({ before: 300, after: expected });
  });

  it('says the floored total when a button takes a score below the total', async () => {
    const said = heardAnnouncements();
    const game = await aGame({ scoreStep: 100, floorAtZero: true });
    const [ana] = seatIdsOf(game, 1);
    await testApp().services.games.submitRound(game.id, { [ana]: 300 });
    const { result } = await renderSheet();

    await act(() => shown(result.current).actions.bump(ana, -500));

    expect(said).toEqual([fr.common.labelled('Ana', fr.roundWords.round.stepped(fr.format.score(-500), fr.format.score(0)))]);
  });

  it('counts both of two presses that come before the sheet is drawn again, and says the total they make', async () => {
    const said = heardAnnouncements();
    const game = await aGame();
    const [ana, ben] = seatIdsOf(game, 2);
    const { result } = await renderSheet();
    const { bump, type } = shown(result.current).actions;

    await act(() => {
      type(ben, '4');
      bump(ana, 5);
      bump(ana, 1);
    });

    expect(shown(result.current).seats.map((seat) => seat.text)).toEqual(['6', '4']);
    expect(said.at(-1)).toBe(fr.common.labelled('Ana', fr.roundWords.round.stepped(fr.format.score(6), fr.format.score(6))));
  });

  it('saves the point pressed just before the main button, though the sheet is not drawn again in between', async () => {
    const game = await aGame();
    const [ana, ben] = seatIdsOf(game, 2);
    const { result } = await renderSheet();
    const { actions, validate } = shown(result.current);

    await act(async () => {
      actions.bump(ana, 5);
      validate();
    });

    expect(testApp().store.getState().games[0]?.rounds[0]?.scores).toEqual({ [ana]: 5, [ben]: 0 });
  });

  it('refuses the unreadable score typed just before the main button, though the sheet is not drawn again in between', async () => {
    const game = await aGame();
    const [ana] = seatIdsOf(game, 1);
    const { result } = await renderSheet();
    const { actions, validate } = shown(result.current);

    await act(async () => {
      actions.type(ana, 'abc');
      validate();
    });

    expect(testApp().store.getState().games[0]?.rounds).toHaveLength(0);
  });

  it('asks before ending the game by a point pressed just before the main button', async () => {
    const game = await aGame({ targetScore: 5 });
    const [ana] = seatIdsOf(game, 1);
    const { result } = await renderSheet();
    const { actions, validate } = shown(result.current);

    await act(async () => {
      actions.bump(ana, 5);
      validate();
    });

    expect(screen.getByText(fr.game.finishTitle)).toBeOnTheScreen();
    expect(testApp().store.getState().games[0]?.rounds).toHaveLength(0);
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

  it('lets a score from 8 000 take the room between its buttons, and no smaller one', async () => {
    const game = await aGame();
    const [ana, ben] = seatIdsOf(game, 2);
    const { result } = await renderSheet();

    await act(() => shown(result.current).actions.type(ana, '8000'));
    await act(() => shown(result.current).actions.type(ben, '7999'));

    expect(shown(result.current).seats.map((seat) => seat.isFlexible)).toEqual([true, false]);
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

  it('leaves the scores of a round with a total blank until typed, so a 0 is typed and the last score deduced', async () => {
    const game = await aGame({ roundTotal: 250 }, {}, ['Ana', 'Ben', 'Cléo']);
    const [ana, ben] = seatIdsOf(game, 2);
    const { result } = await renderSheet();
    expect(shown(result.current).seats).toMatchObject([{ text: '' }, { text: '' }, { text: '' }]);
    expect(shown(result.current).validateReason).toBeUndefined();

    await act(() => shown(result.current).actions.type(ana, '0'));
    expect(shown(result.current).seats).toMatchObject([{ text: '0' }, { text: '' }, { text: '' }]);

    await act(() => shown(result.current).actions.type(ben, '30'));
    expect(shown(result.current).seats).toMatchObject([{ text: '0' }, { text: '30' }, { text: '220', isDeduced: true }]);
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

  it('says validating ends the game on the main button, and otherwise says what it does', async () => {
    const game = await aGame({ targetScore: 50 });
    const [ana, ben] = seatIdsOf(game, 2);
    const { result } = await renderSheet();
    expect(shown(result.current).validateLabel).toBe('Valider le tour');

    await act(() => shown(result.current).actions.type(ben, '60'));
    expect(shown(result.current).validateLabel).toBe('Valider et terminer');

    await act(() => shown(result.current).actions.type(ben, '20'));
    await act(() => shown(result.current).actions.type(ana, '10'));
    expect(shown(result.current).validateLabel).toBe('Valider le tour');
  });

  it('says a corrected last round that ends the game ends it', async () => {
    const game = await aGame({ targetScore: 50 });
    const [a, b] = seatIdsOf(game, 2);
    await testApp().services.games.submitRound(game.id, { [a]: 5, [b]: 8 });
    setParams({ id: game.id, edit: '1' });
    const { result } = await renderSheet();
    expect(shown(result.current).validateLabel).toBe('Enregistrer le tour');

    await act(() => shown(result.current).actions.type(b, '70'));

    expect(shown(result.current).validateLabel).toBe('Valider et terminer');
  });

  it('only saves a corrected round of a game its rules ended: it is over already', async () => {
    const game = await aGame({ targetScore: 50 });
    const [a, b] = seatIdsOf(game, 2);
    await testApp().services.games.submitRound(game.id, { [a]: 60, [b]: 8 });
    setParams({ id: game.id, edit: '1' });

    const { result } = await renderSheet();

    expect(shown(result.current).validateLabel).toBe('Enregistrer le tour');
    expect(shown(result.current).end).toBeUndefined();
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

  it('gives the typed scores back when the sheet is opened again', async () => {
    const game = await aGame();
    const [ana, ben] = seatIdsOf(game, 2);
    const first = await renderSheet();
    await act(() => shown(first.result.current).actions.type(ana, '12'));
    await act(() => shown(first.result.current).actions.type(ben, '7'));
    await first.unmount();

    const { result } = await renderSheet();

    expect(shown(result.current).seats.map((s) => s.text)).toEqual(['12', '7']);
  });

  it('forgets the typed scores once the round is saved', async () => {
    const game = await aGame();
    const [ana] = seatIdsOf(game, 1);
    const first = await renderSheet();
    await act(() => shown(first.result.current).actions.type(ana, '12'));
    await act(async () => shown(first.result.current).validate());
    await first.unmount();

    const { result } = await renderSheet();

    expect(shown(result.current).seats.map((s) => s.text)).toEqual(['0', '0']);
  });

  it('keeps the scores typed for a round apart from those of a correction', async () => {
    const game = await aGame();
    const [ana, ben] = seatIdsOf(game, 2);
    await testApp().services.games.submitRound(game.id, { [ana]: 5, [ben]: 8 });
    const first = await renderSheet();
    await act(() => shown(first.result.current).actions.type(ana, '99'));
    await first.unmount();
    setParams({ id: game.id, edit: '1' });

    const { result } = await renderSheet();

    expect(shown(result.current).seats.map((s) => s.text)).toEqual(['5', '8']);
  });

  it.each<[string, Record<string, string>, number, boolean]>([
    ['a new round, under its number', {}, 2, false],
    ['a correction, under the round it corrects', { edit: '1' }, 1, true],
  ])('keeps the scores typed for %s', async (_name, params, roundNumber, editing) => {
    const game = await aGame();
    const [ana, ben] = seatIdsOf(game, 2);
    await testApp().services.games.submitRound(game.id, { [ana]: 5, [ben]: 8 });
    setParams({ id: game.id, ...params });
    const { result } = await renderSheet();

    await act(() => shown(result.current).actions.type(ana, '99'));

    expect(testApp().services.roundDrafts.load(game.id, [ana, ben], roundNumber, editing)?.values).toMatchObject({ [ana]: '99' });
  });

  it('marks the field that has the focus', async () => {
    const game = await aGame();
    const [ana] = seatIdsOf(game, 1);
    const { result } = await renderSheet();

    await act(() => shown(result.current).actions.focus(ana));

    expect(shown(result.current).seats.map((seat) => seat.tone)).toEqual(['marked', 'plain']);
  });

  it('unmarks the field on blur', async () => {
    const game = await aGame();
    const [ana] = seatIdsOf(game, 1);
    const { result } = await renderSheet();
    await act(() => shown(result.current).actions.focus(ana));

    await act(() => shown(result.current).actions.blur(ana));

    expect(shown(result.current).seats.map((seat) => seat.tone)).toEqual(['plain', 'plain']);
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

  it('reads the saved scores of a corrected round as typed: none left to spread, none deduced from the round total', async () => {
    const game = await aGame({ roundTotal: 100 });
    const [ana, ben] = seatIdsOf(game, 2);
    await testApp().services.games.submitRound(game.id, { [ana]: 30, [ben]: 70 });
    setParams({ id: game.id, edit: '1' });

    const { result } = await renderSheet();

    expect(shown(result.current).seats.map((seat) => [seat.text, seat.isDeduced])).toEqual([
      ['30', false],
      ['70', false],
    ]);
    expect(shown(result.current).noteSuffix).toBe('');
  });
});
