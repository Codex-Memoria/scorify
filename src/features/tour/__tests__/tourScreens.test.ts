import { describe, expect, it } from '@jest/globals';
import { toGameId } from '@/domain/game/ids';
import { hrefOf, tourScreenOf } from '@/features/tour/utils/tourScreens';

describe('tourScreenOf', () => {
  it('knows the home by its tab group, which its index route adds nothing to', () => {
    expect(tourScreenOf(['(tabs)'])).toBe('home');
  });

  it('knows the player sheet, a screen of the root stack', () => {
    expect(tourScreenOf(['players', 'edit'])).toBe('playerSheet');
  });

  it('knows the board of a game, its round sheet and its end screen by their routes', () => {
    expect(tourScreenOf(['game', '[id]'])).toBe('game');
    expect(tourScreenOf(['game', '[id]', 'round'])).toBe('roundSheet');
    expect(tourScreenOf(['game', '[id]', 'end'])).toBe('end');
  });

  it('knows no other screen: another tab, another sheet of a game, the settings, or none', () => {
    expect(tourScreenOf(['(tabs)', 'players'])).toBeUndefined();
    expect(tourScreenOf(['game', '[id]', 'tarot'])).toBeUndefined();
    expect(tourScreenOf(['settings'])).toBeUndefined();
    expect(tourScreenOf([])).toBeUndefined();
  });
});

describe('hrefOf', () => {
  it('gives the address that opens a screen', () => {
    expect(hrefOf('playerSheet')).toBe('/players/edit');
  });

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
