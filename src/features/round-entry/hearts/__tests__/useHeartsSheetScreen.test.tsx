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
});
