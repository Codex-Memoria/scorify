import { beforeEach, describe, expect, it } from '@jest/globals';
import { waitFor } from '@testing-library/react-native';
import type { GameId } from '@/domain/game/ids';
import { toPlayerId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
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

/** The name each seat of `game` shows. */
function seatNames(game: Game): readonly (string | undefined)[] {
  const { players } = testApp().store.getState();
  return game.participants.map((seat) => seat.guestName ?? players.find((player) => player.id === seat.playerId)?.name);
}

beforeEach(() => {
  resetApp();
});

describe('tour service', () => {
  it('starts the tour on the steps of a home without a game in progress', () => {
    testApp().services.tour.start(GAME_NAME);

    expect(stepsOfTour()).toEqual(tourStepsFor({ hasRunningGame: false }));
  });

  it('adds the game in progress to the steps while the home shows one', async () => {
    const participants = ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color }));
    await testApp().services.games.start({ templateId: null, name: 'Uno', rules: QUICK_RULES, participants });

    testApp().services.tour.start(GAME_NAME);

    expect(stepsOfTour()).toEqual(tourStepsFor({ hasRunningGame: true }));
  });

  it('goes through the steps and ends after the last', () => {
    const { tour } = testApp().services;
    tour.start(GAME_NAME);
    const lastIndex = stepsOfTour().length - 1;

    for (let step = 0; step < lastIndex; step++) goOn();
    expect(testApp().store.getState().tour?.index).toBe(lastIndex);
    goOn();

    expect(testApp().store.getState().tour).toBeUndefined();
  });

  it('is quit at any step', async () => {
    const { tour } = testApp().services;
    tour.start(GAME_NAME);
    goOn();

    await tour.quit();

    expect(testApp().store.getState().tour).toBeUndefined();
  });

  it('shows the refusal as a bubble of its own', () => {
    testApp().services.tour.decline();

    expect(stepsOfTour()).toEqual(['declined']);
  });
});

describe('tour service, on the step that has the player created', () => {
  it('goes on when a player is created, and keeps who it is', async () => {
    runTourOn(['createPlayer', 'games']);

    const player = await testApp().services.players.save({ name: 'Alice', avatar: 'superhero' });

    const tour = required(testApp().store.getState().tour, 'the tour goes on');
    expect([currentStep(tour), tour.playerId]).toEqual(['games', player.id]);
  });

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

  it('does not go on when the tour is not running', async () => {
    await savePlayer('Alice');

    expect(testApp().store.getState().tour).toBeUndefined();
  });

  it('makes no trial game when the steps after it are not on one', async () => {
    runTourOn(['createPlayer', 'games']);

    await savePlayer('Alice');

    expect(testApp().store.getState().games).toEqual([]);
    expect(testApp().storage.values.has(LEDGER_KEY)).toBe(false);
  });
});

describe('tour service, the trial game', () => {
  it('seats the user’s player first, then Alice and Bob as players and Eve as a guest', async () => {
    runTourOnPlayerStep();

    await savePlayer('Zoe');

    const game = await madeTrial();
    expect(seatNames(game)).toEqual(['Zoe', 'Alice', 'Bob', 'Eve']);
    expect(game.participants.map((seat) => seat.guestName !== undefined)).toEqual([false, false, false, true]);
  });

  it('is a quick game to 500 points in 3 rounds, called what the tour was given to call it', async () => {
    runTourOnPlayerStep();

    await savePlayer('Zoe');

    const game = await madeTrial();
    expect(game).toMatchObject({ name: GAME_NAME, status: 'running', templateId: null });
    expect(game.rulesSnapshot).toEqual({ ...QUICK_RULES, targetScore: 500, maxRounds: 3 });
  });

  it('gives each seat a colour of its own', async () => {
    runTourOnPlayerStep();

    await savePlayer('Zoe');

    expect(new Set((await madeTrial()).participants.map((seat) => seat.color)).size).toBe(4);
  });

  it('has two rounds already played, which leave the game running', async () => {
    runTourOnPlayerStep();

    await savePlayer('Zoe');

    const game = await madeTrial();
    expect(game.rounds.map((round) => seatIdsOf(game, 4).map((id) => round.scores[id]))).toEqual(TRIAL_ROUNDS);
    expect(game.status).toBe('running');
  });

  it('puts the names it gave in the tour’s state, for the bubbles to quote', async () => {
    runTourOnPlayerStep();

    await savePlayer('Zoe');

    await madeTrial();
    expect(testApp().store.getState().tour?.trial?.cast).toEqual({ first: 'Alice', second: 'Bob', guest: 'Eve' });
  });

  it('gives the next names of the series to those a registered player has, the user’s player being saved first', async () => {
    await savePlayer('bob');
    runTourOnPlayerStep();

    await savePlayer('ALICE');

    const game = await madeTrial();
    expect(testApp().store.getState().tour?.trial?.cast).toEqual({ first: 'Carol', second: 'Dave', guest: 'Eve' });
    expect(seatNames(game)).toEqual(['ALICE', 'Carol', 'Dave', 'Eve']);
  });

  it('writes the ledger of the game and of the players it makes before it makes any of them', async () => {
    const ledgerSeenBy: Record<string, string | undefined> = {};
    const { writes } = testApp().db;
    const { savePlayer: writePlayer, saveGame: writeGame } = writes;
    writes.savePlayer = async (player) => {
      ledgerSeenBy[player.name] = testApp().storage.values.get(LEDGER_KEY);
      return writePlayer(player);
    };
    writes.saveGame = async (game) => {
      ledgerSeenBy.game ??= testApp().storage.values.get(LEDGER_KEY);
      return writeGame(game);
    };
    runTourOnPlayerStep();
    await savePlayer('Zoe');

    const game = await madeTrial();

    const friendIds = testApp()
      .store.getState()
      .players.filter((player) => player.name === 'Alice' || player.name === 'Bob')
      .map((player) => player.id);
    const ledger = { gameId: game.id, playerIds: friendIds };
    expect(ledgerSeenBy.Zoe).toBeUndefined();
    expect(['Alice', 'Bob', 'game'].map((seenBy) => JSON.parse(ledgerSeenBy[seenBy] ?? 'null'))).toEqual([ledger, ledger, ledger]);
  });

  it('never notes the user’s player, who is real from the moment it is saved', async () => {
    runTourOnPlayerStep();
    const zoe = await testApp().services.players.save({ name: 'Zoe', avatar: 'superhero' });

    await madeTrial();

    expect(testApp().storage.values.get(LEDGER_KEY)).not.toContain(zoe.id);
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

  it('deletes a trial game left behind before it makes another', async () => {
    const left = await reachLastRound();
    testApp().store.getState().setTour(undefined);
    runTourOnPlayerStep();

    await savePlayer('Zed');

    const game = await waitFor(async () => {
      const made = await madeTrial();
      if (made.id === left) throw new Error('the trial game is the one left behind');
      return made;
    });
    expect(gameIds()).toEqual([game.id]);
    expect(playerNames()).toEqual(['Alice', 'Bob', 'Zed', 'Zoe']);
    expect(JSON.parse(testApp().storage.values.get(LEDGER_KEY) ?? 'null')).toMatchObject({ gameId: game.id });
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

describe('tour service, the last round', () => {
  it('goes on to the end screen steps when the trial game finishes', async () => {
    const gameId = await reachLastRound();
    expect(stepOfTour()).toBe('lastRound');

    await finishTrial(gameId);

    expect(stepOfTour()).toBe('result');
  });

  it('waits while the trial game changes and still runs', async () => {
    const gameId = await reachLastRound();
    const game = required(
      testApp()
        .store.getState()
        .games.find((candidate) => candidate.id === gameId),
      'the trial game'
    );

    await testApp().services.games.reorderParticipants(gameId, game.participants.map((seat) => seat.id).reverse());

    expect(stepOfTour()).toBe('lastRound');
  });

  it('does not go on when another game finishes', async () => {
    await reachLastRound();
    const participants = ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color }));
    const other = await testApp().services.games.start({ templateId: null, name: 'Uno', rules: QUICK_RULES, participants });
    await testApp().services.games.submitRound(other.id, trialScores(seatIdsOf(other, 2), [1, 2]));

    await testApp().services.games.finish(other.id);

    expect(stepOfTour()).toBe('lastRound');
  });

  it('does not go on when the game finishes on another step', async () => {
    runTourOnPlayerStep();
    await savePlayer('Zoe');
    const { id } = await madeTrial();

    await finishTrial(id);

    expect(stepOfTour()).toBe('scoreTable');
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

  it('deletes the user’s player too when it is not kept, after the game and the trial players', async () => {
    const deleted: string[] = [];
    const { writes } = testApp().db;
    const { deleteGame, deletePlayer } = writes;
    writes.deleteGame = async (id) => {
      deleted.push('game');
      return deleteGame(id);
    };
    writes.deletePlayer = async (id) => {
      deleted.push(
        required(
          testApp()
            .store.getState()
            .players.find((player) => player.id === id),
          'a player of the store'
        ).name
      );
      return deletePlayer(id);
    };
    await reachEnd();

    testApp().services.tour.leave(true);
    await testApp().services.tour.endAtHome();

    expect(deleted).toEqual(['game', 'Alice', 'Bob', 'Zoe']);
    expect(testApp().store.getState()).toMatchObject({ tour: undefined, players: [], games: [] });
  });

  it('deletes the player it was told not to keep at the next launch when the delete failed, the choice being kept in the ledger', async () => {
    await reachEnd();
    const { deletePlayer } = testApp().db.writes;
    testApp().db.writes.deletePlayer = (id) =>
      testApp()
        .store.getState()
        .players.find((player) => player.id === id)?.name === 'Zoe'
        ? Promise.reject(new Error('disk locked'))
        : deletePlayer(id);
    testApp().services.tour.leave(true);
    await testApp().services.tour.endAtHome();
    expect(playerNames()).toEqual(['Zoe']);
    testApp().db.writes.deletePlayer = deletePlayer;

    await testApp().services.tour.purgeLeftovers();

    expect(playerNames()).toEqual([]);
    expect(testApp().storage.values.has(LEDGER_KEY)).toBe(false);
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

  it('keeps the player when the app is killed after a choice to keep, and when a second choice to drop comes late', async () => {
    await reachEnd();
    testApp().services.tour.leave(false);
    testApp().services.tour.leave(true);
    testApp().store.getState().setTour(undefined);

    await testApp().services.tour.purgeLeftovers();

    expect(playerNames()).toEqual(['Zoe']);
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

  it('deletes nothing while it leaves the trial game, until it is told the home is back', async () => {
    await reachEnd();

    testApp().services.tour.leave(true);

    expect(testApp().store.getState().tour?.leaving).toEqual({ dropPlayer: true });
    expect(gameIds()).toHaveLength(1);
    expect(playerNames()).toContain('Zoe');
  });

  it('keeps the user’s player when it leaves with them kept', async () => {
    await reachEnd();

    testApp().services.tour.leave(false);
    await testApp().services.tour.endAtHome();

    expect(testApp().store.getState()).toMatchObject({ tour: undefined, games: [] });
    expect(playerNames()).toEqual(['Zoe']);
  });

  it('ends the tour only once the trial game is deleted, so its layer never uncovers it', async () => {
    const toursWhileDeleting: unknown[] = [];
    const { writes } = testApp().db;
    const { deleteGame } = writes;
    writes.deleteGame = async (id) => {
      toursWhileDeleting.push(testApp().store.getState().tour);
      return deleteGame(id);
    };
    await reachEnd();

    testApp().services.tour.leave(false);
    await testApp().services.tour.endAtHome();

    expect(toursWhileDeleting).toEqual([expect.objectContaining({ leaving: { dropPlayer: false } })]);
    expect(testApp().store.getState().tour).toBeUndefined();
  });

  it('ends at home once, however often it is told the home is back', async () => {
    let deletes = 0;
    const { writes } = testApp().db;
    const { deleteGame } = writes;
    writes.deleteGame = async (id) => {
      deletes += 1;
      return deleteGame(id);
    };
    await reachEnd();
    testApp().services.tour.leave(false);

    await Promise.all([testApp().services.tour.endAtHome(), testApp().services.tour.endAtHome()]);

    expect(deletes).toBe(1);
  });

  it('has nothing to end at home when no tour is leaving', async () => {
    await reachEnd();

    await testApp().services.tour.endAtHome();

    expect(gameIds()).toHaveLength(1);
    expect(stepOfTour()).toBe('result');
  });

  it('leaves nothing of the trial game in the games, the history or the drafts once deleted', async () => {
    const gameId = await reachEnd();
    testApp().services.roundDrafts.save(gameId, { roundNumber: 4, editing: false, values: {}, entered: [] });
    expect([...testApp().storage.values.keys()].filter((key) => key.includes(gameId))).toHaveLength(1);

    await testApp().services.tour.quit();

    expect(await testApp().db.loadGames()).toEqual([]);
    expect([...testApp().storage.values.keys()].filter((key) => key.includes(gameId))).toEqual([]);
  });

  it('logs a failure with its cause, keeps the ledger and does not throw', async () => {
    await reachEnd();
    const failure = new Error('disk locked');
    testApp().db.writes.deleteGame = () => Promise.reject(failure);

    await expect(testApp().services.tour.quit()).resolves.toBeUndefined();

    expect(testApp().storage.values.has(LEDGER_KEY)).toBe(true);
    expect(testApp().errorLog.entries).toEqual([
      expect.objectContaining({ error: expect.objectContaining({ message: expect.stringContaining('not deleted'), cause: failure }) }),
    ]);
    expect(playerNames()).toEqual(['Alice', 'Bob', 'Zoe']);
  });

  it('deletes what a failed purge kept at the next one', async () => {
    await reachEnd();
    const { deleteGame } = testApp().db.writes;
    testApp().db.writes.deleteGame = () => Promise.reject(new Error('disk locked'));
    await testApp().services.tour.quit();
    testApp().db.writes.deleteGame = deleteGame;

    await testApp().services.tour.purgeLeftovers();

    expect(testApp().store.getState().games).toEqual([]);
    expect(playerNames()).toEqual(['Zoe']);
    expect(testApp().storage.values.has(LEDGER_KEY)).toBe(false);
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
  it('is deleted, with its players, by purgeLeftovers, and the user’s player stays', async () => {
    const gameId = await reachLastRound();
    testApp().store.getState().setTour(undefined);

    await testApp().services.tour.purgeLeftovers();

    expect(gameIds()).not.toContain(gameId);
    expect(playerNames()).toEqual(['Zoe']);
  });

  it('is forgotten when the app was killed after it was deleted but before that was noted', async () => {
    await reachLastRound();
    const ledger = required(testApp().storage.values.get(LEDGER_KEY), 'the ledger');
    await testApp().services.tour.quit();
    testApp().storage.values.set(LEDGER_KEY, ledger);

    await testApp().services.tour.purgeLeftovers();

    expect(testApp().storage.values.has(LEDGER_KEY)).toBe(false);
    expect(testApp().errorLog.entries).toEqual([]);
    expect(playerNames()).toEqual(['Zoe']);
  });

  it('drops an unreadable ledger, logged', async () => {
    testApp().storage.set(LEDGER_KEY, '{not json');

    await testApp().services.tour.purgeLeftovers();

    expect(testApp().storage.values.has(LEDGER_KEY)).toBe(false);
    expect(testApp().errorLog.entries.map((entry) => String(entry.error))).toEqual([expect.stringContaining('unreadable')]);
  });

  it('does nothing without a ledger', async () => {
    await savePlayer('Zoe');

    await testApp().services.tour.purgeLeftovers();

    expect(playerNames()).toEqual(['Zoe']);
  });
});
