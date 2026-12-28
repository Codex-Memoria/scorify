import { describe, expect, it } from '@jest/globals';
import { toGameId, toPlayerId } from '@/domain/game/ids';
import type { TourState } from '@/domain/tour/tourState';
import { currentStep, hasClosingButton, tourReducer } from '@/domain/tour/tourState';
import { required } from '@/test/required';

const started = (): TourState => required(tourReducer(undefined, { type: 'start', steps: ['settings', 'quick', 'history'] }), 'the tour started');
const startedOnPlayer = (): TourState => required(tourReducer(undefined, { type: 'start', steps: ['createPlayer', 'games'] }), 'the tour started');
/** The tour on the step after the one it shows. */
const goneOn = (state: TourState): TourState => required(tourReducer(state, { type: 'next', from: currentStep(state) }), 'the next step');
const ALICE = toPlayerId('alice');
const TRIAL = { gameId: toGameId('trial'), cast: { first: 'Alice', second: 'Bob', guest: 'Eve' } };

describe('tourReducer', () => {
  it('starts on the first step', () => {
    expect(currentStep(started())).toBe('settings');
  });

  it('starts again from the first step over a tour under way', () => {
    const second = goneOn(started());

    const restarted = tourReducer(second, { type: 'start', steps: ['settings', 'quick'] });

    expect(restarted).toEqual({ steps: ['settings', 'quick'], index: 0 });
  });

  it('goes through the steps in order and ends after the last', () => {
    const second = goneOn(started());
    const third = goneOn(second);

    expect([currentStep(second), currentStep(third)]).toEqual(['quick', 'history']);
    expect(tourReducer(third, { type: 'next', from: 'history' })).toBeUndefined();
  });

  it('stays on the step it reached when it is asked again to leave the one before', () => {
    const second = goneOn(started());

    expect(tourReducer(second, { type: 'next', from: 'settings' })).toBe(second);
  });

  it('is quit at any step', () => {
    expect(tourReducer(started(), { type: 'quit' })).toBeUndefined();
  });

  it('has nothing to go on to without a tour', () => {
    expect(tourReducer(undefined, { type: 'next', from: 'settings' })).toBeUndefined();
  });

  it('is no tour when started on no step', () => {
    expect(tourReducer(undefined, { type: 'start', steps: [] })).toBeUndefined();
  });

  it('goes on with the player it had created, and keeps them through the steps after', () => {
    const afterPlayer = required(tourReducer(startedOnPlayer(), { type: 'playerCreated', playerId: ALICE }), 'the step after the player');

    expect(currentStep(afterPlayer)).toBe('games');
    expect(afterPlayer.playerId).toBe(ALICE);
  });

  it('ends with the player created on the last step', () => {
    const onLast = required(tourReducer(undefined, { type: 'start', steps: ['history', 'createPlayer'] }), 'the tour started');
    const last = goneOn(onLast);

    expect(tourReducer(last, { type: 'playerCreated', playerId: ALICE })).toBeUndefined();
  });

  it('has no player until one is created', () => {
    expect(started().playerId).toBeUndefined();
  });

  it('keeps the name of its trial game through the steps', () => {
    const named = required(tourReducer(undefined, { type: 'start', steps: ['settings', 'quick'], gameName: 'Quick game' }), 'the tour started');

    expect(goneOn(named).gameName).toBe('Quick game');
  });

  it('holds the trial game made for the player it went on with', () => {
    const afterPlayer = required(tourReducer(startedOnPlayer(), { type: 'playerCreated', playerId: ALICE }), 'the step after the player');

    const trialled = tourReducer(afterPlayer, { type: 'trialMade', playerId: ALICE, trial: TRIAL });

    expect(trialled?.trial).toEqual(TRIAL);
  });

  it('ignores a trial game made for another player than the one of the tour, or for a tour quit meanwhile', () => {
    const afterPlayer = required(tourReducer(startedOnPlayer(), { type: 'playerCreated', playerId: ALICE }), 'the step after the player');

    expect(tourReducer(afterPlayer, { type: 'trialMade', playerId: toPlayerId('bob'), trial: TRIAL })).toBe(afterPlayer);
    expect(tourReducer(undefined, { type: 'trialMade', playerId: ALICE, trial: TRIAL })).toBeUndefined();
  });
});

describe('tourReducer, leaving the trial game', () => {
  /** A tour that has made its trial game, the only one that has something to leave. */
  const withTrial = (): TourState => ({ ...started(), playerId: ALICE, trial: TRIAL });

  it('leaves on its step, holding whether the player goes with the trial game', () => {
    const leaving = tourReducer(withTrial(), { type: 'leave', dropPlayer: true });

    expect(leaving).toMatchObject({ index: 0, leaving: { dropPlayer: true } });
  });

  it('keeps the first way out it was given: a Back pressed on the way home does not take the player back', () => {
    const leaving = tourReducer(withTrial(), { type: 'leave', dropPlayer: true });

    expect(tourReducer(leaving, { type: 'leave', dropPlayer: false })).toBe(leaving);
  });

  it('has nothing to leave before the trial game exists', () => {
    const state = started();

    expect(tourReducer(state, { type: 'leave', dropPlayer: true })).toBe(state);
  });

  it('has nothing to leave without a tour', () => {
    expect(tourReducer(undefined, { type: 'leave', dropPlayer: false })).toBeUndefined();
  });
});

describe('hasClosingButton', () => {
  it('is true on the last step, whose button ends the tour', () => {
    const last = goneOn(goneOn(started()));

    expect([hasClosingButton(started()), hasClosingButton(last)]).toEqual([false, true]);
  });

  it('is false on a last step whose button opens a screen', () => {
    const state: TourState = { steps: ['history', 'createPlayer'], index: 1 };

    expect(hasClosingButton(state)).toBe(false);
  });
});

describe('currentStep', () => {
  it('fails for a step out of range, which no reducer produces', () => {
    expect(() => currentStep({ steps: ['settings'], index: 3 })).toThrow('out of range');
  });
});
