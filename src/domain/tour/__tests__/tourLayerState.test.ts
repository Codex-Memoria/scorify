import { describe, expect, it } from '@jest/globals';
import { tourLayerState } from '@/domain/tour/tourLayerState';

describe('tourLayerState', () => {
  it('shows the bubble on the screen of the step', () => {
    expect(tourLayerState('home', 'settings')).toBe('bubble');
    expect(tourLayerState('home', 'createPlayer')).toBe('bubble');
  });

  it('leaves free the screen the step’s button opens', () => {
    expect(tourLayerState('playerSheet', 'createPlayer')).toBe('free');
  });

  it('holds the bubble over the board of the trial game and leaves its round sheet free for the last round', () => {
    expect(tourLayerState('game', 'scoreTable')).toBe('bubble');
    expect(tourLayerState('game', 'lastRound')).toBe('bubble');
    expect(tourLayerState('roundSheet', 'lastRound')).toBe('free');
  });

  it('blocks the screens of the trial game while a step of another has its turn', () => {
    expect(tourLayerState('roundSheet', 'scoreChart')).toBe('blocked');
    expect(tourLayerState('game', 'result')).toBe('blocked');
    expect(tourLayerState('end', 'result')).toBe('bubble');
    expect(tourLayerState('home', 'scoreTable')).toBe('blocked');
  });

  it('blocks a screen the step has nothing to do with', () => {
    expect(tourLayerState('playerSheet', 'settings')).toBe('blocked');
  });

  it('blocks a screen the tour has no name for, such as the settings or another tab', () => {
    expect(tourLayerState(undefined, 'settings')).toBe('blocked');
    expect(tourLayerState(undefined, 'createPlayer')).toBe('blocked');
  });
});
