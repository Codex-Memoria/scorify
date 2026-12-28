import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import { MOST_ANNOUNCEMENTS } from '@/domain/rulesets/belote/belote';
import { bonusReducer, NO_BONUSES } from '@/features/round-entry/belote/utils/bonusReducer';

describe('bonusReducer', () => {
  const [us, them] = [toParticipantId('us'), toParticipantId('them')];

  it('moves the single belote of a suit to the team that claims it', () => {
    const withUs = bonusReducer({ ...NO_BONUSES, trump: 'hearts' }, { type: 'addBelote', teamId: us });

    expect(bonusReducer(withUs, { type: 'addBelote', teamId: them }).belotes).toEqual({ them: 1 });
  });

  it('takes one belote back, never below none', () => {
    const bonuses = { ...NO_BONUSES, trump: 'allTrump' as const, belotes: { [us]: 1 } };

    const once = bonusReducer(bonuses, { type: 'removeBelote', teamId: us });

    expect(bonusReducer(once, { type: 'removeBelote', teamId: us }).belotes).toEqual({ us: 0 });
  });

  it('adds announcements to a team and withdraws one by its place', () => {
    const one = bonusReducer(NO_BONUSES, { type: 'announce', teamId: us, announcement: 'tierce' });
    const two = bonusReducer(one, { type: 'announce', teamId: us, announcement: 'fifty' });

    expect(bonusReducer(two, { type: 'withdraw', teamId: us, index: 0 }).announced).toEqual({ us: ['fifty'] });
  });

  it('keeps the announcements of a team at the most a deal records, and no more', () => {
    const full = { ...NO_BONUSES, announced: { [us]: Array.from({ length: MOST_ANNOUNCEMENTS }, () => 'tierce' as const) } };

    const more = bonusReducer(full, { type: 'announce', teamId: us, announcement: 'fifty' });

    expect(more).toBe(full);
    expect(bonusReducer(more, { type: 'announce', teamId: them, announcement: 'fifty' }).announced).toMatchObject({ them: ['fifty'] });
  });

  it('refits the belotes and carrés to a new trump', () => {
    const bonuses = { trump: 'allTrump' as const, belotes: { [us]: 2 }, announced: { [us]: ['carreJacks' as const] } };

    expect(bonusReducer(bonuses, { type: 'pickTrump', trump: 'noTrump' })).toEqual({ trump: 'noTrump', belotes: {}, announced: { us: ['carre'] } });
  });
});
