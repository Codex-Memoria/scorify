import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import { trialScores } from '@/domain/tour/trialGame';

const SEATS = ['a', 'b', 'c', 'd'].map(toParticipantId);

describe('trialScores', () => {
  it('fails for a round that lacks a seat', () => {
    expect(() => trialScores(SEATS, [1, 2, 3])).toThrow('no score for seat 4');
  });
});
