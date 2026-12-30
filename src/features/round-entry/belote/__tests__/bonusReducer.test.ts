import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import { MOST_ANNOUNCEMENTS } from '@/domain/rulesets/belote/belote';
import { bonusReducer, NO_BONUSES } from '@/features/round-entry/belote/utils/bonusReducer';

describe('bonusReducer', () => {
  const [us, them] = [toParticipantId('us'), toParticipantId('them')];

  it('keeps the announcements of a team at the most a deal records, and no more', () => {
    const full = { ...NO_BONUSES, announced: { [us]: Array.from({ length: MOST_ANNOUNCEMENTS }, () => 'tierce' as const) } };

    const more = bonusReducer(full, { type: 'announce', teamId: us, announcement: 'fifty' });

    expect(more).toBe(full);
    expect(bonusReducer(more, { type: 'announce', teamId: them, announcement: 'fifty' }).announced).toMatchObject({ them: ['fifty'] });
  });
});
