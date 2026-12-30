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
