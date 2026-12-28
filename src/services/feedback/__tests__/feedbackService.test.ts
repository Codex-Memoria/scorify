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

  it('waits for the app to be on the store', async () => {
    const app = appDueForReview();
    app.feedbackSetup.reviewPage = null;

    await app.services.feedback.requestDueReview();

    expect(app.feedback.reviews.requested).toBe(0);
  });

  it('waits for enough games', async () => {
    const app = appDueForReview();
    app.store.getState().hydrate({ players: [], templates: [], games: [] });

    await app.services.feedback.requestDueReview();

    expect(app.feedback.reviews.requested).toBe(0);
  });

  it('waits for the guided tour to end, whose trial game is among the games', async () => {
    const app = appDueForReview();
    app.services.tour.decline();

    await app.services.feedback.requestDueReview();

    expect(app.feedback.reviews.requested).toBe(0);
  });

  it('waits for another launch once an error was logged, even in a log emptied since', async () => {
    const app = appDueForReview();
    app.services.errors.record(new Error('boom'));
    app.services.errors.clear();

    await app.services.feedback.requestDueReview();

    expect(app.feedback.reviews.requested).toBe(0);
  });

  it('stays due on a phone that cannot show the review window', async () => {
    const app = appDueForReview();
    app.feedback.canRequestReview = async () => false;

    await app.services.feedback.requestDueReview();

    expect(app.feedback.reviews.requested).toBe(0);
    expect(app.storage.get('reviewRequest')).toBeNull();
  });

  it('stays due when the store refuses the request', async () => {
    const app = appDueForReview();
    app.feedback.requestReview = () => Promise.reject(new Error('store unavailable'));

    await expect(app.services.feedback.requestDueReview()).rejects.toThrow('store unavailable');

    expect(app.storage.get('reviewRequest')).toBeNull();
  });
});

describe('feedback service', () => {
  it('opens no mail while there is no support address', async () => {
    const app = createTestApp();

    expect(await app.services.feedback.send(idea)).toBe('noAddress');
    expect([app.services.feedback.supportEmail(), app.feedback.mails]).toEqual([null, []]);
  });

  it('mails the team at its address, and a bug report with the build it happened on', async () => {
    const app = createTestApp();
    app.feedbackSetup.supportEmail = 'team@scorify.test';

    expect(await app.services.feedback.send(idea)).toBe('opened');
    await app.services.feedback.send({ ...idea, kind: 'bug', subject: 'Bug' });

    expect(app.services.feedback.supportEmail()).toBe('team@scorify.test');
    expect(app.feedback.mails).toEqual([
      'mailto:team@scorify.test?subject=Idée&body=Bonjour\n\n',
      'mailto:team@scorify.test?subject=Bug&body=Bonjour\n\n\n---\nScorify 1.0.0\nandroid 34\nTheme: classic\nLanguage: fr',
    ]);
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

  it('says when no mail app took the message', async () => {
    const app = createTestApp();
    app.feedbackSetup.supportEmail = 'team@scorify.test';
    app.feedback.openMail = async () => 'noMailApp';

    expect(await app.services.feedback.send(idea)).toBe('noMailApp');
  });
});
