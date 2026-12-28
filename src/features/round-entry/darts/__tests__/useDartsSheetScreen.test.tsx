import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook, screen } from '@testing-library/react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Dart } from '@/domain/game/types';
import { useDartsSheetScreen } from '@/features/round-entry/darts/hooks/useDartsSheetScreen';
import fr from '@/i18n/fr';
import { TestProviders } from '@/test/render';
import { required } from '@/test/required';
import { resetRouter, setParams } from '@/test/router';
import { shown } from '@/test/sheets';
import { resetApp, testApp } from '@/test/testApp';

const TWENTY: Dart = { sector: 20, ring: 'single' };
const FIVE: Dart = { sector: 5, ring: 'single' };

/** The sheet of a game at 101, double out, Alice to throw. */
async function renderSheet() {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Fléchettes',
    rules: { ...QUICK_RULES, calculator: 'darts', targetScore: 101, darts: {} },
    participants: ['Alice', 'Bruno'].map((guestName, color) => ({ guestName, color })),
  });
  setParams({ id: game.id });
  return renderHook(() => useDartsSheetScreen(), { wrapper: TestProviders });
}

const visits = () =>
  testApp()
    .store.getState()
    .games[0]?.rounds.map((round) => round.darts?.darts);

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('useDartsSheetScreen, pressed before the sheet is drawn again', () => {
  it('saves the dart entered just before the main button', async () => {
    const { result } = await renderSheet();
    await act(() => shown(result.current).input.add(TWENTY));
    const { input, recordVisit } = shown(result.current);

    await act(async () => {
      input.add(FIVE);
      recordVisit();
    });

    expect(visits()).toEqual([[TWENTY, FIVE]]);
  });

  it('saves no visit when its only dart is taken out just before the main button', async () => {
    const { result } = await renderSheet();
    await act(() => shown(result.current).input.add(TWENTY));
    const { input, recordVisit } = shown(result.current);

    await act(async () => {
      input.undo();
      recordVisit();
    });

    expect(visits()).toEqual([]);
  });

  it('takes no fourth dart in a visit', async () => {
    const { result } = await renderSheet();
    const { input } = shown(result.current);

    await act(() => {
      for (const dart of [TWENTY, TWENTY, TWENTY, FIVE]) input.add(dart);
    });

    expect(shown(result.current).input.darts).toEqual([TWENTY, TWENTY, TWENTY]);
  });

  it('does not offer to correct the last visit over a dart of the next one', async () => {
    const { result } = await renderSheet();
    await act(() => shown(result.current).input.add(TWENTY));
    await act(async () => shown(result.current).recordVisit());
    const { input, correctLast } = shown(result.current);

    await act(async () => {
      input.add(FIVE);
      required(correctLast, 'the correction').run();
    });

    expect(screen.queryByText(fr.darts.correctTitle('Alice'))).toBeNull();
    expect(shown(result.current).input.darts).toEqual([FIVE]);
  });
});
