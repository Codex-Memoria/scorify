import { describe, expect, it } from '@jest/globals';
import { buildTeams, hasGuest } from '@/domain/game/teams';
import type { NewSeat, Participant } from '@/domain/game/types';
import { toParticipantId, toPlayerId } from '@/domain/game/ids';

describe('teams', () => {
  const ana = { playerId: toPlayerId('pa') };
  const ben = { playerId: toPlayerId('pb') };
  const max = { guestName: 'Max' };
  const lea = { guestName: 'Léa' };
  const team = { id: toParticipantId('t'), color: 0, members: [ana, max] };

  it('builds team seats with their members and names, dropping empty teams', () => {
    expect(buildTeams([ana, ben, max, lea], [0, 1, 0, 1], ['Nous', ' '])).toEqual([
      { color: 0, members: [ana, max], teamName: 'Nous' },
      { color: 1, members: [ben, lea] },
    ]);
    expect(buildTeams([ana, ben], [0, 0], ['', ''])).toHaveLength(1);
  });

  const seatsWithGuests: [string, Participant | NewSeat, boolean][] = [
    ['a team with a guest', team, true],
    ['a team of players', { id: toParticipantId('u'), color: 0, members: [ana, ben] }, false],
    ['a guest seat not yet given its id', { guestName: 'Max', color: 0 }, true],
    ['a player seat not yet given its id', { playerId: toPlayerId('pa'), color: 0 }, false],
  ];

  it.each(seatsWithGuests)('says whether %s has a guest', (_seat, seat, expected) => {
    expect(hasGuest(seat)).toBe(expected);
  });
});
