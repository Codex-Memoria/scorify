import { beforeEach, describe, expect, it } from '@jest/globals';
import { waitFor } from '@testing-library/react-native';
import type { GameId } from '@/domain/game/ids';
import { toPlayerId } from '@/domain/game/ids';
import type { Game } from '@/domain/game/types';
import type { TourStepId } from '@/domain/tour/tourSteps';
import { tourStepsFor } from '@/domain/tour/tourSteps';
import { currentStep } from '@/domain/tour/tourState';
import { TRIAL_ROUNDS, trialScores } from '@/domain/tour/trialGame';
import { startTrial } from '@/services/tour/trialCases';
import { createTrialLedgerStore } from '@/services/tour/trialLedger';
import { required } from '@/test/required';
import { seatIdsOf } from '@/test/seats';
import { held } from '@/test/held';
import { resetApp, testApp } from '@/test/testApp';

const GAME_NAME = 'Quick game';
const LEDGER_KEY = 'tourTrial';

const stepsOfTour = (): readonly string[] => testApp().store.getState().tour?.steps ?? [];
const stepOfTour = (): TourStepId => currentStep(required(testApp().store.getState().tour, 'the tour'));
/** Goes on from the step shown, as the bubble's button does. */
const goOn = (): void => testApp().services.tour.next(stepOfTour());
const playerNames = (): readonly string[] =>
  testApp()
    .store.getState()
    .players.map((player) => player.name);
const gameIds = (): readonly GameId[] =>
  testApp()
    .store.getState()
    .games.map((game) => game.id);

/** Runs the tour under way on `steps`, as a later step would leave it: the service reads the state it finds in the store. */
const runTourOn = (steps: readonly TourStepId[]): void => testApp().store.getState().setTour({ steps, index: 0 });
const savePlayer = (name: string): Promise<unknown> => testApp().services.players.save({ name, avatar: 'superhero' });

/** The whole tour, on the step that has the player created. */
function runTourOnPlayerStep(): void {
  const steps = tourStepsFor({ hasRunningGame: false });
  testApp()
    .store.getState()
    .setTour({ steps, index: steps.indexOf('createPlayer'), gameName: GAME_NAME });
}

/** The trial game once the tour made it: the game the tour's state names, found in the store. */
async function madeTrial(): Promise<Game> {
  const { gameId } = await waitFor(() => required(testApp().store.getState().tour?.trial, 'the trial game'));
  return required(
    testApp()
      .store.getState()
      .games.find((game) => game.id === gameId),
    'the trial game in the store'
  );
}

/** The tour with its player created and its trial game made, on the step that has the last round entered. */
async function reachLastRound(name = 'Zoe'): Promise<GameId> {
  runTourOnPlayerStep();
  await savePlayer(name);
  const { id } = await madeTrial();
  goOn();
  goOn();
  return id;
}

/** Enters a last round, which ends the trial game on its round limit. */
async function finishTrial(gameId: GameId): Promise<unknown> {
  const game = required(
    testApp()
      .store.getState()
      .games.find((candidate) => candidate.id === gameId),
    'the trial game'
  );
  return testApp().services.games.submitRound(gameId, trialScores(seatIdsOf(game, 4), [10, 20, 30, 40]));
}

beforeEach(() => {
  resetApp();
});

describe('tour service', () => {
  it('goes through the steps and ends after the last', () => {
    const { tour } = testApp().services;
    tour.start(GAME_NAME);
    const lastIndex = stepsOfTour().length - 1;

    for (let step = 0; step < lastIndex; step++) goOn();
    expect(testApp().store.getState().tour?.index).toBe(lastIndex);
    goOn();

    expect(testApp().store.getState().tour).toBeUndefined();
  });
});

describe('tour service, on the step that has the player created', () => {
  it('ends the tour when that step is the last', async () => {
    runTourOn(['createPlayer']);

    await savePlayer('Alice');

    expect(testApp().store.getState().tour).toBeUndefined();
  });

  it('does not count a player who was there before the step began, edited or not', async () => {
    const existing = await testApp().services.players.save({ name: 'Alice', avatar: 'superhero' });
    runTourOn(['createPlayer', 'games']);

    await testApp().services.players.save({ id: existing.id, name: 'Alice B', avatar: 'superhero' });

    expect(testApp().store.getState().tour).toEqual({ steps: ['createPlayer', 'games'], index: 0 });
  });

  it('does not go on for a player created on another step', async () => {
    runTourOn(['games', 'createPlayer']);

    await savePlayer('Alice');

    expect(testApp().store.getState().tour).toEqual({ steps: ['games', 'createPlayer'], index: 0 });
  });
});

describe('tour service, the trial game', () => {
  it('has two rounds already played, which leave the game running', async () => {
    runTourOnPlayerStep();

    await savePlayer('Zoe');

    const game = await madeTrial();
    expect(game.rounds.map((round) => seatIdsOf(game, 4).map((id) => round.scores[id]))).toEqual(TRIAL_ROUNDS);
    expect(game.status).toBe('running');
  });

  it('quits the tour and logs it when the game cannot be made, deleting what it made and keeping the user’s player', async () => {
    testApp().db.writes.saveGame = () => Promise.reject(new Error('disk full'));
    runTourOnPlayerStep();

    await savePlayer('Zoe');

    await waitFor(() => expect(testApp().store.getState().tour).toBeUndefined());
    await waitFor(() => expect(testApp().storage.values.has(LEDGER_KEY)).toBe(false));
    expect(playerNames()).toEqual(['Zoe']);
    expect(testApp().errorLog.entries.map((entry) => String(entry.error))).toEqual([expect.stringContaining('Trial game not made')]);
  });

  it('quits the tour and logs it when the tour has no name to give the game', async () => {
    const steps = tourStepsFor({ hasRunningGame: false });
    testApp()
      .store.getState()
      .setTour({ steps, index: steps.indexOf('createPlayer') });

    await savePlayer('Zoe');

    await waitFor(() => expect(testApp().store.getState().tour).toBeUndefined());
    expect(testApp().store.getState().games).toEqual([]);
    expect(testApp().errorLog.entries.map((entry) => String(entry.error))).toEqual([expect.stringContaining('Trial game not made')]);
  });

  it('makes no trial game for a player the registry does not hold, and notes nothing in the ledger', async () => {
    const { store, storage, services, db } = testApp();
    const context = {
      store,
      ledger: createTrialLedgerStore({ storage, errors: services.errors }),
      players: services.players,
      games: services.games,
      errors: services.errors,
      newId: db.newId,
    };

    await expect(startTrial(context, toPlayerId('ghost'), GAME_NAME)).rejects.toThrow('Player ghost is not registered');

    expect(storage.values.has(LEDGER_KEY)).toBe(false);
    expect(gameIds()).toEqual([]);
  });

  it('makes no trial game over a ledger it cannot clear, which it keeps', async () => {
    const left = await reachLastRound();
    testApp().store.getState().setTour(undefined);
    testApp().db.writes.deleteGame = () => Promise.reject(new Error('disk locked'));
    runTourOnPlayerStep();

    await savePlayer('Zed');

    await waitFor(() => expect(testApp().store.getState().tour).toBeUndefined());
    expect(gameIds()).toEqual([left]);
    expect(testApp().storage.values.get(LEDGER_KEY)).toContain(left);
    expect(testApp().errorLog.entries.map((entry) => String(entry.error))).toContain('Error: Trial game not made, tour quit');
  });
});

describe('tour service, the end of the tour', () => {
  async function reachEnd(): Promise<GameId> {
    const gameId = await reachLastRound();
    await finishTrial(gameId);
    return gameId;
  }

  it('deletes the trial game, its players and its ledger when the tour is quit, and keeps the user’s player', async () => {
    await reachEnd();

    await testApp().services.tour.quit();

    expect(testApp().store.getState()).toMatchObject({ tour: undefined, games: [] });
    expect(playerNames()).toEqual(['Zoe']);
    expect(testApp().storage.values.has(LEDGER_KEY)).toBe(false);
    expect(await testApp().db.loadGames()).toEqual([]);
    expect((await testApp().db.loadPlayers()).map((player) => player.name)).toEqual(['Zoe']);
  });

  it('keeps the player and logs it when the choice not to keep it cannot be written to the ledger', async () => {
    await reachEnd();
    const failure = new Error('storage full');
    const { storage } = testApp();
    storage.set = () => {
      throw failure;
    };

    testApp().services.tour.leave(true);
    await testApp().services.tour.endAtHome();

    expect(testApp().errorLog.entries).toEqual([
      expect.objectContaining({ error: expect.objectContaining({ message: expect.stringContaining('player kept'), cause: failure }) }),
    ]);
    expect(playerNames()).toContain('Zoe');
  });

  it('deletes the player it was told not to keep at the next launch when the app was killed on its way out', async () => {
    await reachEnd();
    testApp().services.tour.leave(true);
    testApp().store.getState().setTour(undefined);

    await testApp().services.tour.purgeLeftovers();

    expect(playerNames()).toEqual([]);
    expect(gameIds()).toEqual([]);
  });

  it('leaves nothing of a trial game behind a tour that is started over it', async () => {
    await reachEnd();

    testApp().services.tour.start(GAME_NAME);

    await waitFor(() => expect(gameIds()).toEqual([]));
    expect(playerNames()).toEqual(['Zoe']);
    expect(stepsOfTour()).toEqual(tourStepsFor({ hasRunningGame: false }));
  });

  it('keeps a tour started while its predecessor’s trial game failed to be made', async () => {
    const { writes } = testApp().db;
    const { savePlayer: writePlayer } = writes;
    const failing = held(() => Promise.reject(new Error('disk full')));
    let saves = 0;
    // The user’s player is saved at once; the first player of the trial game fails once the disk answers.
    writes.savePlayer = (player) => (saves++ === 0 ? writePlayer(player) : failing.action());
    runTourOnPlayerStep();
    await savePlayer('Zoe');
    await waitFor(() => expect(testApp().storage.values.has(LEDGER_KEY)).toBe(true));
    testApp().services.tour.decline();

    failing.release();

    await waitFor(() => expect(testApp().errorLog.entries).toHaveLength(1));
    expect(stepsOfTour()).toEqual(['declined']);
  });

  it('keeps a tour started while its predecessor is deleting its trial game', async () => {
    await reachEnd();
    const { deleteGame } = testApp().db.writes;
    const slowDisk = held(deleteGame);
    testApp().db.writes.deleteGame = slowDisk.action;
    testApp().services.tour.leave(false);
    const ending = testApp().services.tour.endAtHome();
    testApp().services.tour.decline();

    slowDisk.release();
    await ending;

    expect(stepsOfTour()).toEqual(['declined']);
  });

  it('keeps the user’s player when it leaves with them kept', async () => {
    await reachEnd();

    testApp().services.tour.leave(false);
    await testApp().services.tour.endAtHome();

    expect(testApp().store.getState()).toMatchObject({ tour: undefined, games: [] });
    expect(playerNames()).toEqual(['Zoe']);
  });

  it('has nothing to end at home when no tour is leaving', async () => {
    await reachEnd();

    await testApp().services.tour.endAtHome();

    expect(gameIds()).toHaveLength(1);
    expect(stepOfTour()).toBe('result');
  });

  it('deletes a trial game that was still being made when the tour was quit, once it is made, and keeps the user’s player', async () => {
    const { writes } = testApp().db;
    const { savePlayer: writePlayer } = writes;
    const slowDisk = held(writePlayer);
    let saves = 0;
    // The user’s player is saved at once; the players of the trial game wait for the disk.
    writes.savePlayer = (player) => (saves++ === 0 ? writePlayer(player) : slowDisk.action(player));
    runTourOnPlayerStep();
    await savePlayer('Zoe');
    await waitFor(() => expect(testApp().storage.values.has(LEDGER_KEY)).toBe(true));

    const quitting = testApp().services.tour.quit();
    slowDisk.release();
    await quitting;

    expect(testApp().store.getState()).toMatchObject({ tour: undefined, games: [] });
    expect(playerNames()).toEqual(['Zoe']);
    expect(testApp().storage.values.has(LEDGER_KEY)).toBe(false);
  });
});

describe('tour service, a trial game left behind by a killed app', () => {
  it('drops an unreadable ledger, logged', async () => {
    testApp().storage.set(LEDGER_KEY, '{not json');

    await testApp().services.tour.purgeLeftovers();

    expect(testApp().storage.values.has(LEDGER_KEY)).toBe(false);
    expect(testApp().errorLog.entries.map((entry) => String(entry.error))).toEqual([expect.stringContaining('unreadable')]);
  });
});
