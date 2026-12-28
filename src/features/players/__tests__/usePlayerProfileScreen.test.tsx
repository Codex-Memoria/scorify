import { avatarPlace } from '@/domain/avatars/avatars';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { TitleId } from '@/domain/awards/titleCatalog';
import type { Player } from '@/domain/game/types';
import { finishedWithTitle } from '@/features/players/__tests__/finishedWithTitle';
import { usePlayerProfileScreen } from '@/features/players/hooks/usePlayerProfileScreen';
import fr from '@/i18n/fr';
import { TestProviders } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { toPlayerId } from '@/domain/game/ids';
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
  it('lists the four rarest titles until the whole showcase is asked for, counting all of them', async () => {
    const { services, store } = testApp();
    const ana = await services.players.save({ name: 'Ana', avatar: 'superhero' });
    const titles: TitleId[] = ['miracle', 'comeback', 'revenge', 'silver', 'bronze', 'woodenSpoon'];
    const games = titles.map((title, i) => finishedWithTitle(ana.id, `g${i}`, title));
    store.getState().hydrate({ players: store.getState().players, templates: [], games });
    const result = await openProfile(ana);
    expect(result.current.profile?.titles.map((t) => t.id)).toEqual(['miracle', 'comeback', 'revenge', 'silver']);
    expect(result.current.profile?.canExpandTitles).toBe(true);
    expect(result.current.profile?.titlesFound).toBe(6);

    await act(() => result.current.toggleTitles());

    expect(result.current.profile?.titles).toHaveLength(6);
    expect(result.current.profile?.areTitlesExpanded).toBe(true);
  });

  it('lists the five latest games until the whole history is asked for', async () => {
    const result = await openProfile(await playGames(6));
    expect(result.current.profile?.history).toHaveLength(5);

    await act(() => result.current.toggleHistory());

    expect(result.current.profile?.history).toHaveLength(6);
    expect(result.current.profile?.hasMoreHistory).toBe(false);
  });

  it('unfolds a long history twenty games at a time', async () => {
    const result = await openProfile(await playGames(26));
    await act(() => result.current.toggleHistory());
    expect(result.current.profile?.history).toHaveLength(20);
    expect(result.current.profile?.hasMoreHistory).toBe(true);

    await act(() => result.current.showMoreHistory());

    expect(result.current.profile?.history).toHaveLength(26);
    expect(result.current.profile?.hasMoreHistory).toBe(false);
  });

  it('records the latest win, with no loss for a player who won every game, and the longest winning streak', async () => {
    const result = await openProfile(await playGames(2));

    expect(result.current.profile?.records.map((r) => [r.label, r.sub, r.value])).toEqual([
      ['Dernière victoire', 'Skyjo', fr.format.shortDate(testApp().clock.nowMs)],
      ['Série de victoires', 'Record personnel', '2'],
    ]);
  });

  it('has no profile once the player is deleted', async () => {
    const result = await openProfile({ id: toPlayerId('gone') });

    expect(result.current.profile).toBeUndefined();
  });
});
