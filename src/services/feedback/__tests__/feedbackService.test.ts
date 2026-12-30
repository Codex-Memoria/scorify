import { describe, expect, it } from '@jest/globals';
import { finishGame } from '@/domain/game/lifecycle';
import { aGame } from '@/test/aGame';
import type { TestApp } from '@/test/testApp';
import { createTestApp } from '@/test/testApp';

const idea = { kind: 'idea', subject: 'Idée', intro: 'Bonjour', theme: 'classic', locale: 'fr' } as const;

const REVIEW_PAGE = 'https://store.test/scorify';
const DAY_MS = 86_400_000;

/** A test app on the store, whose player ended five games over two days: its review is due. */
function appDueForReview(): TestApp {
  const app = createTestApp();
  app.feedbackSetup.reviewPage = REVIEW_PAGE;
  const games = [0, 0, 0, 0, DAY_MS].map((laterMs) => finishGame(aGame({ rounds: [{ a: 1, b: 2, c: 3 }] }), 'manual', app.clock.nowMs + laterMs));
  app.store.getState().hydrate({ players: [], templates: [], games });

  return app;
}

describe('the store review', () => {
  it('is requested once it is due, and never again', async () => {
    const app = appDueForReview();

    await app.services.feedback.requestDueReview();
    await app.services.feedback.requestDueReview();

    expect(app.feedback.reviews.requested).toBe(1);
    expect(app.storage.get('reviewRequest')).toBe('done');
  });

  it('waits for the guided tour to end, whose trial game is among the games', async () => {
    const app = appDueForReview();
    app.services.tour.decline();

    await app.services.feedback.requestDueReview();

    expect(app.feedback.reviews.requested).toBe(0);
  });
});

describe('feedback service', () => {
  it('opens no mail while there is no support address', async () => {
    const app = createTestApp();

    expect(await app.services.feedback.send(idea)).toBe('noAddress');
    expect([app.services.feedback.supportEmail(), app.feedback.mails]).toEqual([null, []]);
  });

  it('takes messages only once there is a server, each sent under an id of its own', async () => {
    const app = createTestApp();
    const message = { kind: 'idea', text: 'Un mode nuit', theme: 'classic', locale: 'fr' } as const;

    expect([app.services.feedback.takesMessages(), await app.services.feedback.sendMessage(message)]).toEqual([false, 'notTaken']);
    app.telemetrySetup.url = 'https://telemetry.test';
    expect(app.services.feedback.takesMessages()).toBe(true);
    await app.services.feedback.sendMessage(message);
    await app.services.feedback.sendMessage(message);

    const [first, second] = app.transport.posts;
    expect(first?.url).toBe('https://telemetry.test/messages');
    expect(first?.body.anonymous_id).not.toBe(second?.body.anonymous_id);
  });
});
