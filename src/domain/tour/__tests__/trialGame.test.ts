import { describe, expect, it } from '@jest/globals';
import { approachAlert, checkEnd } from '@/domain/game/endConditions';
import { toGameId, toParticipantId } from '@/domain/game/ids';
import type { RunningGame } from '@/domain/game/types';
import { TRIAL_ROUNDS, TRIAL_RULES, trialScores } from '@/domain/tour/trialGame';

const SEATS = ['a', 'b', 'c', 'd'].map(toParticipantId);

/** The trial game after `rounds` of its rounds, then the rounds `extra` scores. */
function trialAfter(rounds: number, extra: readonly (readonly number[])[] = []): RunningGame {
  return {
    id: toGameId('trial'),
    templateId: null,
    name: 'Quick game',
    rulesSnapshot: TRIAL_RULES,
    participants: SEATS.map((id, index) => ({ id, guestName: `Seat ${index}`, color: index })),
    rounds: [...TRIAL_ROUNDS.slice(0, rounds), ...extra].map((round, index) => ({ index: index + 1, scores: trialScores(SEATS, round) })),
    status: 'running',
    startedAt: 0,
  };
}

describe('the trial game', () => {
  it('is a quick game to 500 points in three rounds', () => {
    expect([TRIAL_RULES.winCondition, TRIAL_RULES.targetScore, TRIAL_RULES.maxRounds]).toEqual(['highest', 500, 3]);
  });

  it('plays two rounds before the user enters the last one', () => {
    expect(TRIAL_ROUNDS).toHaveLength(2);
  });

  it('leaves the game running, with nobody near enough of the target to be warned, after its two rounds', () => {
    const game = trialAfter(2);

    expect(checkEnd(game).ended).toBe(false);
    expect(approachAlert(game)).toBeNull();
  });

  it('ends on its round limit with the third round', () => {
    expect(checkEnd(trialAfter(2, [[0, 0, 0, 0]]))).toMatchObject({ ended: true, reason: 'maxRounds' });
  });
});

describe('trialScores', () => {
  it('gives each seat the score at its place in the round', () => {
    expect(trialScores(SEATS, [1, 2, 3, 4])).toEqual({ a: 1, b: 2, c: 3, d: 4 });
  });

  it('fails for a round that lacks a seat', () => {
    expect(() => trialScores(SEATS, [1, 2, 3])).toThrow('no score for seat 4');
  });
});
