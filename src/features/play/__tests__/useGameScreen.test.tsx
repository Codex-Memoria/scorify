import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook, screen, userEvent } from '@testing-library/react-native';
import { getCatalogGame } from '@/catalog/entries';
import { QUICK_RULES } from '@/domain/game/scoring';
import { required } from '@/test/required';
import type { Rules } from '@/domain/game/types';
import type { GameScreenModel, GameScreenState } from '@/features/play/hooks/useGameScreen';
import { useGameScreen } from '@/features/play/hooks/useGameScreen';
import { TestProviders } from '@/test/render';
import { resetRouter, router, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import type { GameId } from '@/domain/game/ids';

async function startGame(rules: Partial<Rules> = {}, rounds = 0): Promise<GameId> {
  const { services } = testApp();
  const game = await services.games.start({
    templateId: null,
    name: 'Skyjo',
    rules: { ...QUICK_RULES, ...rules },
    participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
  });
  for (let r = 0; r < rounds; r++) await services.games.submitRound(game.id, Object.fromEntries(game.participants.map((p) => [p.id, 10])));
  setParams({ id: game.id });
  return game.id;
}

/** The model of a game in play; any other state fails the test that expects one. */
function playing(model: GameScreenState): GameScreenModel {
  if (model.kind !== 'ready') throw new Error(`Expected a game in play, got ${model.kind}`);

  return model;
}

function menuKeys(model: GameScreenState): string[] {
  return playing(model).menuItems.map((item) => item.key);
}

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('useGameScreen', () => {
  it('reports a missing game', async () => {
    setParams({ id: 'nope' });

    const { result } = await renderHook(() => useGameScreen(), { wrapper: TestProviders });

    expect(result.current.kind).toBe('missing');
  });

  it('reports a finished game, for the screen to leave for the end', async () => {
    const id = await startGame({}, 1);
    await testApp().services.games.finish(id);

    const { result } = await renderHook(() => useGameScreen(), { wrapper: TestProviders });

    expect(result.current).toEqual({ kind: 'finished', gameId: id });
  });

  it('offers nothing to edit or undo before the first round', async () => {
    await startGame();

    const { result } = await renderHook(() => useGameScreen(), { wrapper: TestProviders });

    expect(menuKeys(result.current)).toEqual(['whoStarts', 'order', 'rules', 'delete']);
  });

  it('offers no draw for who starts to a table-football game', async () => {
    await startGame({ calculator: 'babyfoot' });

    const { result } = await renderHook(() => useGameScreen(), { wrapper: TestProviders });

    expect(menuKeys(result.current)).toEqual(['order', 'rules', 'delete']);
  });

  it('offers to pass the deal, edit and undo once a round is played with a dealer', async () => {
    await startGame({ rotatingDealer: true }, 1);

    const { result } = await renderHook(() => useGameScreen(), { wrapper: TestProviders });

    expect(menuKeys(result.current)).toEqual(['deal', 'whoStarts', 'order', 'rules', 'editLast', 'undoLast', 'delete']);
  });

  it('tells the user when the deal cannot be passed', async () => {
    await startGame({ rotatingDealer: true }, 1);
    testApp().db.saveGame = () => Promise.reject(new Error('disk full'));
    const { result } = await renderHook(() => useGameScreen(), { wrapper: TestProviders });
    const deal = result.current.kind === 'ready' ? result.current.menuItems.find((item) => item.key === 'deal') : undefined;

    await act(async () => deal?.onPress());

    expect(await screen.findByText('Ça n’a pas marché. Réessaie.')).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('button', { name: 'OK' }));
  });

  it('never offers to edit a Mölkky throw', async () => {
    await startGame({ calculator: 'molkky' }, 1);

    const { result } = await renderHook(() => useGameScreen(), { wrapper: TestProviders });

    expect(menuKeys(result.current)).not.toContain('editLast');
  });

  it('hides the target alert on the podium', async () => {
    await startGame({ targetScore: 12 }, 1);
    const { result } = await renderHook(() => useGameScreen(), { wrapper: TestProviders });
    expect(result.current.kind === 'ready' && result.current.alert).toEqual(expect.objectContaining({ remaining: 2 }));

    await act(() => (result.current.kind === 'ready' ? result.current.setMode('podium') : undefined));

    expect(result.current.kind === 'ready' && result.current.alert).toBeUndefined();
  });

  it('opens the guide of a catalogue game as rules only, with no way to play or to change them, even once its saved game is deleted', async () => {
    const skyjo = required(getCatalogGame('skyjo'), 'Skyjo');
    const { services, store } = testApp();
    const template = await services.templates.ensureCatalogGame(skyjo, 'fr');
    const game = await services.games.start({
      templateId: template.id,
      name: 'Skyjo',
      rules: skyjo.rules,
      participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
    });
    store.getState().putGame({ ...game, catalogId: skyjo.id });
    await services.templates.delete(template.id);
    setParams({ id: game.id });
    const { result } = await renderHook(() => useGameScreen(), { wrapper: TestProviders });

    if (result.current.kind === 'ready') result.current.openGuide?.();

    expect(router.push).toHaveBeenCalledWith({ pathname: '/games/guide', params: { catalogId: 'skyjo', rulesOnly: '1' } });
  });

  it('offers no guide for a game without a catalogue id, whatever its saved game is', async () => {
    const skyjo = required(getCatalogGame('skyjo'), 'Skyjo');
    const { services, store } = testApp();
    const template = await services.templates.ensureCatalogGame(skyjo, 'fr');
    const id = await startGame();
    const game = required(
      store.getState().games.find((g) => g.id === id),
      'the started game'
    );
    store.getState().putGame({ ...game, templateId: template.id });
    const { result } = await renderHook(() => useGameScreen(), { wrapper: TestProviders });

    expect(playing(result.current).openGuide).toBeUndefined();
  });

  it('opens the round entry of the game', async () => {
    const id = await startGame();
    const { result } = await renderHook(() => useGameScreen(), { wrapper: TestProviders });

    if (result.current.kind === 'ready') result.current.enterNextRound();

    expect(router.push).toHaveBeenCalledWith({ pathname: '/game/[id]/round', params: { id } });
  });
});

describe('useGameScreen opening the guide', () => {
  /** A catalogue game of Ana and Ben with one round played, so that its screen offers the guide. */
  async function startGuidedGame(): Promise<GameId> {
    const id = await startGame({}, 1);
    const game = required(
      testApp()
        .store.getState()
        .games.find((g) => g.id === id),
      'the started game'
    );
    testApp()
      .store.getState()
      .putGame({ ...game, catalogId: 'skyjo' });

    return id;
  }

  const roundOf10 = (id: GameId): Promise<unknown> => {
    const game = required(
      testApp()
        .store.getState()
        .games.find((g) => g.id === id),
      'the game'
    );

    return testApp().services.games.submitRound(id, Object.fromEntries(game.participants.map((p) => [p.id, 10])));
  };

  it('takes down the notice of a reopened game', async () => {
    const id = await startGuidedGame();
    setParams({ id, reopened: 'target' });
    const { result } = await renderHook(() => useGameScreen(), { wrapper: TestProviders });
    expect(playing(result.current).reopened).toBeDefined();

    await act(async () => playing(result.current).openGuide?.());

    expect(playing(result.current).reopened).toBeUndefined();
  });

  it('takes down the banner of the round just saved', async () => {
    const id = await startGuidedGame();
    const { result } = await renderHook(() => useGameScreen(), { wrapper: TestProviders });
    await act(() => roundOf10(id));
    expect(playing(result.current).savedRound).toBe(2);

    await act(async () => playing(result.current).openGuide?.());

    expect(playing(result.current).savedRound).toBeUndefined();
  });

  it('takes down the banner of the round just deleted', async () => {
    const id = await startGuidedGame();
    const { result } = await renderHook(() => useGameScreen(), { wrapper: TestProviders });
    await act(() => testApp().services.games.deleteRound(id, 1));
    expect(playing(result.current).sheet.removedRound.shown).toBe(1);

    await act(async () => playing(result.current).openGuide?.());

    expect(playing(result.current).sheet.removedRound.shown).toBeUndefined();
  });
});
