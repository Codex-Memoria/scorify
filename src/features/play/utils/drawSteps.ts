/** One step of the draw animation: the highlighted seat and how long it stays lit. */
export interface DrawStep {
  readonly index: number;
  readonly durationMs: number;
}

const FIRST_STEP_MS = 70;
const LAST_STEP_MS = 320;
const LAPS = 2;

/**
 * The highlight laps the seats LAPS times, then stops on the drawn one, slowing down as it goes so
 * the end reads as a wheel coming to rest.
 */
export function drawSteps(count: number, drawn: number): DrawStep[] {
  const total = LAPS * count + drawn + 1;
  return Array.from({ length: total }, (_, i) => ({
    index: i % count,
    durationMs: Math.round(FIRST_STEP_MS + (LAST_STEP_MS - FIRST_STEP_MS) * (i / Math.max(1, total - 1)) ** 2),
  }));
}
