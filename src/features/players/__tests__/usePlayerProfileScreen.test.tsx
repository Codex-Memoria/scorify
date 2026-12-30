import { avatarPlace } from '@/domain/avatars/avatars';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Player } from '@/domain/game/types';
import { usePlayerProfileScreen } from '@/features/players/hooks/usePlayerProfileScreen';
import { TestProviders } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { seatIdsOf } from '@/test/seats';

beforeEach(() => {
  resetApp();
  resetRouter();
});

/** Ana and Ben play `count` games of Skyjo, Ana winning each. */
async function playGames(count: number): Promise<Player> {
  const { services } = testApp();
  const ana = await services.players.save({ name: 'Ana', avatar: 'superhero' });
  const ben = await services.players.save({ name: 'Ben', avatar: 'alien' });
  for (let i = 0; i < count; i++) {
    const game = await services.games.start({
      templateId: null,
      name: 'Skyjo',
      rules: QUICK_RULES,
      participants: [ana, ben].map((p) => ({ playerId: p.id, color: avatarPlace(p.avatar) })),
    });
    const [seatAna, seatBen] = seatIdsOf(game, 2);
    await services.games.submitRound(game.id, { [seatAna]: 30, [seatBen]: 10 });
    await services.games.finish(game.id);
  }
  return ana;
}

async function openProfile(player: Pick<Player, 'id'>) {
  setParams({ id: player.id });
  const { result } = await renderHook(() => usePlayerProfileScreen(), { wrapper: TestProviders });
  return result;
}

describe('player profile', () => {
  it('unfolds a long history twenty games at a time', async () => {
    const result = await openProfile(await playGames(26));
    await act(() => result.current.toggleHistory());
    expect(result.current.profile?.history).toHaveLength(20);
    expect(result.current.profile?.hasMoreHistory).toBe(true);

    await act(() => result.current.showMoreHistory());

    expect(result.current.profile?.history).toHaveLength(26);
    expect(result.current.profile?.hasMoreHistory).toBe(false);
  });
});
