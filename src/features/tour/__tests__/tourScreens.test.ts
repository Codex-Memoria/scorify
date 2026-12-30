import { describe, expect, it } from '@jest/globals';
import { toGameId } from '@/domain/game/ids';
import { hrefOf } from '@/features/tour/utils/tourScreens';

describe('hrefOf', () => {
  it('addresses the screens of the trial game by its id', () => {
    const id = toGameId('trial');

    expect(hrefOf('game', id)).toEqual({ pathname: '/game/[id]', params: { id } });
    expect(hrefOf('roundSheet', id)).toEqual({ pathname: '/game/[id]/round', params: { id } });
    expect(hrefOf('end', id)).toEqual({ pathname: '/game/[id]/end', params: { id } });
  });

  it('fails to address a screen of the trial game before the tour made it', () => {
    expect(() => hrefOf('game')).toThrow('before it made one');
  });
});
