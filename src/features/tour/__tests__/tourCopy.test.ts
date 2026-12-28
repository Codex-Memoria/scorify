import { describe, expect, it } from '@jest/globals';
import type { TourStepId } from '@/domain/tour/tourSteps';
import { tourStepsFor } from '@/domain/tour/tourSteps';
import type { TourWords } from '@/features/tour/utils/tourCopy';
import { tourButtonLabel, tourCopy, tourCounter, tourDropLabel } from '@/features/tour/utils/tourCopy';
import fr from '@/i18n/fr';

const WORDS: TourWords = { gameCount: 36, trial: { cast: { first: 'Alice', second: 'Bob', guest: 'Eve' }, playerName: 'Zoe' } };
const NO_TRIAL: TourWords = { gameCount: 36, trial: undefined };

describe('tourCopy', () => {
  it('names each bubble of the home by what it points at on screen', () => {
    const steps = tourStepsFor({ hasRunningGame: true }).slice(0, 7);

    const titles = steps.map((step) => tourCopy(step, fr, WORDS).title);

    expect(titles).toEqual([fr.home.settings, fr.home.fromGame, fr.home.quick, fr.home.running, fr.tabs.players, fr.tabs.games, fr.tabs.history]);
  });

  it('titles the step that has the player created by its own title, the tab it points at having been named by the step before', () => {
    expect(tourCopy('createPlayer', fr, WORDS).title).toBe(fr.tour.playerTitle);
  });

  it('titles the steps of the trial game by their own titles', () => {
    const steps: readonly TourStepId[] = ['scoreTable', 'scoreChart', 'lastRound', 'result', 'allDone'];

    expect(steps.map((step) => tourCopy(step, fr, WORDS).title)).toEqual([
      fr.tour.scoreTableTitle,
      fr.tour.scoreChartTitle,
      fr.tour.lastRoundTitle,
      fr.tour.resultTitle,
      fr.tour.allDoneTitle,
    ]);
  });

  it('counts the games of the start tile in its text', () => {
    expect(tourCopy('fromGame', fr, WORDS).text).toContain('36');
  });

  it('tells the refusal where the tour waits, by the names the settings carry on screen', () => {
    const { title, text } = tourCopy('declined', fr, WORDS);

    expect(title).toBe(fr.tour.declinedTitle);
    expect(text).toContain(`${fr.home.settings} › ${fr.feedback.section}`);
  });

  it('quotes the names the trial game gave to its seats and the user’s player in the last bubble', () => {
    const { text } = tourCopy('allDone', fr, { ...WORDS, trial: { cast: { first: 'Carol', second: 'Dave', guest: 'Frank' }, playerName: 'Alice' } });

    expect(text).toContain('Carol, Dave et Frank');
    expect(text).toContain('Garde Alice');
  });

  it('has words for every step', () => {
    const steps: readonly TourStepId[] = ['declined', ...tourStepsFor({ hasRunningGame: true })];

    expect(steps.filter((step) => tourCopy(step, fr, WORDS).text === '')).toEqual([]);
  });

  it('fails for a bubble that quotes the trial game before the tour made it', () => {
    expect(() => tourCopy('allDone', fr, NO_TRIAL)).toThrow('before the tour made it');
  });
});

describe('tourButtonLabel', () => {
  it('says « Next » on a step with no action of its own, and a lone bubble says OK', () => {
    const steps = ['settings', 'quick', 'history'] as const;

    expect([0, 1, 2].map((index) => tourButtonLabel({ steps, index }, fr, WORDS))).toEqual([fr.tour.next, fr.tour.next, fr.tour.next]);
    expect(tourButtonLabel({ steps: ['declined'], index: 0 }, fr, WORDS)).toBe(fr.common.ok);
  });

  it('names the action of a step that opens a screen, even last, where « Got it » would not be true', () => {
    const steps = ['history', 'createPlayer', 'scoreTable', 'lastRound'] as const;

    expect([1, 3].map((index) => tourButtonLabel({ steps, index }, fr, WORDS))).toEqual([fr.tour.playerButton, fr.tour.lastRoundButton]);
  });

  it('offers to keep the user’s player on the last bubble, by name, and the other choice drops it', () => {
    const state = { steps: ['result', 'allDone'] as const, index: 1 };

    expect(tourButtonLabel(state, fr, WORDS)).toBe('Garder Zoe');
    expect(tourDropLabel(fr, WORDS)).toBe('Ne pas garder Zoe');
  });
});

describe('tourCounter', () => {
  it('says the step out of the steps, and nothing for a lone bubble', () => {
    expect(tourCounter({ steps: ['settings', 'quick', 'history'], index: 1 }, fr)).toBe('2 sur 3');
    expect(tourCounter({ steps: ['declined'], index: 0 }, fr)).toBeUndefined();
  });
});
