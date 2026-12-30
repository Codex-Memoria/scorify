import { describe, expect, it } from '@jest/globals';
import fr from '@/i18n/fr';
import type { NameOf } from '@/domain/game/participants';
import { roundHighlightText } from '@/features/play/utils/roundHighlightText';
import { toGameId, toParticipantId } from '@/domain/game/ids';

const game = { id: toGameId('g'), participants: [{ id: toParticipantId('a'), guestName: 'Ana', color: 0 }] };
const name: NameOf = (p) => p.guestName ?? '';

describe('roundHighlightText', () => {
  it('words a team’s highlight with no verb that would agree with its name', () => {
    const teams = {
      ...game,
      participants: [{ id: toParticipantId('a'), teamName: 'Les Bleus', members: [{ guestName: 'Ana' }, { guestName: 'Ben' }], color: 0 }],
    };
    const teamName: NameOf = (p) => p.teamName ?? '';

    expect(
      roundHighlightText({ tr: fr, game: teams, round: 1, highlight: { id: 'takesLead', participantId: toParticipantId('a') }, name: teamName })
    ).toEqual({
      ok: true,
      text: 'Nouveau leader : Les Bleus !',
    });
  });

  it('names nobody when the whole table is tied', () => {
    expect(roundHighlightText({ tr: fr, game, round: 1, highlight: { id: 'allTied' }, name })).toEqual({
      ok: true,
      text: expect.stringMatching(/égalité/i),
    });
  });
});
