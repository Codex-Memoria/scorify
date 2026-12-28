import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import { useMoveParticipant } from '@/hooks/useMoveParticipant';
import { TestProviders } from '@/test/render';
import { held } from '@/test/held';
import { resetApp, testApp } from '@/test/testApp';

beforeEach(() => {
  resetApp();
});

describe('useMoveParticipant', () => {
  it('ticks once for a move, not for a tap ignored while the move saves', async () => {
    const game = await testApp().services.games.start({
      templateId: null,
      name: 'Uno',
      rules: QUICK_RULES,
      participants: [
        { guestName: 'Ana', color: 0 },
        { guestName: 'Ben', color: 1 },
      ],
    });
    const { db } = testApp();
    const saveGame = held(db.saveGame);
    db.saveGame = saveGame.action;
    const { result } = await renderHook(() => useMoveParticipant(game), { wrapper: TestProviders });

    await act(async () => {
      result.current(0, 1);
      result.current(0, 1);
    });
    saveGame.release();

    await waitFor(() =>
      expect(
        testApp()
          .store.getState()
          .games[0]?.participants.map((p) => p.guestName)
      ).toEqual(['Ben', 'Ana'])
    );
    expect(testApp().haptics.felt).toEqual(['selection']);
  });

  it('does nothing past either end of the table, or without a game', async () => {
    const game = await testApp().services.games.start({
      templateId: null,
      name: 'Uno',
      rules: QUICK_RULES,
      participants: [
        { guestName: 'Ana', color: 0 },
        { guestName: 'Ben', color: 1 },
      ],
    });
    const moving = await renderHook(() => useMoveParticipant(game), { wrapper: TestProviders });
    const missing = await renderHook(() => useMoveParticipant(undefined), { wrapper: TestProviders });

    await act(async () => {
      moving.result.current(0, -1);
      moving.result.current(1, 1);
      missing.result.current(0, 1);
    });

    expect(testApp().haptics.felt).toEqual([]);
    expect(
      testApp()
        .store.getState()
        .games[0]?.participants.map((p) => p.guestName)
    ).toEqual(['Ana', 'Ben']);
  });
});
