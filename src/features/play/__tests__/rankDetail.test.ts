import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import type { RankingEntry } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { rankDetail } from '@/features/play/utils/rankDetail';

const second = (participant: RankingEntry['participant']): RankingEntry => ({ participant, rank: 2, total: 140, lastRound: 10 });
const paul = second({ id: toParticipantId('p'), color: 0, guestName: 'Paul' });

describe('rankDetail', () => {
  it('writes out the guest and the rarity the line shows only by its avatar and colour', () => {
    const detail = rankDetail(fr, paul, { id: 'revenge', rarity: 'rare', participantId: paul.participant.id }, { seatName: 'Paul', team: false });

    expect(detail.label).toBe(
      [fr.common.rankLabel('2e', 'Paul'), fr.common.guest, '140', `${fr.titles.names.revenge}, ${fr.titles.rarity.rare}`].join(', ')
    );
    expect(detail.summary).toBe('2e. Score 140');
    expect(detail.earned).toEqual({ title: fr.titles.names.revenge, rarity: fr.titles.rarity.rare, phrase: fr.titles.texts.revenge('Paul') });
  });
});
