import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook, screen } from '@testing-library/react-native';
import type { ParticipantId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import { usePingPongSheetScreen } from '@/features/round-entry/match/hooks/usePingPongSheetScreen';
import fr from '@/i18n/fr';
import { TestProviders } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { firstOf } from '@/test/required';
import { shown } from '@/test/sheets';

async function openGame(names: readonly string[]): Promise<readonly ParticipantId[]> {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Ping-pong',
    rules: { ...QUICK_RULES, calculator: 'pingPong' },
    participants: names.map((guestName, color) => ({ guestName, color })),
  });
  setParams({ id: game.id });
  return game.participants.map((p) => p.id);
}

async function renderSheet() {
  return renderHook(() => usePingPongSheetScreen(), { wrapper: TestProviders });
}

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('usePingPongSheetScreen', () => {
  it('has no sheet for a game of three seats', async () => {
    await openGame(['Ana', 'Ben', 'Cléo']);

    const { result } = await renderSheet();

    expect(result.current).toMatchObject({ unavailable: 'wrongSheet' });
  });

  it('hands the service over after two points from the server picked', async () => {
    const [ana, ben] = firstOf(await openGame(['Ana', 'Ben']), 2, 'sides');
    const { result } = await renderSheet();
    await act(() => shown(result.current).chooseServer(ben));

    for (const sideId of [ana, ana]) await act(() => shown(result.current).scorePoint(sideId));

    expect(shown(result.current).sides.map((s) => s.isServing)).toEqual([true, false]);
    expect(shown(result.current).status.text).toBe('Manche 1 · Ana au service');
  });

  it('logs a finished set in its winner’s colour and counts it to the match', async () => {
    const [, ben] = firstOf(await openGame(['Ana', 'Ben']), 2, 'sides');
    const { result } = await renderSheet();

    for (let point = 0; point < 11; point++) await act(() => shown(result.current).scorePoint(ben));

    expect(shown(result.current).sets).toEqual([{ label: 'M1 · 0–11', color: 1 }]);
    expect(shown(result.current).sides.map((s) => s.setsWon)).toEqual([0, 1]);
  });

  it('counts both of two points that come before the sheet is drawn again', async () => {
    const [ana, ben] = firstOf(await openGame(['Ana', 'Ben']), 2, 'sides');
    const { result } = await renderSheet();
    const { scorePoint } = shown(result.current);

    await act(() => {
      scorePoint(ana);
      scorePoint(ben);
    });

    expect(shown(result.current).sides.map((s) => s.points)).toEqual([1, 1]);
  });

  it('counts no point past the one that wins the match, even before the sheet is drawn again', async () => {
    const [ana, ben] = firstOf(await openGame(['Ana', 'Ben']), 2, 'sides');
    const { result } = await renderSheet();
    await act(() => shown(result.current).setLength(3));
    for (let point = 0; point < 21; point++) await act(() => shown(result.current).scorePoint(ana));
    const { scorePoint } = shown(result.current);

    await act(() => {
      scorePoint(ana);
      scorePoint(ben);
    });

    expect(shown(result.current).isOver).toBe(true);
    expect(shown(result.current).undoLabel).toBe(fr.round.undoNamed(fr.match.pointName, 'Ana'));
  });

  it('saves the point that wins the match just before the main button, though the sheet is not drawn again in between', async () => {
    const [ana, ben] = firstOf(await openGame(['Ana', 'Ben']), 2, 'sides');
    const { result } = await renderSheet();
    await act(() => {
      shown(result.current).setLength(3);
      for (let point = 0; point < 21; point++) shown(result.current).scorePoint(ana);
    });
    const { scorePoint, validate } = shown(result.current);

    await act(async () => {
      scorePoint(ana);
      validate();
    });

    expect(testApp().store.getState().games[0]?.rounds[0]).toMatchObject({
      scores: { [ana]: 1, [ben]: 0 },
      match: [
        { [ana]: 11, [ben]: 0 },
        { [ana]: 11, [ben]: 0 },
      ],
    });
  });

  it('closes no match when its only point is taken back just before the main button', async () => {
    const [ana] = firstOf(await openGame(['Ana', 'Ben']), 1, 'sides');
    const { result } = await renderSheet();
    await act(() => shown(result.current).scorePoint(ana));
    const { undoPoint, validate } = shown(result.current);

    await act(async () => {
      undoPoint();
      validate();
    });

    expect(screen.queryByText(fr.match.stopTitle)).toBeNull();
  });
});
