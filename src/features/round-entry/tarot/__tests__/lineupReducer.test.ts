import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import { lineupReducer } from '@/features/round-entry/tarot/utils/lineupReducer';

describe('lineupReducer', () => {
  const [ana, ben] = [toParticipantId('ana'), toParticipantId('ben')];

  it('drops the called partner who becomes the taker', () => {
    const pick = { selfCalled: false, takerId: ana, calledId: ben };

    expect(lineupReducer(pick, { type: 'take', seatId: ben })).toEqual({ selfCalled: false, takerId: 'ben', calledId: undefined });
  });
});
