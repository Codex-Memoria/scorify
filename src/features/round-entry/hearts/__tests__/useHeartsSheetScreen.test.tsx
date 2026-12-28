import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import { useHeartsSheetScreen } from '@/features/round-entry/hearts/hooks/useHeartsSheetScreen';
import fr from '@/i18n/fr';
import { heardAnnouncements } from '@/test/a11y';
import { TestProviders } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { firstOf } from '@/test/required';
import { shown } from '@/test/sheets';

/** Starts a Dame de pique game for Ana, Ben and Cléo and points the route at it. */
async function aHeartsGame() {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Dame de pique',
    rules: { ...QUICK_RULES, calculator: 'hearts', winCondition: 'lowest' },
    participants: ['Ana', 'Ben', 'Cléo'].map((guestName, color) => ({ guestName, color })),
  });
  setParams({ id: game.id });
  return firstOf(game.participants, 3, 'seats');
}

const renderSheet = () => renderHook(() => useHeartsSheetScreen(), { wrapper: TestProviders });

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('useHeartsSheetScreen', () => {
  it('asks for the queen before anything else', async () => {
    await aHeartsGame();

    const { result } = await renderSheet();

    expect(shown(result.current).verdict).toMatchObject({ tone: 'muted', text: 'Qui a pris la dame de pique\u202F?' });
  });

  it('says the hearts a player holds after a step, with what is left to give out', async () => {
    const [ana, ben] = await aHeartsGame();
    const { result } = await renderSheet();
    await act(() => shown(result.current).stepHearts(ana.id, 12));
    const said = heardAnnouncements();

    await act(() => shown(result.current).stepHearts(ben.id, 1));

    expect(said).toEqual([`${fr.common.labelled('Ben', fr.hearts.taken(1))}. ${fr.hearts.poolDone}`]);
    expect(shown(result.current).poolStatus).toBe(fr.hearts.poolDone);
  });

  it('colours the pool by the players the hearts went to, and keeps a count at zero or more', async () => {
    const [ana, ben] = await aHeartsGame();
    const { result } = await renderSheet();
    await act(() => shown(result.current).stepHearts(ana.id, 2));
    await act(() => shown(result.current).stepHearts(ben.id, 1));

    await act(() => shown(result.current).stepHearts(ben.id, -2));

    expect(shown(result.current).poolColors).toEqual([ana.color, ana.color]);
    expect(shown(result.current).left).toBe(11);
  });

  it('counts both of two presses that come before the sheet is drawn again', async () => {
    const [ana] = await aHeartsGame();
    const { result } = await renderSheet();
    const { stepHearts } = shown(result.current);
    const said = heardAnnouncements();

    await act(() => {
      stepHearts(ana.id, 1);
      stepHearts(ana.id, 1);
    });

    expect(shown(result.current).seats.map((s) => s.count)).toEqual([2, 0, 0]);
    expect(said.at(-1)).toBe(`${fr.common.labelled('Ana', fr.hearts.taken(2))}. ${fr.hearts.missingHearts(11)}`);
  });

  it('gives the last heart once when two players are pressed before the sheet is drawn again', async () => {
    const [ana, ben] = await aHeartsGame();
    const { result } = await renderSheet();
    await act(() => shown(result.current).stepHearts(ana.id, 12));
    const { stepHearts } = shown(result.current);

    await act(() => {
      stepHearts(ana.id, 1);
      stepHearts(ben.id, 1);
    });

    expect(shown(result.current).seats.map((s) => s.count)).toEqual([13, 0, 0]);
    expect(shown(result.current).left).toBe(0);
  });

  it('scores the deal once the queen is taken and all 13 hearts are given out', async () => {
    const [ana, ben] = await aHeartsGame();
    const { result } = await renderSheet();
    await act(() => shown(result.current).stepHearts(ana.id, 13));

    await act(() => shown(result.current).takeQueen(ben.id));

    expect(shown(result.current).canValidate).toBe(true);
    expect(shown(result.current).seats.map((s) => s.hasQueen)).toEqual([false, true, false]);
  });

  it('gives the queen to the player pressed just before the main button, though the sheet is not drawn again in between', async () => {
    const [ana, ben, cleo] = await aHeartsGame();
    const { result } = await renderSheet();
    await act(() => shown(result.current).stepHearts(ana.id, 13));
    await act(() => shown(result.current).takeQueen(ben.id));
    const { takeQueen, validate } = shown(result.current);

    await act(async () => {
      takeQueen(cleo.id);
      validate();
    });

    expect(testApp().store.getState().games[0]?.rounds[0]?.scores).toEqual({ [ana.id]: 13, [ben.id]: 0, [cleo.id]: 13 });
  });
});
