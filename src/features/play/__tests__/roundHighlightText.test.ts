import { describe, expect, it } from '@jest/globals';
import fr from '@/i18n/fr';
import type { NameOf } from '@/domain/game/participants';
import { roundHighlightText } from '@/features/play/utils/roundHighlightText';
import { toGameId, toParticipantId } from '@/domain/game/ids';

const game = { id: toGameId('g'), participants: [{ id: toParticipantId('a'), guestName: 'Ana', color: 0 }] };
const name: NameOf = (p) => p.guestName ?? '';

describe('roundHighlightText', () => {
  it('names the seat a highlight is about', () => {
    expect(roundHighlightText({ tr: fr, game, round: 1, highlight: { id: 'takesLead', participantId: toParticipantId('a') }, name })).toEqual({
      ok: true,
      text: expect.stringMatching(/Ana/),
    });
  });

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

  it('returns an error, without throwing, when the seat is not in the game', () => {
    const result = roundHighlightText({ tr: fr, game, round: 1, highlight: { id: 'takesLead', participantId: toParticipantId('z') }, name });
    expect(result).toEqual({ ok: false, error: expect.objectContaining({ message: expect.stringMatching(/seat z/) }) });
  });

  it('returns an error, without throwing, when the dictionary has no wording for the highlight', () => {
    const silent = { ...fr, roundHighlights: { ...fr.roundHighlights, takesLead: [] } };

    const result = roundHighlightText({
      tr: silent,
      game,
      round: 1,
      highlight: { id: 'takesLead', participantId: toParticipantId('a') },
      name,
    });

    expect(result).toEqual({ ok: false, error: expect.objectContaining({ message: expect.stringMatching(/takesLead/) }) });
  });
});
