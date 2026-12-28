/**
 * The quick amounts under a score field whose − and + buttons already move by `step` (from
 * scoreStepOf): five and ten steps, so 5 and 10 for a step of 1, 500 and 1 000 for a step of 100.
 */
export function stepperQuickSteps(step: number): readonly [number, number] {
  return [step * 5, step * 10];
}

/** Whether the guidance writes the step ("par 100"): a step of 1 is what "whole numbers" already says. */
export function shouldNameStep(step: number): boolean {
  return step > 1;
}
