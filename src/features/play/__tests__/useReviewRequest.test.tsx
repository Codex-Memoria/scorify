import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { finishGame } from '@/domain/game/lifecycle';
import { useReviewRequest } from '@/features/play/hooks/useReviewRequest';
import { aGame } from '@/test/aGame';
import { TestProviders } from '@/test/render';
import { resetRouter, setSegments } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';

const HOME = ['(tabs)'];
const END = ['game', '[id]', 'end'];
const DAY_MS = 86_400_000;

/** Goes through the screens one after the other, from the first, with the review due. */
async function walkThrough([first, ...next]: readonly [readonly string[], ...(readonly string[])[]]): Promise<void> {
  setSegments(first);
  await renderHook(() => useReviewRequest(), { wrapper: TestProviders });
  for (const screen of next) await act(async () => setSegments(screen));
}

beforeEach(() => {
  resetRouter();
  const app = resetApp();
  app.feedbackSetup.reviewPage = 'https://store.test/scorify';
  const games = [0, 0, 0, 0, DAY_MS].map((endedAtMs) => finishGame(aGame({ rounds: [{ a: 1, b: 2, c: 3 }] }), 'manual', endedAtMs));
  app.store.getState().hydrate({ players: [], templates: [], games });
});

describe('useReviewRequest', () => {
  it('requests the review as the home comes back from an end screen', async () => {
    await walkThrough([HOME, END, HOME]);

    expect(testApp().feedback.reviews.requested).toBe(1);
  });

  it.each([
    ['at launch', [HOME]],
    ['on the end screen', [HOME, END]],
    ['before a rematch', [HOME, END, ['game', 'new']]],
    ['when the home comes back from another screen', [HOME, END, ['settings'], HOME]],
  ] as const)('requests nothing %s', async (_moment, screens) => {
    await walkThrough(screens);

    expect(testApp().feedback.reviews.requested).toBe(0);
  });

  it('logs a request the store refuses', async () => {
    testApp().feedback.requestReview = () => Promise.reject(new Error('store unavailable'));

    await walkThrough([HOME, END, HOME]);

    await waitFor(() => expect(testApp().errorLog.count()).toBe(1));
  });
});
