import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { textScaleOf } from '@/ui/layout/useTextScale';

afterEach(() => {
  jest.restoreAllMocks();
});

describe('textScaleOf', () => {
  it('steps up as the usable width falls under 320 then 240 dp (decision 0014)', () => {
    expect([textScaleOf(360, 1), textScaleOf(360, 1.3), textScaleOf(360, 1.5), textScaleOf(360, 1.6), textScaleOf(360, 2)]).toEqual([
      'regular',
      'large',
      'large',
      'largest',
      'largest',
    ]);
  });
});
