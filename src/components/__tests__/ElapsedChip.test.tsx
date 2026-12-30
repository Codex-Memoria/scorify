import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, screen } from '@testing-library/react-native';
import { ElapsedChip } from '@/components/ElapsedChip';
import { renderApp } from '@/test/render';
import { resetApp, testApp } from '@/test/testApp';

const MINUTE_MS = 60_000;

beforeEach(() => {
  jest.useFakeTimers();
  resetApp();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('ElapsedChip', () => {
  it('says how long the game has been running, as a timer', async () => {
    const startedAt = testApp().clock.nowMs - 47 * MINUTE_MS;
    await renderApp(<ElapsedChip startedAt={startedAt} />);

    expect(screen.getByText('47 min')).toBeTruthy();
    expect(screen.getByRole('timer', { name: 'Partie en cours depuis 47 minutes' })).toBeTruthy();
  });

  it('moves on every minute without a new focus', async () => {
    const startedAt = testApp().clock.nowMs;
    await renderApp(<ElapsedChip startedAt={startedAt} />);
    expect(screen.getByText('0 min')).toBeTruthy();

    testApp().clock.nowMs += 3 * MINUTE_MS;
    await act(() => jest.advanceTimersByTimeAsync(MINUTE_MS));

    expect(screen.getByText('3 min')).toBeTruthy();
  });
});
