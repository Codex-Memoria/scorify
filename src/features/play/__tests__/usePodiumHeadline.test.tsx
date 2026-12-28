import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { renderHook } from '@testing-library/react-native';
import { toGameId, toParticipantId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Game } from '@/domain/game/types';
import { usePodiumHeadline } from '@/features/play/hooks/usePodiumHeadline';
import fr from '@/i18n/fr';
import { TestProviders } from '@/test/render';
import { resetApp, testApp } from '@/test/testApp';

/** Ana and Ben after two rounds, Ben taking the lead in the second. */
const game: Game = {
  id: toGameId('g'),
  templateId: null,
  name: 'Skyjo',
  rulesSnapshot: QUICK_RULES,
  participants: [
    { id: toParticipantId('a'), guestName: 'Ana', color: 0 },
    { id: toParticipantId('b'), guestName: 'Ben', color: 1 },
  ],
  rounds: [
    { index: 1, scores: { [toParticipantId('a')]: 30, [toParticipantId('b')]: 10 } },
    { index: 2, scores: { [toParticipantId('a')]: 0, [toParticipantId('b')]: 40 } },
  ],
  status: 'running',
  startedAt: 0,
};

beforeEach(() => {
  resetApp();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('usePodiumHeadline', () => {
  it('gives the round the podium stands after', async () => {
    const { result } = await renderHook(() => usePodiumHeadline(game), { wrapper: TestProviders });

    expect(result.current?.after).toBe(fr.roundWords.round.after(2));
  });

  it('gives nothing for a game that is not there', async () => {
    const { result } = await renderHook(() => usePodiumHeadline(undefined), { wrapper: TestProviders });

    expect(result.current).toBeUndefined();
  });

  it('logs once a highlight that cannot be told, and still gives who leads', async () => {
    jest.replaceProperty(fr.roundHighlights, 'takesLead', []);
    const { result, rerender } = await renderHook(() => usePodiumHeadline(game), { wrapper: TestProviders });

    await rerender(undefined);

    expect(result.current?.title).toBe(fr.game.leads('Ben'));
    expect(testApp().errorLog.count()).toBe(1);
  });
});
