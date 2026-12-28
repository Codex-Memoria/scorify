import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import { molkkyStanding, molkkyThrowOutcome } from '@/domain/rulesets/molkky/molkkyStatus';

const [ana, ben, cleo] = [toParticipantId('ana'), toParticipantId('ben'), toParticipantId('cleo')];

describe('molkkyThrowOutcome', () => {
  it('waits for a pin, then wins at exactly the target, goes over it or falls short', () => {
    expect(molkkyThrowOutcome({ before: 40, points: 0, pinsDown: 0, target: 50 })).toBe('none');
    expect(molkkyThrowOutcome({ before: 40, points: 10, pinsDown: 1, target: 50 })).toBe('win');
    expect(molkkyThrowOutcome({ before: 45, points: 12, pinsDown: 1, target: 50 })).toBe('over');
    expect(molkkyThrowOutcome({ before: 10, points: 5, pinsDown: 5, target: 50 })).toBe('short');
    expect(molkkyThrowOutcome({ before: 25, points: 5, pinsDown: 1, target: 30 })).toBe('win');
  });
});

describe('molkkyStanding', () => {
  const state = { scores: {}, misses: {}, out: [cleo], turnId: ana, turnsEach: 0 };

  it('puts out players out, then the thrower, then the others waiting', () => {
    expect(molkkyStanding(state, cleo)).toBe('out');
    expect(molkkyStanding(state, ana)).toBe('throwing');
    expect(molkkyStanding(state, ben)).toBe('waiting');
  });

  it('names the winner, and nobody throws once the game is won', () => {
    const won = { ...state, winnerId: ben };
    expect(molkkyStanding(won, ben)).toBe('won');
    expect(molkkyStanding(won, ana)).toBe('waiting');
  });
});
