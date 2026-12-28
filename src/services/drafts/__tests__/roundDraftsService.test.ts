import { beforeEach, describe, expect, it } from '@jest/globals';
import type { TestApp } from '@/test/testApp';
import { createTestApp } from '@/test/testApp';
import { toGameId, toParticipantId } from '@/domain/game/ids';

let app: TestApp;

beforeEach(() => {
  app = createTestApp();
});

describe('round drafts', () => {
  const [a, b, c] = [toParticipantId('a'), toParticipantId('b'), toParticipantId('c')];
  const game = toGameId('g1');
  const typed = { roundNumber: 2, editing: false, values: { [a]: '12', [b]: '0' }, entered: [a] };

  it('gives back the scores kept for a round until they are cleared', () => {
    app.services.roundDrafts.save(game, typed);

    expect(app.services.roundDrafts.load(game, [a, b], 2, false)).toEqual(typed);
    app.services.roundDrafts.clear(game);
    expect(app.services.roundDrafts.load(game, [a, b], 2, false)).toBeUndefined();
  });

  it('ignores scores kept for another round, or for a correction, and keeps them', () => {
    app.services.roundDrafts.save(game, typed);

    expect(app.services.roundDrafts.load(game, [a, b], 3, false)).toBeUndefined();
    expect(app.services.roundDrafts.load(game, [a, b], 2, true)).toBeUndefined();
    expect(app.services.roundDrafts.load(game, [a, b], 2, false)).toEqual(typed);
  });

  it('keeps the scores typed before a seat was added, the new seat starting at zero', () => {
    app.services.roundDrafts.save(game, typed);

    expect(app.services.roundDrafts.load(game, [a, b, c], 2, false)).toEqual({ ...typed, values: { ...typed.values, [c]: '0' } });
    expect(app.errorLog.entries).toEqual([]);
  });

  it('keeps the scores typed before a seat that was entered was removed', () => {
    app.services.roundDrafts.save(game, { ...typed, entered: [a, b] });

    expect(app.services.roundDrafts.load(game, [a], 2, false)).toEqual({ ...typed, values: { [a]: '12' }, entered: [a] });
    expect(app.errorLog.entries).toEqual([]);
  });

  it('drops damaged scores from storage and logs it once', () => {
    app.storage.set('round:g1', '{"values": [');

    expect(app.services.roundDrafts.load(game, [a, b], 2, false)).toBeUndefined();
    expect(app.services.roundDrafts.load(game, [a, b], 2, false)).toBeUndefined();

    expect(app.storage.values.has('round:g1')).toBe(false);
    expect(app.errorLog.entries).toEqual([
      expect.objectContaining({ error: expect.objectContaining({ message: 'Round draft round:g1 unreadable, dropped', cause: expect.any(Error) }) }),
    ]);
  });
});
