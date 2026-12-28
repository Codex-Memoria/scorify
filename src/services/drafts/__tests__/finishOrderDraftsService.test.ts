import { beforeEach, describe, expect, it } from '@jest/globals';
import type { TestApp } from '@/test/testApp';
import { createTestApp } from '@/test/testApp';
import { toGameId, toParticipantId } from '@/domain/game/ids';

let app: TestApp;

beforeEach(() => {
  app = createTestApp();
});

describe('finish order drafts', () => {
  const [a, b, c] = [toParticipantId('a'), toParticipantId('b'), toParticipantId('c')];

  it('gives back the order kept for a game until it is cleared', () => {
    app.services.finishOrderDrafts.save(toGameId('g1'), [[b], [a, c]]);

    expect(app.services.finishOrderDrafts.load(toGameId('g1'), [a, b, c])).toEqual([['b'], ['a', 'c']]);
    app.services.finishOrderDrafts.clear(toGameId('g1'));
    expect(app.services.finishOrderDrafts.load(toGameId('g1'), [a, b, c])).toBeUndefined();
  });

  it('drops a damaged order from storage and logs it once', () => {
    app.storage.set('order:g1', '{"order": [');

    expect(app.services.finishOrderDrafts.load(toGameId('g1'), [a, b])).toBeUndefined();
    expect(app.services.finishOrderDrafts.load(toGameId('g1'), [a, b])).toBeUndefined();

    expect(app.storage.values.has('order:g1')).toBe(false);
    expect(app.errorLog.entries).toEqual([
      expect.objectContaining({ error: expect.objectContaining({ message: 'Finish order order:g1 unreadable, dropped', cause: expect.any(Error) }) }),
    ]);
  });

  it('drops an order that places a seat the game does not have', () => {
    app.services.finishOrderDrafts.save(toGameId('g1'), [[a], [c]]);

    expect(app.services.finishOrderDrafts.load(toGameId('g1'), [a, b])).toBeUndefined();
    expect(app.storage.values.has('order:g1')).toBe(false);
  });
});
