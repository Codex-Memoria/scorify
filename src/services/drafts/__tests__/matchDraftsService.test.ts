import { beforeEach, describe, expect, it } from '@jest/globals';
import type { TestApp } from '@/test/testApp';
import { createTestApp } from '@/test/testApp';
import { toGameId, toParticipantId } from '@/domain/game/ids';

let app: TestApp;

beforeEach(() => {
  app = createTestApp();
});

describe('match drafts', () => {
  const [a, b] = [toParticipantId('a'), toParticipantId('b')];

  it('gives back the draft kept for a game until it is cleared', () => {
    app.services.matchDrafts.save(toGameId('g1'), { points: [a, b, a], length: 10 });

    expect(app.services.matchDrafts.load(toGameId('g1'), [a, b])).toEqual({ points: ['a', 'b', 'a'], length: 10 });
    app.services.matchDrafts.clear(toGameId('g1'));
    expect(app.services.matchDrafts.load(toGameId('g1'), [a, b])).toBeUndefined();
  });

  it('gives back a baby-foot draft with its demis and gamelles', () => {
    const events = [
      { kind: 'demi', side: a },
      { kind: 'gamelle', side: b },
    ] as const;
    app.services.matchDrafts.save(toGameId('g1'), { events, length: 10 });

    expect(app.services.matchDrafts.loadBabyfoot(toGameId('g1'), [a, b])).toEqual({ events, length: 10 });
  });

  it('drops a damaged draft from storage and logs it once', () => {
    app.storage.set('match:g1', '{"points": [');

    expect(app.services.matchDrafts.load(toGameId('g1'), [a, b])).toBeUndefined();
    expect(app.services.matchDrafts.load(toGameId('g1'), [a, b])).toBeUndefined();

    expect(app.storage.values.has('match:g1')).toBe(false);
    expect(app.errorLog.entries).toEqual([
      expect.objectContaining({ error: expect.objectContaining({ message: 'Match draft match:g1 unreadable, dropped', cause: expect.any(Error) }) }),
    ]);
  });
});
