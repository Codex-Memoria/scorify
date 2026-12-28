import { describe, expect, it } from '@jest/globals';
import { DECLINED_STEPS, isTrialStep, opensOf, screenOf, targetOf, tourStepsFor, viewOf } from '@/domain/tour/tourSteps';

describe('tourStepsFor', () => {
  it('walks the home from its top to the tabs, has the player created, then goes through the trial game', () => {
    expect(tourStepsFor({ hasRunningGame: false })).toEqual([
      'settings',
      'fromGame',
      'quick',
      'players',
      'games',
      'history',
      'createPlayer',
      'scoreTable',
      'scoreChart',
      'lastRound',
      'result',
      'allDone',
    ]);
  });

  it('always ends on the last choice, whose own buttons close the tour: no step needs a « Got it »', () => {
    expect([false, true].map((hasRunningGame) => tourStepsFor({ hasRunningGame }).at(-1))).toEqual(['allDone', 'allDone']);
  });

  it('adds the game in progress after the start tiles while the home shows one', () => {
    expect(tourStepsFor({ hasRunningGame: true }).slice(0, 5)).toEqual(['settings', 'fromGame', 'quick', 'running', 'players']);
  });
});

describe('targetOf', () => {
  it('points the refusal bubble at the settings button, where the tour waits', () => {
    expect(DECLINED_STEPS).toEqual(['declined']);
    expect(targetOf('declined')).toBe('home.settings');
  });

  it('points each step of the tour at an element of its own, but the step that opens the player sheet, which points at the tab of the players, and the two of the end screen, which point at its ranking', () => {
    const steps = tourStepsFor({ hasRunningGame: true }).filter((step) => step !== 'createPlayer' && step !== 'allDone');

    expect(new Set(steps.map(targetOf)).size).toBe(steps.length);
    expect(targetOf('createPlayer')).toBe(targetOf('players'));
    expect(targetOf('allDone')).toBe(targetOf('result'));
  });
});

describe('screenOf', () => {
  it('shows the steps of the home on the home, then the trial game on its board and its end screen', () => {
    const steps = tourStepsFor({ hasRunningGame: true });

    expect(steps.map(screenOf)).toEqual([...Array<string>(8).fill('home'), 'game', 'game', 'game', 'end', 'end']);
    expect(DECLINED_STEPS.map(screenOf)).toEqual(['home']);
  });
});

describe('opensOf', () => {
  it('opens the player sheet from the step that has the player created, and the entry of the last round from the step that has it entered, and no other', () => {
    const steps = [...DECLINED_STEPS, ...tourStepsFor({ hasRunningGame: true })];

    expect(steps.filter((step) => opensOf(step) !== undefined)).toEqual(['createPlayer', 'lastRound']);
    expect([opensOf('createPlayer'), opensOf('lastRound')]).toEqual(['playerSheet', 'roundSheet']);
  });
});

describe('viewOf', () => {
  it('shows the table under the table and the last round, and the chart under the chart', () => {
    expect([viewOf('scoreTable'), viewOf('scoreChart'), viewOf('lastRound')]).toEqual(['table', 'chart', 'table']);
  });

  it('leaves the board alone for every other step', () => {
    const others = tourStepsFor({ hasRunningGame: true }).filter((step) => !['scoreTable', 'scoreChart', 'lastRound'].includes(step));

    expect(others.filter((step) => viewOf(step) !== undefined)).toEqual([]);
  });
});

describe('isTrialStep', () => {
  it('is true for the steps on the trial game, and false for those on the home', () => {
    const steps = tourStepsFor({ hasRunningGame: true });

    expect(steps.filter(isTrialStep)).toEqual(['scoreTable', 'scoreChart', 'lastRound', 'result', 'allDone']);
  });
});
