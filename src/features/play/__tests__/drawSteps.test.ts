import { describe, expect, it } from '@jest/globals';
import { drawSteps } from '@/features/play/utils/drawSteps';

describe('drawSteps', () => {
  it('laps the seats before stopping on the drawn one, slower and slower', () => {
    const steps = drawSteps(3, 1);
    expect(steps.map((s) => s.index)).toEqual([0, 1, 2, 0, 1, 2, 0, 1]);
    expect(steps[0]?.durationMs).toBe(70);
    expect(steps.at(-1)?.durationMs).toBe(320);
    const durations = steps.map((s) => s.durationMs);
    expect(durations).toEqual([...durations].sort((x, y) => x - y));
  });
});
