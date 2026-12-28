import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import { useTarotSheetScreen } from '@/features/round-entry/tarot/hooks/useTarotSheetScreen';
import { TestProviders } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { firstOf } from '@/test/required';
import { shown } from '@/test/sheets';

/** Starts a Tarot game for `players` and points the route at it. */
async function aTarotGame(players: readonly string[]) {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Tarot',
    rules: { ...QUICK_RULES, calculator: 'tarot', roundTotal: 0 },
    participants: players.map((guestName, color) => ({ guestName, color })),
  });
  setParams({ id: game.id });
  return game.participants.map((p) => p.id);
}

const renderSheet = () => renderHook(() => useTarotSheetScreen(), { wrapper: TestProviders });

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('useTarotSheetScreen', () => {
  it('scores nothing until someone takes', async () => {
    await aTarotGame(['Ana', 'Ben', 'Cléo', 'Dan']);

    const { result } = await renderSheet();

    expect(shown(result.current).canValidate).toBe(false);
    expect(shown(result.current).result).toMatchObject({ scored: false, title: 'Résultat', note: 'Choisis le preneur pour voir les scores.' });
  });

  it('waits for the called partner at five, then sets both sides', async () => {
    const [ana, , cleo] = firstOf(await aTarotGame(['Ana', 'Ben', 'Cléo', 'Dan', 'Eva']), 3, 'seats');
    const { result } = await renderSheet();
    await act(() => shown(result.current).lineup.dispatch({ type: 'take', seatId: ana }));
    expect(shown(result.current).result.note).toBe('Qui est appelé\u202F?');

    await act(() => shown(result.current).lineup.dispatch({ type: 'call', seatId: cleo }));

    expect(shown(result.current).lineup.attack).toEqual(['Ana', 'Cléo']);
    expect(shown(result.current).lineup.defense).toEqual(['Ben', 'Dan', 'Eva']);
    expect(shown(result.current).canValidate).toBe(true);
  });

  it('adds and takes back a half point', async () => {
    await aTarotGame(['Ana', 'Ben', 'Cléo']);
    const { result } = await renderSheet();

    await act(() => shown(result.current).tricks.addPoints(0.5));
    expect(shown(result.current).tricks).toMatchObject({ pointsText: '51,5', points: 51.5 });
    await act(() => shown(result.current).tricks.addPoints(-0.5));

    expect(shown(result.current).tricks).toMatchObject({ pointsText: '51', points: 51 });
  });

  it('counts both of two presses that come before the sheet is drawn again', async () => {
    await aTarotGame(['Ana', 'Ben', 'Cléo']);
    const { result } = await renderSheet();
    const { addPoints } = shown(result.current).tricks;

    await act(() => {
      addPoints(0.5);
      addPoints(5);
    });

    expect(shown(result.current).tricks).toMatchObject({ pointsText: '56,5', points: 56.5 });
  });

  it('keeps the attack’s points between 0 and 91, the points of a whole deal', async () => {
    await aTarotGame(['Ana', 'Ben', 'Cléo']);
    const { result } = await renderSheet();

    await act(() => shown(result.current).tricks.addPoints(50));
    expect(shown(result.current).tricks.pointsText).toBe('91');
    await act(() => shown(result.current).tricks.addPoints(0.5));
    expect(shown(result.current).tricks.pointsText).toBe('91');
    await act(() => shown(result.current).tricks.addPoints(-100));

    expect(shown(result.current).tricks.pointsText).toBe('0');
  });

  it('saves the deal as changed just before the main button, though the sheet is not drawn again in between', async () => {
    const [ana, ben, cleo] = firstOf(await aTarotGame(['Ana', 'Ben', 'Cléo']), 3, 'seats');
    const { result } = await renderSheet();
    await act(() => shown(result.current).lineup.dispatch({ type: 'take', seatId: ana }));
    const { lineup, setContract, tricks, primes, validate } = shown(result.current);

    await act(async () => {
      lineup.dispatch({ type: 'take', seatId: ben });
      setContract('petite');
      tricks.toggleOudler('petit');
      tricks.addPoints(5);
      primes.setHandful('simple');
      validate();
    });

    // Petite made by 5 of the 51 points one oudler asks for: 25 + 5, and 20 for the handful.
    expect(testApp().store.getState().games[0]?.rounds[0]?.scores).toEqual({ [ana]: -50, [ben]: 100, [cleo]: -50 });
  });

  it('confirms every trick for the side the points give when both are pressed before the sheet is drawn again', async () => {
    const [ana] = firstOf(await aTarotGame(['Ana', 'Ben', 'Cléo']), 1, 'seats');
    const { result } = await renderSheet();
    await act(() => shown(result.current).lineup.dispatch({ type: 'take', seatId: ana }));
    const { tricks, primes } = shown(result.current);

    await act(() => {
      tricks.typePoints('88');
      primes.toggleAllTricks();
    });

    expect(shown(result.current).primes).toMatchObject({ allTricks: true, slam: 'unannouncedMade' });
  });
});
