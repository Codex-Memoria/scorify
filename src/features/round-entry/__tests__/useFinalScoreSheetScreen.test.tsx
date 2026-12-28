import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import { useFinalScoreSheetScreen } from '@/features/round-entry/hooks/useFinalScoreSheetScreen';
import { required } from '@/test/required';
import { TestProviders } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { seatIdsOf } from '@/test/seats';
import { shown } from '@/test/sheets';

/** Starts a game scored once between Ana and Ben and points the route at it. */
async function aFinalGame(allowNegative = true) {
  const game = await testApp().services.games.start({
    templateId: null,
    name: '7 Wonders',
    rules: { ...QUICK_RULES, finalScoring: true, allowNegative },
    participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
  });
  setParams({ id: game.id });
  return seatIdsOf(game, 2);
}

const renderSheet = () => renderHook(() => useFinalScoreSheetScreen(), { wrapper: TestProviders });

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('useFinalScoreSheetScreen', () => {
  it('waits for every total before it is ready', async () => {
    const [ana] = await aFinalGame();
    const { result } = await renderSheet();

    await act(() => shown(result.current).type(ana, '40'));

    expect(shown(result.current).ready).toBe(false);
    expect(shown(result.current).verdict).toEqual({ text: '1 total à saisir', tone: 'muted' });
  });

  it('ranks the seats and names the winner once every total is in', async () => {
    const [ana, ben] = await aFinalGame();
    const { result } = await renderSheet();
    await act(() => shown(result.current).type(ana, '40'));

    await act(() => shown(result.current).type(ben, '52'));

    expect(shown(result.current).ready).toBe(true);
    expect(shown(result.current).seats.map((s) => [s.rankLabel, s.isFirst])).toEqual([
      ['2e', false],
      ['1er', true],
    ]);
    expect(shown(result.current).verdict.tone).toBe('success');
  });

  it('keeps a stepped total at zero when the game counts no negatives', async () => {
    const [ana] = await aFinalGame(false);
    const { result } = await renderSheet();

    await act(() => shown(result.current).add(ana, -5));

    expect(shown(result.current).seats[0]).toMatchObject({ text: '0', total: 0, hasTotal: true });
  });

  it('counts both of two presses that come before the sheet is drawn again', async () => {
    const [ana] = await aFinalGame();
    const { result } = await renderSheet();
    const { add } = shown(result.current);

    await act(() => {
      add(ana, 10);
      add(ana, 1);
    });

    expect(shown(result.current).seats[0]).toMatchObject({ text: '11', total: 11 });
  });

  it('holds the game up on a typed total the rules refuse', async () => {
    const [ana, ben] = await aFinalGame(false);
    const { result } = await renderSheet();
    await act(() => shown(result.current).type(ana, '10'));

    await act(() => shown(result.current).type(ben, '-3'));

    expect(shown(result.current).ready).toBe(false);
    expect(shown(result.current).verdict.tone).toBe('danger');
  });

  it('saves nothing on a press of validate while a total is missing', async () => {
    const [ana] = await aFinalGame();
    const { result } = await renderSheet();
    await act(() => shown(result.current).type(ana, '40'));

    await act(async () => shown(result.current).validate());

    expect(testApp().store.getState().games[0]?.rounds).toHaveLength(0);
  });

  it('saves the point pressed just before validate, though the sheet is not drawn again in between', async () => {
    const [ana, ben] = await aFinalGame();
    const { result } = await renderSheet();
    await act(() => shown(result.current).type(ana, '40'));
    await act(() => shown(result.current).type(ben, '30'));
    const { add, validate } = shown(result.current);

    await act(async () => {
      add(ben, 5);
      validate();
    });

    expect(testApp().store.getState().games[0]?.rounds[0]?.scores).toEqual({ [ana]: 40, [ben]: 35 });
  });

  it('gives the typed totals back when the sheet is opened again, the others still to type', async () => {
    const [ana] = await aFinalGame();
    const first = await renderSheet();
    await act(() => shown(first.result.current).type(ana, '40'));
    await first.unmount();

    const { result } = await renderSheet();

    expect(shown(result.current).seats.map((seat) => [seat.text, seat.hasTotal])).toEqual([
      ['40', true],
      ['', false],
    ]);
  });

  it('forgets the typed totals once they are saved', async () => {
    const [ana, ben] = await aFinalGame();
    const { result } = await renderSheet();
    await act(() => shown(result.current).type(ana, '40'));
    await act(() => shown(result.current).type(ben, '30'));

    await act(async () => shown(result.current).validate());

    const { games } = testApp().store.getState();
    expect(games[0]?.rounds).toHaveLength(1);
    expect(testApp().services.roundDrafts.load(required(games[0], 'the game').id, [ana, ben], 1, false)).toBeUndefined();
  });

  it('lets a total from 8 000 take the room between its buttons, and no smaller one', async () => {
    const [ana, ben] = await aFinalGame();
    const { result } = await renderSheet();

    await act(() => shown(result.current).type(ana, '8000'));
    await act(() => shown(result.current).type(ben, '7999'));

    expect(shown(result.current).seats.map((seat) => seat.isFlexible)).toEqual([true, false]);
  });
});
