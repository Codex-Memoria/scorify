import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { toPlayerId, toTemplateId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { HistoryOverview, HistorySection } from '@/features/history/hooks/useHistoryScreen';
import { useHistoryScreen } from '@/features/history/hooks/useHistoryScreen';
import { TestProviders } from '@/test/render';
import { required } from '@/test/required';
import { resetApp, testApp } from '@/test/testApp';

const guests = ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color }));
/** The saved game the games are played from: the history tells them apart by name, a quick game having none. */
const SAVED_GAME = toTemplateId('saved');

function startGame(name: string) {
  return testApp().services.games.start({ templateId: SAVED_GAME, name, rules: QUICK_RULES, participants: guests });
}

/** The key the game group offers for `name`: what a tap on that choice hands the filter. */
function gameKeyOf(overview: HistoryOverview, name: string): string {
  const option = overview.filters?.groups.find((g) => g.key === 'game')?.options.find((o) => o.label === name);
  return required(option, `the game choice ${name}`).key;
}

/** Chooses, in the game filter, the game offered under `name`. */
async function chooseGame(overview: HistoryOverview, name: string): Promise<void> {
  await act(() => overview.filters?.choose('game', gameKeyOf(overview, name)));
}

/** Starts and finishes a game of each name, in order. */
async function finishGames(...names: readonly string[]): Promise<void> {
  for (const name of names) await testApp().services.games.finish((await startGame(name)).id);
}

/** The names of the games of each section, in order. */
const gameNamesOf = (sections: readonly HistorySection[]): string[][] => sections.map((s) => s.data.map((e) => e.game.name));

beforeEach(() => {
  resetApp();
});

describe('useHistoryScreen', () => {
  it('lists the games in progress above the finished ones', async () => {
    const { result } = await renderHook(() => useHistoryScreen(), { wrapper: TestProviders });

    await act(async () => {
      const done = await startGame('Skyjo');
      await testApp().services.games.finish(done.id);
      await startGame('Uno');
    });

    const sections = result.current.sections.map((s) => ({ key: s.key, first: s.first, games: s.data.map((e) => e.game.name) }));
    expect(sections).toEqual([
      { key: 'running', first: true, games: ['Uno'] },
      { key: 'finished', first: false, games: ['Skyjo'] },
    ]);
    expect(result.current.summary).toBe('1 partie terminée');
  });

  it('keeps the games of a deleted player, whom the player choices do not offer', async () => {
    const { services } = testApp();
    const ana = await services.players.save({ name: 'Ana', avatar: 'superhero' });
    const ben = await services.players.save({ name: 'Ben', avatar: 'superhero' });
    const max = await services.players.save({ name: 'Max', avatar: 'superhero' });
    for (const [name, playerId] of [
      ['Skyjo', ana.id],
      ['Uno', ben.id],
      ['Dixit', max.id],
    ] as const) {
      await services.games.start({
        templateId: SAVED_GAME,
        name,
        rules: QUICK_RULES,
        participants: [
          { playerId, color: 0 },
          { guestName: 'Zoé', color: 1 },
        ],
      });
    }
    await services.players.delete(max.id);

    const { result } = await renderHook(() => useHistoryScreen(), { wrapper: TestProviders });

    const playerGroup = result.current.filters?.groups.find((group) => group.key === 'player');
    expect(playerGroup?.options.map((option) => option.label).sort()).toEqual(['Ana', 'Ben']);
    expect(gameNamesOf(result.current.sections).flat().sort()).toEqual(['Dixit', 'Skyjo', 'Uno']);
  });

  it('shows the one finished section, with the reason that no game at all matches, when none passes', async () => {
    await finishGames('Skyjo', 'Uno');
    await startGame('Dixit');
    const { result } = await renderHook(() => useHistoryScreen(), { wrapper: TestProviders });

    await act(() => result.current.filters?.choose('player', toPlayerId('nobody')));

    expect(result.current.sections).toMatchObject([{ key: 'finished', data: [], empty: 'nothingMatches', first: true }]);
  });

  it('says no game is finished, not that none matches, when the filters only hide games in progress', async () => {
    await startGame('Uno');
    await startGame('Dixit');
    const { result } = await renderHook(() => useHistoryScreen(), { wrapper: TestProviders });

    await chooseGame(result.current, 'Uno');

    expect(gameNamesOf(result.current.sections)).toEqual([['Uno'], []]);
    expect(result.current).toMatchObject({ sections: [{ key: 'running' }, { key: 'finished', empty: 'noGames' }], summary: '0 partie terminée' });
  });

  it('offers no filter before a game exists, and says why the finished section is empty', async () => {
    const { result } = await renderHook(() => useHistoryScreen(), { wrapper: TestProviders });

    expect(result.current.filters).toBeUndefined();
    expect(result.current.sections).toMatchObject([{ key: 'finished', empty: 'noGames' }]);
  });
});
