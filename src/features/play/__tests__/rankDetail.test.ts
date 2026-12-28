import { describe, expect, it } from '@jest/globals';
import { toParticipantId, toPlayerId } from '@/domain/game/ids';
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

  it('gives the place and the total alone to a player without a title, the total named', () => {
    const ana = second({ id: toParticipantId('a'), color: 0, playerId: toPlayerId('ana') });

    expect(rankDetail(fr, ana, undefined, { seatName: 'Ana', team: false })).toEqual({
      label: `${fr.common.rankLabel('2e', 'Ana')}, 140`,
      summary: '2e. Score 140',
      earned: undefined,
    });
  });

  it('names the rival a title was won over in its sentence', () => {
    const title = { id: 'nemesis', rarity: 'rare', participantId: paul.participant.id, value: 5, rival: toParticipantId('r') } as const;

    expect(rankDetail(fr, paul, title, { seatName: 'Paul', rival: 'Ben', team: false }).earned?.phrase).toBe(
      'Paul devance Ben pour la 5e fois de suite.'
    );
  });

  it('gives a team its name alone in place of the sentence, rival or not', () => {
    const blues = second({ id: toParticipantId('t'), color: 0, teamName: 'Les Bleus', members: [{ guestName: 'Ana' }, { guestName: 'Léa' }] });
    const title = { id: 'nemesis', rarity: 'rare', participantId: blues.participant.id, value: 5, rival: toParticipantId('r') } as const;

    expect(rankDetail(fr, blues, title, { seatName: 'Les Bleus', rival: 'Les Rouges', team: true }).earned?.phrase).toBe('Les Bleus');
  });
});
