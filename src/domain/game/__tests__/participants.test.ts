import { describe, expect, it } from '@jest/globals';
import { isEveryPlayerRegistered, participantNamer, rematchLineUp } from '@/domain/game/participants';
import type { LineUp } from '@/domain/game/participants';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { FinishedGame, Player } from '@/domain/game/types';
import { toGameId, toParticipantId, toPlayerId } from '@/domain/game/ids';
import { firstOf } from '@/test/required';

const players: Player[] = [
  { id: toPlayerId('p1'), name: 'Ana', avatar: 'wheelchairAthlete', createdAt: 0 },
  { id: toPlayerId('p2'), name: 'Ben', avatar: 'wheelchairAthlete', createdAt: 0 },
];

const game: FinishedGame = {
  id: toGameId('g'),
  templateId: null,
  name: 'Belote',
  rulesSnapshot: QUICK_RULES,
  participants: [
    { id: toParticipantId('s1'), playerId: toPlayerId('p1'), color: 0 },
    { id: toParticipantId('s2'), guestName: 'Cléo', color: 1 },
    { id: toParticipantId('s3'), color: 2, members: [{ playerId: toPlayerId('p2') }, { guestName: 'Dan' }], teamName: 'Les Rois' },
  ],
  rounds: [],
  status: 'finished',
  endReason: 'manual',
  endedAt: 0,
  startedAt: 0,
};

describe('participantNamer', () => {
  const name = participantNamer(players, 'Joueur supprimé');

  it('names players, guests, teams and removed players', () => {
    const [ana, cleo, rois] = firstOf(game.participants, 3, 'seats');
    expect(name(ana)).toBe('Ana');
    expect(name(cleo)).toBe('Cléo');
    expect(name(rois)).toBe('Les Rois');
    expect(name({ members: [{ playerId: toPlayerId('p2') }, { guestName: 'Dan' }] })).toBe('Ben & Dan');
    expect(name({ playerId: toPlayerId('gone') })).toBe('Joueur supprimé');
  });

  it('names one member of a team, as the dealer', () => {
    expect(name({ guestName: 'Dan' })).toBe('Dan');
  });
});

describe('rematchLineUp', () => {
  const belote: FinishedGame = {
    ...game,
    rulesSnapshot: { ...QUICK_RULES, teamPlay: true },
    participants: [
      { id: toParticipantId('t1'), color: 0, members: [{ playerId: toPlayerId('p1') }, { guestName: 'Cléo' }], teamName: 'Les Rois' },
      { id: toParticipantId('t2'), color: 1, members: [{ playerId: toPlayerId('p2') }, { guestName: 'Dan' }] },
    ],
  };
  const whoOf = ({ seats }: LineUp): (string | undefined)[] => seats.map((s) => s.playerId ?? s.guestName);

  it('seats the same people in the same order, each on a colour of their own', () => {
    const [ana, cleo] = firstOf(game.participants, 2, 'seats');

    const lineUp = rematchLineUp({ ...game, participants: [ana, cleo] }, players);

    expect(whoOf(lineUp)).toEqual(['p1', 'Cléo']);
    expect(lineUp.seats[0]?.color).toBe(4);
    expect(new Set(lineUp.seats.map((s) => s.color)).size).toBe(2);
    expect(lineUp.assignment).toEqual([]);
  });

  it('sits the members of each team one by one, in the same teams under the same names', () => {
    const lineUp = rematchLineUp(belote, players);

    expect(whoOf(lineUp)).toEqual(['p1', 'Cléo', 'p2', 'Dan']);
    expect(lineUp).toMatchObject({ assignment: [0, 0, 1, 1], teamNames: ['Les Rois', ''] });
    expect(new Set(lineUp.seats.map((s) => s.color)).size).toBe(4);
  });

  it('leaves out a player deleted since, the others staying in their team', () => {
    const lineUp = rematchLineUp(belote, players.slice(0, 1));

    expect(whoOf(lineUp)).toEqual(['p1', 'Cléo', 'Dan']);
    expect(lineUp.assignment).toEqual([0, 0, 1]);
  });
});

describe('isEveryPlayerRegistered', () => {
  it('holds while every registered player, alone or in a team, is still registered', () => {
    expect(isEveryPlayerRegistered(game, players)).toBe(true);
  });

  it('fails once a team member is deleted, guests aside', () => {
    expect(isEveryPlayerRegistered(game, players.slice(0, 1))).toBe(false);
  });
});
