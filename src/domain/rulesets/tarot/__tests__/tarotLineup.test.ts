import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import type { TarotLineup } from '@/domain/rulesets/tarot/tarotLineup';
import { dealPartnerId, tarotRole, tarotStage } from '@/domain/rulesets/tarot/tarotLineup';

const [ana, ben, cleo] = [toParticipantId('ana'), toParticipantId('ben'), toParticipantId('cleo')];
const four: TarotLineup = { seats: 4, takerId: ana, selfCalled: false };
const five: TarotLineup = { seats: 5, takerId: ana, calledId: ben, selfCalled: false };

describe('tarotStage', () => {
  it('asks for the taker, then at five for the called partner', () => {
    expect(tarotStage({ seats: 4, selfCalled: false })).toBe('pickTaker');
    expect(tarotStage({ seats: 5, takerId: ana, selfCalled: false })).toBe('pickPartner');
  });

  it('plays alone below five or after calling oneself, as a pair otherwise', () => {
    expect(tarotStage(four)).toBe('alone');
    expect(tarotStage({ ...five, selfCalled: true })).toBe('alone');
    expect(tarotStage(five)).toBe('pair');
  });
});

describe('dealPartnerId', () => {
  it('gives the called seat at five, the taker when self-called, nobody below five', () => {
    expect(dealPartnerId(five)).toBe('ben');
    expect(dealPartnerId({ ...five, selfCalled: true })).toBe('ana');
    expect(dealPartnerId({ ...four, calledId: ben })).toBeUndefined();
  });
});

describe('tarotRole', () => {
  it('has no roles before a taker is chosen', () => {
    expect(tarotRole({ seats: 4, selfCalled: false }, ana)).toBeUndefined();
  });

  it('names the taker, the partner and the defence', () => {
    expect(tarotRole(five, ana)).toBe('taker');
    expect(tarotRole(five, ben)).toBe('partner');
    expect(tarotRole(five, cleo)).toBe('defense');
  });

  it('leaves the called seat in defence when the taker called themselves', () => {
    const alone = { ...five, selfCalled: true };
    expect(tarotRole(alone, ana)).toBe('takerAlone');
    expect(tarotRole(alone, ben)).toBe('defense');
  });
});
