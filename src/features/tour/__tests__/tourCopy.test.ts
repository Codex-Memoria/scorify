import { describe, expect, it } from '@jest/globals';
import type { TourStepId } from '@/domain/tour/tourSteps';
import { tourStepsFor } from '@/domain/tour/tourSteps';
import type { TourWords } from '@/features/tour/utils/tourCopy';
import { tourCopy, tourCounter } from '@/features/tour/utils/tourCopy';
import fr from '@/i18n/fr';

const WORDS: TourWords = { gameCount: 36, trial: { cast: { first: 'Alice', second: 'Bob', guest: 'Eve' }, playerName: 'Zoe' } };
const NO_TRIAL: TourWords = { gameCount: 36, trial: undefined };

describe('tourCopy', () => {
  it('has words for every step', () => {
    const steps: readonly TourStepId[] = ['declined', ...tourStepsFor({ hasRunningGame: true })];

    expect(steps.filter((step) => tourCopy(step, fr, WORDS).text === '')).toEqual([]);
  });

  it('fails for a bubble that quotes the trial game before the tour made it', () => {
    expect(() => tourCopy('allDone', fr, NO_TRIAL)).toThrow('before the tour made it');
  });
});

describe('tourCounter', () => {
  it('says the step out of the steps, and nothing for a lone bubble', () => {
    expect(tourCounter({ steps: ['settings', 'quick', 'history'], index: 1 }, fr)).toBe('2 sur 3');
    expect(tourCounter({ steps: ['declined'], index: 0 }, fr)).toBeUndefined();
  });
});
