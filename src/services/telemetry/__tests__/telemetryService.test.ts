import { beforeEach, describe, expect, it } from '@jest/globals';
import { CONSENT_QUESTION, SEND_ERRORS, SEND_USAGE } from '@/domain/preferences';
import { QUICK_RULES } from '@/domain/game/scoring';
import { seatIdsOf } from '@/test/seats';
import type { TestApp } from '@/test/testApp';
import { createTestApp } from '@/test/testApp';

let app: TestApp;

const stored = () => [CONSENT_QUESTION, SEND_ERRORS, SEND_USAGE].map(({ key }) => app.storage.get(key));

beforeEach(() => {
  app = createTestApp();
});

describe('the telemetry service', () => {
  it('offers nothing until there is a server to send to', () => {
    expect(app.services.telemetry.isOffered()).toBe(false);

    app.telemetrySetup.url = 'https://telemetry.test';

    expect(app.services.telemetry.isOffered()).toBe(true);
  });

  it.each([
    ['a yes', true, 'on'],
    ['a no', false, 'off'],
  ])('keeps %s for both purposes, and that the question was answered', (_answer, isAccepted, value) => {
    app.services.telemetry.answer(isAccepted);

    expect(stored()).toEqual(['done', value, value]);
  });

  it('allows one purpose without the other, which also answers the question', () => {
    app.services.telemetry.allow('errors', true);

    expect(stored()).toEqual(['done', 'on', null]);
  });

  it('stops one purpose and leaves the other as it was', () => {
    app.services.telemetry.answer(true);

    app.services.telemetry.allow('usage', false);

    expect(stored()).toEqual(['done', 'on', 'off']);
  });

  it('says the answer was noted until the note is closed', () => {
    app.services.telemetry.answer(false);
    expect(app.store.getState().isConsentNoted).toBe(true);

    app.services.telemetry.closeNote();

    expect(app.store.getState().isConsentNoted).toBe(false);
  });

  it('sends the errors, the usage and the messages to the site of its environment', async () => {
    Object.assign(app.telemetrySetup, { url: 'https://telemetry.test', siteId: '2' });
    app.services.telemetry.answer(true);

    app.errorLog.record('error', new Error('boom'));
    await app.services.feedback.sendMessage({ kind: 'idea', text: 'A night mode', theme: 'classic', locale: 'en' });

    expect(app.transport.posts.map(({ url, body }) => [url, body.site_id])).toEqual([
      ['https://telemetry.test/usage', '2'],
      ['https://telemetry.test/errors', '2'],
      ['https://telemetry.test/messages', '2'],
    ]);
  });

  it('lets out no name and no score, whatever happens in a game', async () => {
    app.telemetrySetup.url = 'https://telemetry.test';
    await app.services.app.start();
    app.services.telemetry.answer(true);
    const zelda = await app.services.players.save({ name: 'Zelda-Name', avatar: 'superhero' });
    const game = await app.services.games.start({
      templateId: null,
      name: 'Game-Name',
      rules: QUICK_RULES,
      participants: [
        { playerId: zelda.id, color: 0 },
        { guestName: 'Guest-Name', color: 1 },
      ],
    });
    const [a, b] = seatIdsOf(game, 2);
    await app.services.games.submitRound(game.id, { [a]: 731_731, [b]: 842_842 });
    await app.services.games.finish(game.id);
    await app.services.backup.restore(app.services.backup.create(), 'replace');
    // Refusals and failures, logged the way a screen does.
    for (const failing of [
      () => app.services.players.save({ name: 'Zelda-Name', avatar: 'alien' }),
      () => app.services.games.addSeat(game.id, { guestName: 'Late-Name' }),
      () => app.services.games.reorderParticipants(game.id, [a]),
    ]) {
      await failing().catch((error: unknown) => app.services.errors.record(error));
    }

    const sent = JSON.stringify(app.transport.posts);
    expect(app.transport.posts.filter(({ url }) => url.endsWith('/errors'))).toHaveLength(3);
    expect(['-Name', '731731', '842842'].filter((secret) => sent.includes(secret))).toEqual([]);
  });
});
