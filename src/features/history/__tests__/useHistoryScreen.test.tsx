import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { toPlayerId, toTemplateId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { HistoryOverview, HistorySection } from '@/features/history/hooks/useHistoryScreen';
import { useHistoryScreen } from '@/features/history/hooks/useHistoryScreen';
import { TestProviders } from '@/test/render';
import { activeFilters } from '@/lib/filterGroups';
import { required } from '@/test/required';
import { seatIdsOf } from '@/test/seats';
import { resetApp, testApp } from '@/test/testApp';

const guests = ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color }));
/** The saved game the games are played from: the history tells them apart by name, a quick game having none. */
const SAVED_GAME = toTemplateId('saved');
/** Far enough for a game started on the test day to fall out of the current month. */
const FORTY_DAYS_MS = 40 * 24 * 60 * 60 * 1000;
const ONE_SECOND_MS = 1000;

function startGame(name: string) {
  return testApp().services.games.start({ templateId: SAVED_GAME, name, rules: QUICK_RULES, participants: guests });
}

/** Starts a game of a catalogue entry under `name`, a second after the previous game, so the newest is not a tie. */
async function startCatalogGame(name: string, catalogId: string): Promise<void> {
  const app = testApp();
  app.clock.nowMs += ONE_SECOND_MS;
  app.store.getState().putGame({ ...(await startGame(name)), catalogId });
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
  it('keeps the finished section, empty, when no game was played', async () => {
    const { result } = await renderHook(() => useHistoryScreen(), { wrapper: TestProviders });

    expect(result.current).toMatchObject({
      sections: [{ key: 'finished', title: 'Terminées', data: [], first: true }],
      summary: '0 partie terminée',
    });
  });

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

  it('gives each game its leader once a round is played, none before', async () => {
    const { result } = await renderHook(() => useHistoryScreen(), { wrapper: TestProviders });

    await act(async () => {
      const played = await startGame('Skyjo');
      const [a, b] = seatIdsOf(played, 2);
      await testApp().services.games.submitRound(played.id, { [a]: 10, [b]: 4 });
      await startGame('Uno');
    });

    const entries = result.current.sections.flatMap((s) => s.data).map((e) => [e.game.name, e.leader?.guestName]);
    expect(entries).toEqual(
      expect.arrayContaining([
        ['Skyjo', 'Ana'],
        ['Uno', undefined],
      ])
    );
  });

  it('narrows the games in progress and the finished ones by game, dropping a section no game passes', async () => {
    await finishGames('Skyjo', 'Uno');
    await startGame('Dixit');
    await startGame('Uno');
    const { result } = await renderHook(() => useHistoryScreen(), { wrapper: TestProviders });
    expect(gameNamesOf(result.current.sections)).toEqual([
      ['Uno', 'Dixit'],
      ['Uno', 'Skyjo'],
    ]);

    await chooseGame(result.current, 'Uno');
    expect(gameNamesOf(result.current.sections)).toEqual([['Uno'], ['Uno']]);
    expect(activeFilters(result.current.filters?.groups ?? [])).toEqual([{ groupKey: 'game', label: 'Uno' }]);

    await chooseGame(result.current, 'Skyjo');
    expect(result.current.sections.map((s) => s.key)).toEqual(['finished']);
  });

  it('offers the games of one catalogue entry as one choice, under the newest name, and keeps them all when it is chosen', async () => {
    await startCatalogGame('Belote', 'belote');
    await startCatalogGame('Belote du jeudi', 'belote');
    await startGame('Uno');
    const { result } = await renderHook(() => useHistoryScreen(), { wrapper: TestProviders });
    const labels = result.current.filters?.groups.find((g) => g.key === 'game')?.options.map((o) => o.label);
    expect(labels).toEqual(['Belote du jeudi', 'Uno']);

    await chooseGame(result.current, 'Belote du jeudi');

    expect(gameNamesOf(result.current.sections)).toEqual([['Belote du jeudi', 'Belote'], []]);
  });

  it('keeps a hand-made game named like a catalogue entry apart from it', async () => {
    await startCatalogGame('belote', 'belote');
    testApp().clock.nowMs += ONE_SECOND_MS;
    const handMade = await startGame('belote');
    const { result } = await renderHook(() => useHistoryScreen(), { wrapper: TestProviders });
    const options = result.current.filters?.groups.find((g) => g.key === 'game')?.options ?? [];
    expect(options.map((o) => o.label)).toEqual(['belote', 'belote']);

    await act(() => result.current.filters?.choose('game', options[0]?.key));

    expect(result.current.sections.flatMap((s) => s.data.map((e) => e.game.id))).toEqual([handMade.id]);
  });

  it('keeps the filter of a game readable and clearable once its last game is deleted', async () => {
    await startGame('Skyjo');
    const uno = await startGame('Uno');
    const { result } = await renderHook(() => useHistoryScreen(), { wrapper: TestProviders });
    await chooseGame(result.current, 'Uno');

    await act(() => testApp().services.games.delete(uno.id));

    expect(activeFilters(result.current.filters?.groups ?? [])).toEqual([{ groupKey: 'game', label: 'Uno' }]);
    expect(gameNamesOf(result.current.sections)).toEqual([[]]);

    await act(() => result.current.filters?.choose('game', undefined));

    expect(gameNamesOf(result.current.sections)).toEqual([['Skyjo'], []]);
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

  it('counts the finished games, and out of how many the filters keep some', async () => {
    await finishGames('Skyjo', 'Uno', 'Uno');
    const { result } = await renderHook(() => useHistoryScreen(), { wrapper: TestProviders });
    expect(result.current.summary).toBe('3 parties terminées');

    await chooseGame(result.current, 'Uno');
    expect(result.current.summary).toBe('2 parties terminées sur 3');

    await act(() => result.current.clearFilters());
    expect(result.current.summary).toBe('3 parties terminées');
  });

  it('counts the finished games alone, not those in progress', async () => {
    await finishGames('Skyjo');
    await startGame('Uno');
    const { result } = await renderHook(() => useHistoryScreen(), { wrapper: TestProviders });

    await chooseGame(result.current, 'Uno');

    expect(result.current.summary).toBe('0 partie terminée sur 1');
  });

  it('shows the one finished section, with the reason that no game at all matches, when none passes', async () => {
    await finishGames('Skyjo', 'Uno');
    await startGame('Dixit');
    const { result } = await renderHook(() => useHistoryScreen(), { wrapper: TestProviders });

    await act(() => result.current.filters?.choose('player', toPlayerId('nobody')));

    expect(result.current.sections).toMatchObject([{ key: 'finished', data: [], empty: 'nothingMatches', first: true }]);
  });

  it('keeps the « no match » reason of the finished section while a game in progress passes', async () => {
    await finishGames('Skyjo');
    await startGame('Uno');
    await startGame('Skyjo');
    const { result } = await renderHook(() => useHistoryScreen(), { wrapper: TestProviders });

    await chooseGame(result.current, 'Uno');

    expect(result.current.sections).toMatchObject([
      { key: 'running', empty: undefined },
      { key: 'finished', data: [], empty: 'noMatch' },
    ]);
  });

  it('offers the games and players that exist only in games in progress', async () => {
    const { services } = testApp();
    const ana = await services.players.save({ name: 'Ana', avatar: 'superhero' });
    const ben = await services.players.save({ name: 'Ben', avatar: 'superhero' });
    await finishGames('Skyjo');
    for (const [name, playerId] of [
      ['Uno', ana.id],
      ['Dixit', ben.id],
    ] as const) {
      await services.games.start({
        templateId: SAVED_GAME,
        name,
        rules: QUICK_RULES,
        participants: [
          { playerId, color: 0 },
          { guestName: 'Max', color: 1 },
        ],
      });
    }
    const { result } = await renderHook(() => useHistoryScreen(), { wrapper: TestProviders });

    const groups = result.current.filters?.groups ?? [];
    // Each has one game, so their order is the store's, not the test's concern.
    const labelsOf = (key: string): string[] => (groups.find((g) => g.key === key)?.options ?? []).map((o) => o.label).sort();
    expect(labelsOf('game')).toEqual(['Dixit', 'Skyjo', 'Uno']);
    expect(labelsOf('player')).toEqual(['Ana', 'Ben']);
  });

  it('says no game is finished, not that none matches, when the filters only hide games in progress', async () => {
    await startGame('Uno');
    await startGame('Dixit');
    const { result } = await renderHook(() => useHistoryScreen(), { wrapper: TestProviders });

    await chooseGame(result.current, 'Uno');

    expect(gameNamesOf(result.current.sections)).toEqual([['Uno'], []]);
    expect(result.current).toMatchObject({ sections: [{ key: 'running' }, { key: 'finished', empty: 'noGames' }], summary: '0 partie terminée' });
  });

  it('shows the one « no match » card when the filters hide every game in progress and none is finished', async () => {
    const app = testApp();
    await startGame('Uno');
    app.clock.nowMs += FORTY_DAYS_MS;
    const { result } = await renderHook(() => useHistoryScreen(), { wrapper: TestProviders });

    await act(() => result.current.filters?.choose('period', 'month'));

    expect(result.current.sections).toMatchObject([{ key: 'finished', data: [], empty: 'nothingMatches', first: true }]);
    expect(result.current.summary).toBe('0 partie terminée');
  });

  it('offers no filter before a game exists, and says why the finished section is empty', async () => {
    const { result } = await renderHook(() => useHistoryScreen(), { wrapper: TestProviders });

    expect(result.current.filters).toBeUndefined();
    expect(result.current.sections).toMatchObject([{ key: 'finished', empty: 'noGames' }]);
  });

  it('tells a filter that keeps no game apart, and clears it', async () => {
    const { result } = await renderHook(() => useHistoryScreen(), { wrapper: TestProviders });
    await act(async () => {
      await testApp().services.games.finish((await startGame('Skyjo')).id);
    });
    await act(() => result.current.filters?.choose('player', toPlayerId('nobody')));
    expect(result.current.sections).toMatchObject([{ key: 'finished', data: [], empty: 'nothingMatches' }]);

    await act(() => result.current.clearFilters());

    expect(result.current.sections).toMatchObject([{ key: 'finished', empty: undefined }]);
  });

  it('offers a game or a player to filter by only when there are two to tell apart', async () => {
    const { result } = await renderHook(() => useHistoryScreen(), { wrapper: TestProviders });

    await act(async () => {
      await testApp().services.games.finish((await startGame('Skyjo')).id);
    });

    expect(result.current.filters?.groups.map((group) => group.key)).toEqual(['period']);
  });
});
