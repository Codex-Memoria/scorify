import { describe, expect, it } from '@jest/globals';
import {
  checkGuestName,
  lineUpIssue,
  lineUpParticipants,
  rulesChange,
  stepRoundLimit,
  stepTarget,
  withFloorAtZero,
  withRoundLimit,
  withTarget,
  withTargetEnd,
} from '@/domain/game/newGame';
import { toPlayerId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { NewSoloSeat, Rules } from '@/domain/game/types';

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

  it('needs a player per team, two teams unless the game says otherwise', () => {
    expect(lineUpIssue(1, { minPlayers: 1, maxPlayers: 6, teamPlay: true })).toBe('tooFewForTeams');
    expect(lineUpIssue(2, { minPlayers: 1, maxPlayers: 6, teamPlay: true, teamCount: 3 })).toBe('tooFewForTeams');
  });

  it('waits for someone to sit down when any number of players will do', () => {
    expect(lineUpIssue(0, quick)).toBe('empty');
    expect(lineUpIssue(0, { minPlayers: 0, maxPlayers: 6 })).toBe('empty');
  });
});

describe('stepTarget', () => {
  it('steps by 10 below 200, by 50 below 1,000, by 500 beyond', () => {
    expect(stepTarget(100, 1)).toBe(110);
    expect(stepTarget(200, 1)).toBe(250);
    expect(stepTarget(250, -1)).toBe(200);
    expect(stepTarget(1500, -1)).toBe(1000);
  });

  it('steps down from the bracket below, so a step up then down comes back', () => {
    expect(stepTarget(200, -1)).toBe(190);
    expect(stepTarget(1000, -1)).toBe(950);
    expect(stepTarget(stepTarget(190, 1), -1)).toBe(190);
    expect(stepTarget(stepTarget(950, 1), -1)).toBe(950);
  });

  it('never goes below one step, nor up when going down', () => {
    expect(stepTarget(10, -1)).toBe(10);
    expect(stepTarget(15, -1)).toBe(10);
    expect(stepTarget(7, -1)).toBe(7);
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
  it('refuses a guest named like one already seated, whatever the case', () => {
    const seats = [{ guestName: 'Ana', color: 0 }];
    expect(() => checkGuestName(seats, ' ana')).toThrow(expect.objectContaining({ key: 'nameTaken' }));
    expect(() => checkGuestName(seats, 'Ben')).not.toThrow();
  });

  it('gives each seat a colour of its own, and makes teams of the seats in a team game', () => {
    const seats = [
      { guestName: 'Ana', color: 2 },
      { guestName: 'Ben', color: 2 },
    ];
    expect(lineUpParticipants(seats, { rules: {}, assignment: [], teamNames: [] }).map((p) => p.color)).toEqual([2, 0]);
    const teams = lineUpParticipants(seats, { rules: { teamPlay: true }, assignment: [0, 1], teamNames: ['Nord', ''] });
    expect(teams.map((t) => [t.teamName, t.members?.length])).toEqual([
      ['Nord', 1],
      [undefined, 1],
    ]);
  });

  it('seats team members as who they are, without the colour they were chosen with', () => {
    const seats: readonly NewSoloSeat[] = [
      { playerId: toPlayerId('pa'), color: 2 },
      { guestName: 'Ben', color: 4 },
    ];

    const teams = lineUpParticipants(seats, { rules: { teamPlay: true }, assignment: [0, 1], teamNames: ['Nous', 'Eux'] });

    expect(teams.map((t) => t.members)).toStrictEqual([[{ playerId: 'pa' }], [{ guestName: 'Ben' }]]);
  });
});

describe('adjusting the rules of a new game', () => {
  it.each<[string, (rules: Rules) => Rules, Partial<Rules>]>([
    ['a target', (rules) => withTarget(rules, 500), { targetScore: 500 }],
    ['a round limit', (rules) => withRoundLimit(rules, 8), { maxRounds: 8 }],
    ['what reaching the target does, when it is not finishing the round', (rules) => withTargetEnd(rules, 'immediate'), { onTarget: 'immediate' }],
    ['floored totals', (rules) => withFloorAtZero(rules, true), { floorAtZero: true }],
  ])('sets %s', (_field, adjust, expected) => {
    expect(adjust(QUICK_RULES)).toMatchObject(expected);
  });

  it.each<[string, Partial<Rules>, (rules: Rules) => Rules, keyof Rules]>([
    ['the target when it is undefined', { targetScore: 500 }, (rules) => withTarget(rules, undefined), 'targetScore'],
    ['the round limit when it is undefined', { maxRounds: 8 }, (rules) => withRoundLimit(rules, undefined), 'maxRounds'],
    [
      'what reaching the target does for finishing the round, its absence',
      { onTarget: 'immediate' },
      (rules) => withTargetEnd(rules, 'finishRound'),
      'onTarget',
    ],
    ['the flooring when totals are not floored, its absence', { floorAtZero: true }, (rules) => withFloorAtZero(rules, false), 'floorAtZero'],
  ])('leaves out %s', (_field, held, adjust, field) => {
    expect(adjust({ ...QUICK_RULES, ...held })).not.toHaveProperty(field);
  });
});
