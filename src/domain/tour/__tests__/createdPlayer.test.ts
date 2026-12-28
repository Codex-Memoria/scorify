import { describe, expect, it } from '@jest/globals';
import { toPlayerId } from '@/domain/game/ids';
import type { Player } from '@/domain/game/types';
import { createdPlayerId } from '@/domain/tour/createdPlayer';

const aPlayer = (id: string): Player => ({ id: toPlayerId(id), name: id, avatar: 'superhero', createdAt: 0 });

describe('createdPlayerId', () => {
  it('names the player the registry gained', () => {
    expect(createdPlayerId([aPlayer('ana')], [aPlayer('ana'), aPlayer('ben')])).toBe('ben');
  });

  it('names no one when the registry gained none, a player renamed included', () => {
    const renamed: Player = { ...aPlayer('ana'), name: 'Anaïs' };

    expect(createdPlayerId([aPlayer('ana')], [renamed])).toBeUndefined();
  });

  it('names no one when a player was deleted', () => {
    expect(createdPlayerId([aPlayer('ana'), aPlayer('ben')], [aPlayer('ana')])).toBeUndefined();
  });
});
