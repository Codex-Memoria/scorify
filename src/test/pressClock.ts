import { afterEach, beforeEach, jest } from '@jest/globals';

/**
 * Runs the tests of the calling file on Jest's fake clock, so the 130 ms userEvent waits on every
 * press pass at once. Only for files that press a lot: whole screens rendered on the fake clock
 * take longer than the waits it saves (screens-smoke takes 52 s on the fake clock, 6 s on the real one).
 */
export function pressOnFakeClock(): void {
  beforeEach(() => {
    jest.useFakeTimers();
  });
  afterEach(() => {
    jest.useRealTimers();
  });
}
