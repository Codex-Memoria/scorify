import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { WinCondition } from '@/domain/game/types';
import { useUnoSheetScreen } from '@/features/round-entry/uno/hooks/useUnoSheetScreen';
import fr from '@/i18n/fr';
import { heardAnnouncements } from '@/test/a11y';
import { TestProviders } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { seatIdsOf } from '@/test/seats';
import { shown } from '@/test/sheets';

async function renderSheet(winCondition: WinCondition, calculator: 'uno' | 'unoFlip' = 'uno') {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Uno',
    rules: { ...QUICK_RULES, winCondition, calculator },
    participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
  });
  setParams({ id: game.id });
  const hook = await renderHook(() => useUnoSheetScreen(), { wrapper: TestProviders });
  return {
    ...hook,
    ids: seatIdsOf(game, 2),
  };
}

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('useUnoSheetScreen', () => {
  it('asks who went out, then for the hands left', async () => {
    const { result, ids } = await renderSheet('highest');
    expect(shown(result.current).hint).toBe('Qui a vidé sa main\u202F? Touche «\u00A0A fini\u202F?\u00A0» sur sa carte.');

    await act(() => shown(result.current).pickOut(ids[0]));

    expect(shown(result.current).hint).toBe(fr.uno.hintHands);
    expect(shown(result.current).canValidate).toBe(true);
  });

  it('says the whole hand after two cards pressed before the sheet is drawn again', async () => {
    const said = heardAnnouncements();
    const { result, ids } = await renderSheet('highest');
    const { addCard } = shown(result.current);

    await act(() => {
      addCard(ids[1], 7);
      addCard(ids[1], 5);
    });

    expect(said.at(-1)).toBe(fr.common.labelled('Ben', fr.uno.handSummary(2, 12)));
  });
});
