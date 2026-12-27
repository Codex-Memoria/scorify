import { beforeEach, describe, expect, it } from '@jest/globals';
import { toGameId, toParticipantId } from '@/domain/game/ids';
import type { TestApp } from '@/test/testApp';
import { createTestApp } from '@/test/testApp';

let app: TestApp;

beforeEach(() => {
  app = createTestApp();
});

describe('sheet drafts', () => {
  const [a, b] = [toParticipantId('a'), toParticipantId('b')];
  const game = toGameId('g1');
  const typed = { editing: false, texts: { [a]: { trees: '12', penalties: '' } } };

  it('gives back the boxes kept for a game until they are cleared', () => {
    app.services.sheetDrafts.save(game, typed);

    expect(app.services.sheetDrafts.load(game, [a, b], false)).toEqual(typed);
    app.services.sheetDrafts.clear(game);
    expect(app.services.sheetDrafts.load(game, [a, b], false)).toBeUndefined();
  });

  it('ignores a correction’s boxes when the sheet is entered, and drops those of a seat that left', () => {
    app.services.sheetDrafts.save(game, { editing: true, texts: { [a]: { trees: '1' }, [b]: { trees: '2' } } });

    expect(app.services.sheetDrafts.load(game, [a, b], false)).toBeUndefined();
    expect(app.services.sheetDrafts.load(game, [a], true)).toEqual({ editing: true, texts: { [a]: { trees: '1' } } });
  });

  it.each(['{"texts": {', '{"editing": false, "texts": {"a": {"trees": 3}}}'])('drops damaged boxes and logs it: %s', (stored) => {
    app.storage.set('sheet:g1', stored);

    expect(app.services.sheetDrafts.load(game, [a], false)).toBeUndefined();
    expect(app.storage.get('sheet:g1')).toBeNull();
    expect(app.errorLog.entries).toHaveLength(1);
  });
});
