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

  it.each([
    ['hours and minutes from 1 h', 3 * 60 + 5, '3 h 05', 'Partie en cours depuis 3 heures et 5 minutes'],
    ['whole hours without minutes', 2 * 60, '2 h 00', 'Partie en cours depuis 2 heures'],
    ['days and hours from 24 h', 7 * 24 * 60 + 19 * 60 + 40, '7 j 19 h', 'Partie en cours depuis 7 jours et 19 heures'],
    ['whole days without hours', 30 * 24 * 60, '30 j 0 h', 'Partie en cours depuis 30 jours'],
  ])('reads %s, and says it in words', async (_tier, minutes, text, name) => {
    await renderApp(<ElapsedChip startedAt={testApp().clock.nowMs - minutes * MINUTE_MS} />);

    expect(screen.getByText(text)).toBeTruthy();
    expect(screen.getByRole('timer', { name })).toBeTruthy();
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
