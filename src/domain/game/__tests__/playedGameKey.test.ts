import { describe, expect, it } from '@jest/globals';
import { toTemplateId } from '@/domain/game/ids';
import { isPlayedAmong, playedGameKey } from '@/domain/game/playedGameKey';

const handMade = (name: string) => ({ templateId: toTemplateId('t1'), name });
const quick = (name: string) => ({ templateId: null, name });

describe('playedGameKey', () => {
  it('tells two games of the same catalogue entry as one, whatever their names', () => {
    expect(playedGameKey({ templateId: toTemplateId('t1'), catalogId: 'belote', name: 'Belote' })).toBe(
      playedGameKey({ templateId: toTemplateId('t2'), catalogId: 'belote', name: 'Belote coinchée' })
    );
  });

  it('tells games of two catalogue entries apart under the same name', () => {
    expect(playedGameKey({ templateId: toTemplateId('t1'), catalogId: 'belote', name: 'Cartes' })).not.toBe(
      playedGameKey({ templateId: toTemplateId('t1'), catalogId: 'coinche', name: 'Cartes' })
    );
  });

  it('tells two games without a catalogue entry by their names', () => {
    expect(playedGameKey(handMade('Belote'))).toBe(playedGameKey(handMade('Belote')));
    expect(playedGameKey(handMade('Belote'))).not.toBe(playedGameKey(handMade('belote')));
  });

  it('tells quick games as one, whatever the language they were named in', () => {
    expect(playedGameKey(quick('Partie rapide'))).toBe(playedGameKey(quick('Quick game')));
  });

  it('never takes a quick game for a saved game named like it', () => {
    expect(playedGameKey(quick('Quick game'))).not.toBe(playedGameKey(handMade('Quick game')));
    expect(playedGameKey(quick('quick'))).not.toBe(playedGameKey(handMade('quick')));
  });

  it('never takes a game without a catalogue entry for one with an entry, whatever its name', () => {
    const entry = { templateId: toTemplateId('t1'), catalogId: 'belote', name: 'Belote' };

    expect(playedGameKey(handMade('belote'))).not.toBe(playedGameKey(entry));
    expect(playedGameKey(handMade('Belote'))).not.toBe(playedGameKey(entry));
    expect(playedGameKey(handMade('catalog:belote'))).not.toBe(playedGameKey(entry));
  });
});

describe('isPlayedAmong', () => {
  const skyjo = { templateId: toTemplateId('t1'), name: 'Skyjo' };
  const uno = { templateId: toTemplateId('t2'), name: 'Uno' };

  it('finds a game of the same game, and no other', () => {
    expect(isPlayedAmong([uno, skyjo], skyjo)).toBe(true);
    expect(isPlayedAmong([uno], skyjo)).toBe(false);
  });

  it('finds a game under the name its template had then', () => {
    expect(isPlayedAmong([skyjo], { ...skyjo, name: 'Skyjo du dimanche' })).toBe(true);
  });
});
