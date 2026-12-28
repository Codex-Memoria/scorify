import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import { lineupReducer, NO_PICK } from '@/features/round-entry/tarot/utils/lineupReducer';

describe('lineupReducer', () => {
  const [ana, ben, cleo] = [toParticipantId('ana'), toParticipantId('ben'), toParticipantId('cleo')];

  it('names the taker', () => {
    expect(lineupReducer(NO_PICK, { type: 'take', seatId: ana })).toEqual({ selfCalled: false, takerId: 'ana', calledId: undefined });
  });

  it('drops the called partner who becomes the taker', () => {
    const pick = { selfCalled: false, takerId: ana, calledId: ben };

    expect(lineupReducer(pick, { type: 'take', seatId: ben })).toEqual({ selfCalled: false, takerId: 'ben', calledId: undefined });
  });

  it('keeps the called partner when another seat takes', () => {
    const pick = { selfCalled: false, takerId: ana, calledId: ben };

    expect(lineupReducer(pick, { type: 'take', seatId: cleo }).calledId).toBe('ben');
  });

  it('calls a partner and undoes a call of the taker to themselves', () => {
    const pick = { selfCalled: true, takerId: ana };

    expect(lineupReducer(pick, { type: 'call', seatId: ben })).toEqual({ selfCalled: false, takerId: 'ana', calledId: 'ben' });
  });

  it('turns the call to oneself on and off', () => {
    const once = lineupReducer(NO_PICK, { type: 'toggleSelfCalled' });

    expect([once.selfCalled, lineupReducer(once, { type: 'toggleSelfCalled' }).selfCalled]).toEqual([true, false]);
  });
});
