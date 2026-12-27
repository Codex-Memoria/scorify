import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import { pressesOn, withPresses } from '@/domain/rulesets/match/perPoint';

const [a, b] = [toParticipantId('a'), toParticipantId('b')];

describe('the presses waiting for a check', () => {
  it('add up on their seat, and leave nothing waiting once they cancel out', () => {
    const waiting = withPresses(withPresses(undefined, a, 1), a, 2);

    expect(waiting).toEqual({ seat: a, presses: 3 });
    expect(withPresses(waiting, a, -3)).toBeUndefined();
  });

  it('count for their seat only', () => {
    expect([a, b].map((seat) => pressesOn({ seat: a, presses: -2 }, seat))).toEqual([-2, 0]);
  });
});
