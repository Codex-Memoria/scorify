import { beforeEach, describe, expect, it } from '@jest/globals';
import type { TestApp } from '@/test/testApp';
import { createTestApp } from '@/test/testApp';
import { toGameId, toParticipantId } from '@/domain/game/ids';

let app: TestApp;

beforeEach(() => {
  app = createTestApp();
});

describe('point drafts', () => {
  const [a, b] = [toParticipantId('a'), toParticipantId('b')];
  const game = toGameId('g1');

  it('gives back the presses waiting in a game until they are cleared', () => {
    app.services.pointDrafts.save(game, { seat: b, presses: -2 });

    expect(app.services.pointDrafts.load(game, [a, b])).toEqual({ seat: b, presses: -2 });
    app.services.pointDrafts.clear(game);
    expect(app.services.pointDrafts.load(game, [a, b])).toBeUndefined();
  });

  it.each([
    ['a damaged record', '{"seat": '],
    ['a part of a press', '{"seat": "a", "presses": 1.5}'],
    ['a seat the game does not have', '{"seat": "z", "presses": 1}'],
  ])('drops %s from storage and logs it', (_case, raw) => {
    app.storage.set('points:g1', raw);

    expect(app.services.pointDrafts.load(game, [a, b])).toBeUndefined();

    expect(app.storage.values.has('points:g1')).toBe(false);
    expect(app.errorLog.entries).toEqual([
      expect.objectContaining({ error: expect.objectContaining({ message: 'Waiting points points:g1 unreadable, dropped' }) }),
    ]);
  });
});
