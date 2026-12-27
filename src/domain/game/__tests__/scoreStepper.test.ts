import { describe, expect, it } from '@jest/globals';
import { shouldNameStep, stepperQuickSteps } from '@/domain/game/scoreStepper';

describe('stepperQuickSteps', () => {
  it('offers five and ten steps, the step itself being on the − and + buttons', () => {
    expect(stepperQuickSteps(1)).toEqual([5, 10]);
    expect(stepperQuickSteps(100)).toEqual([500, 1000]);
  });
});

describe('shouldNameStep', () => {
  it('writes a step larger than 1', () => {
    expect(shouldNameStep(100)).toBe(true);
    expect(shouldNameStep(5)).toBe(true);
  });

  it('keeps quiet about a step of 1, which whole numbers already say', () => {
    expect(shouldNameStep(1)).toBe(false);
  });
});
