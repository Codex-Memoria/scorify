import { describe, expect, it } from '@jest/globals';
import type { TourState } from '@/domain/tour/tourState';
import { currentStep, hasClosingButton, tourReducer } from '@/domain/tour/tourState';
import { required } from '@/test/required';

const started = (): TourState => required(tourReducer(undefined, { type: 'start', steps: ['settings', 'quick', 'history'] }), 'the tour started');
/** The tour on the step after the one it shows. */
const goneOn = (state: TourState): TourState => required(tourReducer(state, { type: 'next', from: currentStep(state) }), 'the next step');

describe('tourReducer', () => {
  it('has nothing to go on to without a tour', () => {
    expect(tourReducer(undefined, { type: 'next', from: 'settings' })).toBeUndefined();
  });

  it('is no tour when started on no step', () => {
    expect(tourReducer(undefined, { type: 'start', steps: [] })).toBeUndefined();
  });
});

describe('tourReducer, leaving the trial game', () => {
  it('has nothing to leave without a tour', () => {
    expect(tourReducer(undefined, { type: 'leave', dropPlayer: false })).toBeUndefined();
  });
});

describe('hasClosingButton', () => {
  it('is true on the last step, whose button ends the tour', () => {
    const last = goneOn(goneOn(started()));

    expect([hasClosingButton(started()), hasClosingButton(last)]).toEqual([false, true]);
  });
});

describe('currentStep', () => {
  it('fails for a step out of range, which no reducer produces', () => {
    expect(() => currentStep({ steps: ['settings'], index: 3 })).toThrow('out of range');
  });
});
