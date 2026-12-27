import { describe, expect, it } from '@jest/globals';
import { QUICK_RULES } from '@/domain/game/scoring';
import { buildTeams, defaultTeams, hasGuest, hasPlayer, isEveryTeamFilled, isTeam, playerIdsOf, teamCountOf } from '@/domain/game/teams';
import type { NewSeat, NewSoloSeat, Participant } from '@/domain/game/types';
import { toParticipantId, toPlayerId } from '@/domain/game/ids';

describe('teams', () => {
  const ana = { playerId: toPlayerId('pa') };
  const ben = { playerId: toPlayerId('pb') };
  const max = { guestName: 'Max' };
  const lea = { guestName: 'Léa' };
  const team = { id: toParticipantId('t'), color: 0, members: [ana, max] };

  it('alternates players between teams to start with', () => {
    expect(defaultTeams(4, 2)).toEqual([0, 1, 0, 1]);
    expect(defaultTeams(6, 3)).toEqual([0, 1, 2, 0, 1, 2]);
  });

  it('builds team seats with their members and names, dropping empty teams', () => {
    expect(buildTeams([ana, ben, max, lea], [0, 1, 0, 1], ['Nous', ' '])).toEqual([
      { color: 0, members: [ana, max], teamName: 'Nous' },
      { color: 1, members: [ben, lea] },
    ]);
    expect(buildTeams([ana, ben], [0, 0], ['', ''])).toHaveLength(1);
  });

  it('keeps only who each member is when they come from seats carrying a colour', () => {
    const seats: readonly NewSoloSeat[] = [
      { playerId: toPlayerId('pa'), color: 3 },
      { guestName: 'Max', color: 5 },
    ];

    const teams = buildTeams(seats, [0, 1], ['Nous', 'Eux']);

    expect(teams.map((t) => t.members)).toStrictEqual([[{ playerId: 'pa' }], [{ guestName: 'Max' }]]);
  });

  it.each([
    ['a member', 'pa', true],
    ['another player', 'pb', false],
  ] as const)('says whether a team includes %s', (_who, playerId, expected) => {
    expect(hasPlayer(team, toPlayerId(playerId))).toBe(expected);
  });

  it('lists the registered members of a team, guests skipped', () => {
    expect(playerIdsOf(team)).toEqual(['pa']);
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

  const seatsAsTeams: [string, Participant, boolean][] = [
    ['a team with a name', { id: toParticipantId('t'), color: 0, members: [ana, max], teamName: 'Nous' }, true],
    ['a team with one member', { id: toParticipantId('t'), color: 0, members: [ana] }, true],
    ['a team with no member', { id: toParticipantId('t'), color: 0, members: [] }, true],
    ['a guest', { id: toParticipantId('g'), color: 0, guestName: 'Max' }, false],
    ['a registered player', { id: toParticipantId('p'), color: 0, playerId: toPlayerId('pa') }, false],
  ];

  it.each(seatsAsTeams)('says whether %s is a team', (_seat, seat, expected) => {
    expect(isTeam(seat)).toBe(expected);
  });
});

describe('team line-up', () => {
  it('splits into two teams unless the rules say otherwise', () => {
    expect(teamCountOf(QUICK_RULES)).toBe(2);
    expect(teamCountOf({ teamCount: 3 })).toBe(3);
  });

  it('is ready once every team has a player', () => {
    expect(isEveryTeamFilled([0, 1, 0], 2)).toBe(true);
    expect(isEveryTeamFilled([0, 0, 1], 3)).toBe(false);
    expect(isEveryTeamFilled([], 2)).toBe(false);
  });
});
