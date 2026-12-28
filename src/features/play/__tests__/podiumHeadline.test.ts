import { describe, expect, it } from '@jest/globals';
import { latestHighlight } from '@/domain/awards/roundHighlights';
import { toGameId, toParticipantId } from '@/domain/game/ids';
import { QUICK_RULES, ranking } from '@/domain/game/scoring';
import type { NameOf } from '@/domain/game/participants';
import type { Game } from '@/domain/game/types';
import { podiumEntries } from '@/features/play/utils/podiumPlaces';
import { podiumHeadline } from '@/features/play/utils/podiumHeadline';
import { roundHighlightText } from '@/features/play/utils/roundHighlightText';
import type { Dict } from '@/i18n';
import fr from '@/i18n/fr';
import { required } from '@/test/required';

function aGame(rounds: Record<string, number>[]): Game {
  return {
    id: toGameId('g'),
    templateId: null,
    name: 'Skyjo',
    rulesSnapshot: QUICK_RULES,
    participants: [
      { id: toParticipantId('a'), guestName: 'Ana', color: 0 },
      { id: toParticipantId('b'), guestName: 'Ben', color: 1 },
    ],
    rounds: rounds.map((scores, i) => ({ index: i + 1, scores })),
    status: 'running',
    startedAt: 0,
  };
}

const name: NameOf = (seat) => seat.teamName ?? seat.guestName ?? '';
const headlineOf = (game: Game) => podiumHeadline(fr, game, podiumEntries(fr, ranking(game), game.rulesSnapshot), name).headline;

describe('podiumHeadline', () => {
  it('says nothing before the first round', () => {
    expect(headlineOf(aGame([]))).toBeUndefined();
  });

  it('tells the round that put a seat ahead, with what the leader scored then and their lead', () => {
    const headline = headlineOf(
      aGame([
        { a: 30, b: 10 },
        { a: 0, b: 40 },
      ])
    );

    expect(headline?.after).toBe(fr.roundWords.round.after(2));
    expect(headline?.title).toContain('Ben');
    expect(headline?.summary).toBe(`${fr.roundWords.round.gain('+40')} · ${fr.game.ahead(20)}`);
  });

  it('tells the highlight of the last round when something stood out, not who leads', () => {
    const game = aGame([
      { a: 30, b: 10 },
      { a: 0, b: 40 },
    ]);
    const highlight = required(latestHighlight(game), 'the highlight of the last round');
    const told = roundHighlightText({ tr: fr, game, round: 1, highlight, name });
    if (!told.ok) throw told.error;

    expect(headlineOf(game)?.title).toBe(told.text);
    expect(told.text).not.toBe(fr.game.leads('Ben'));
  });

  it('falls back on who leads when the highlight has no wording, and gives the error to log', () => {
    const game = aGame([
      { a: 30, b: 10 },
      { a: 0, b: 40 },
    ]);
    const unworded: Dict = { ...fr, roundHighlights: { ...fr.roundHighlights, takesLead: [] } };

    const result = podiumHeadline(unworded, game, podiumEntries(fr, ranking(game), game.rulesSnapshot), name);

    expect(result.headline?.title).toBe(fr.game.leads('Ben'));
    expect(result.error?.message).toContain('takesLead');
  });

  it('names a team that leads with no verb that would agree with its name', () => {
    const game = aGame([{ a: 30, b: 10 }]);
    const teams: Game = {
      ...game,
      participants: game.participants.map((p) => ({
        id: p.id,
        members: [{ guestName: 'Ana' }, { guestName: 'Ben' }],
        teamName: 'Les Bleus',
        color: p.color,
      })),
    };

    expect(headlineOf(teams)?.title).toBe('En tête : Les Bleus');
  });

  it('leaves out the figures of a shared lead', () => {
    expect(headlineOf(aGame([{ a: 10, b: 10 }]))?.summary).toBeUndefined();
  });
});
