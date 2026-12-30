import { describe, expect, it } from '@jest/globals';
import { lineUpIssue, lineUpParticipants, rulesChange, stepRoundLimit } from '@/domain/game/newGame';
import { toPlayerId } from '@/domain/game/ids';
import type { NewSoloSeat } from '@/domain/game/types';

const belote = { minPlayers: 4, maxPlayers: 4, teamPlay: true, teamCount: 2 };
const quick = { minPlayers: 1, maxPlayers: 12 };

describe('lineUpIssue', () => {
  it('lets a table within the player range start', () => {
    expect(lineUpIssue(4, belote)).toBeUndefined();
    expect(lineUpIssue(1, quick)).toBeUndefined();
  });

  it('says there are too many or too few players', () => {
    expect(lineUpIssue(5, belote)).toBe('tooMany');
    expect(lineUpIssue(3, belote)).toBe('tooFew');
  });

  it('waits for someone to sit down when any number of players will do', () => {
    expect(lineUpIssue(0, quick)).toBe('empty');
    expect(lineUpIssue(0, { minPlayers: 0, maxPlayers: 6 })).toBe('empty');
  });
});

describe('stepRoundLimit', () => {
  it('adds or removes a round, and drops the limit below one round', () => {
    expect(stepRoundLimit(10, 1)).toBe(11);
    expect(stepRoundLimit(2, -1)).toBe(1);
    expect(stepRoundLimit(1, -1)).toBeUndefined();
  });
});

describe('rulesChange', () => {
  it('compares targets in presses when a point race changes what one is worth', () => {
    expect(rulesChange({ scoreStep: 10, targetScore: 100 }, { scoreStep: 1, targetScore: 10 })).toBeUndefined();
    expect(rulesChange({ scoreStep: 10, targetScore: 50 }, { scoreStep: 1, targetScore: 10 })).toBe('shorter');
  });

  it('compares the target and the round limit with the saved game, a missing one being endless', () => {
    expect(rulesChange({ scoreStep: 1, targetScore: 50 }, { scoreStep: 1, targetScore: 100 })).toBe('shorter');
    expect(rulesChange({ scoreStep: 1, maxRounds: 5 }, { scoreStep: 1 })).toBe('shorter');
    expect(rulesChange({ scoreStep: 1 }, { scoreStep: 1, maxRounds: 5 })).toBe('longer');
    expect(rulesChange({ scoreStep: 1, targetScore: 150, maxRounds: 10 }, { scoreStep: 1, targetScore: 100, maxRounds: 10 })).toBe('longer');
    expect(rulesChange({ scoreStep: 1, targetScore: 100 }, { scoreStep: 1, targetScore: 100 })).toBeUndefined();
  });
});

describe('line-up', () => {
  it('seats team members as who they are, without the colour they were chosen with', () => {
    const seats: readonly NewSoloSeat[] = [
      { playerId: toPlayerId('pa'), color: 2 },
      { guestName: 'Ben', color: 4 },
    ];

    const teams = lineUpParticipants(seats, { rules: { teamPlay: true }, assignment: [0, 1], teamNames: ['Nous', 'Eux'] });

    expect(teams.map((t) => t.members)).toStrictEqual([[{ playerId: 'pa' }], [{ guestName: 'Ben' }]]);
  });
});
