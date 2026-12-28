import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import { useRouteGame } from '@/hooks/useRouteGame';
import { TestProviders } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('useRouteGame', () => {
  it('gives the game the route names, and none once it is deleted', async () => {
    const game = await testApp().services.games.start({
      templateId: null,
      name: 'Uno',
      rules: QUICK_RULES,
      participants: [
        { guestName: 'Ana', color: 0 },
        { guestName: 'Ben', color: 1 },
      ],
    });
    setParams({ id: game.id });
    const { result } = await renderHook(() => useRouteGame(), { wrapper: TestProviders });
    expect(result.current).toEqual({ id: game.id, game });

    await act(() => testApp().services.games.delete(game.id));

    expect(result.current).toEqual({ id: game.id, game: undefined });
  });
});
