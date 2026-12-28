import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import { participantNamer } from '@/domain/game/participants';
import type { Participant } from '@/domain/game/types';
import fr from '@/i18n/fr';
import { aGame } from '@/test/aGame';
import { seatIdsOf } from '@/test/seats';
import { finalRoundNotice, finalRoundSentence } from '@/utils/finalRoundNotice';

const name = participantNamer([], fr.common.deletedPlayer);
const target = { targetScore: 100, onTarget: 'oneMoreRound' } as const;

/** A game of three guests, Ana, Ben and Camille, with a target that gives a last turn. */
function threeGuests() {
  const game = aGame({ guests: ['Ana', 'Ben', 'Camille'], rules: target });
  const [ana, ben, camille] = seatIdsOf(game, 3);
  return { game, ana, ben, camille };
}

describe('finalRoundNotice', () => {
  it('names who reached the target and who plays the last turn, in playing order', () => {
    const { game, ana, ben, camille } = threeGuests();

    expect(finalRoundNotice(game, { by: ana, players: [ben, camille] }, name)).toEqual({ by: 'Ana', target: 100, players: ['Ben', 'Camille'] });
  });

  it('flags a team among the seats, whose name takes no verb', () => {
    const teams: Participant[] = ['Les Bleus', 'Les Rouges'].map((teamName, color) => ({
      id: toParticipantId(teamName),
      teamName,
      members: [{ guestName: `${teamName} 1` }, { guestName: `${teamName} 2` }],
      color,
    }));
    const game = aGame({ participants: teams, rules: target });
    const [blue, red] = seatIdsOf(game, 2);

    const notice = finalRoundNotice(game, { by: blue, players: [red] }, name);

    expect(notice).toEqual({ by: 'Les Bleus', target: 100, players: ['Les Rouges'], team: true });
  });

  it('refuses a last turn in a game with no target, which is a bug of the caller', () => {
    const game = aGame({ guests: ['Ana', 'Ben'] });
    const [ana, ben] = seatIdsOf(game, 2);

    expect(() => finalRoundNotice(game, { by: ana, players: [ben] }, name)).toThrow('has a last turn but no target');
  });
});

describe('finalRoundSentence', () => {
  it('names the last turn as the game names its rounds', () => {
    const notice = { calculator: 'petanque' as const, by: 'Ana', target: 13, players: ['Ben'] };

    expect(finalRoundSentence(fr, notice, '13')).toBe(fr.roundWords.mene.finalRound('Ana', '13', 'Ben', false));
  });

  it('says who reached the target and who plays on, in the plural for several seats', () => {
    const { game, ana, ben, camille } = threeGuests();

    const one = finalRoundNotice(game, { by: ana, players: [ben] }, name);
    const two = finalRoundNotice(game, { by: ana, players: [ben, camille] }, name);

    expect(finalRoundSentence(fr, one, '100')).toBe(fr.roundWords.round.finalRound('Ana', '100', 'Ben', false));
    expect(finalRoundSentence(fr, two, '100')).toBe(fr.roundWords.round.finalRound('Ana', '100', `Ben${fr.round.and}Camille`, true));
  });

  it('uses the sentence of teams, with no verb after the name, when a team is among the seats', () => {
    const notice = { by: 'Les Bleus', target: 100, players: ['Les Rouges'], team: true } as const;

    expect(finalRoundSentence(fr, notice, '100')).toBe(fr.roundWords.round.finalRoundTeam('Les Bleus', '100', 'Les Rouges'));
  });
});
