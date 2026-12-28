import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import { pingPongStatus } from '@/domain/rulesets/match/pingPongStatus';

const [ana, ben] = [toParticipantId('ana'), toParticipantId('ben')];
const pair = [ana, ben] as const;
const set = (anaPoints: number, benPoints: number) => ({ sets: [], current: { [ana]: anaPoints, [ben]: benPoints }, serverId: ana });

describe('pingPongStatus', () => {
  it('says who serves until a side reaches 10', () => {
    expect(pingPongStatus(set(9, 9), pair)).toEqual({ kind: 'serving' });
  });

  it('calls a deuce from 10 all, and a set point for the side ahead from 10', () => {
    expect(pingPongStatus(set(10, 10), pair)).toEqual({ kind: 'deuce', points: 10 });
    expect(pingPongStatus(set(10, 8), pair)).toEqual({ kind: 'setPoint', sideId: 'ana' });
    expect(pingPongStatus(set(11, 12), pair)).toEqual({ kind: 'setPoint', sideId: 'ben' });
  });

  it('names the winner once the match is over', () => {
    expect(pingPongStatus({ ...set(0, 0), winnerId: ben }, pair)).toEqual({ kind: 'won', winnerId: 'ben' });
  });
});
