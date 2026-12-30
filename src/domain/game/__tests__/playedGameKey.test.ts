import { describe, expect, it } from '@jest/globals';
import { toTemplateId } from '@/domain/game/ids';
import { isPlayedAmong } from '@/domain/game/playedGameKey';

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
