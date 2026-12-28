import { describe, expect, it } from '@jest/globals';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { NewGameState, NewGameStep } from '@/features/new-game/utils/newGameReducer';
import { newGameReducer, newGameStart, nextStepOf } from '@/features/new-game/utils/newGameReducer';
import { toPlayerId } from '@/domain/game/ids';
import type { Person, Seat } from '@/features/new-game/utils/lineUp';

const ana: Person = { id: toPlayerId('ana'), name: 'Ana', avatar: 'superhero' };
const ben: Person = { id: toPlayerId('ben'), name: 'Ben', avatar: 'alien' };
const teamRules = { ...QUICK_RULES, teamPlay: true, teamCount: 2 };

function seated(...people: Person[]): NewGameState {
  return people.reduce(
    (state, person) => newGameReducer(state, { type: 'personToggled', person }),
    newGameStart({ rules: teamRules, step: 'players' })
  );
}

describe('newGameStart', () => {
  it('opens on the players step with one unnamed team per team of the rules', () => {
    expect(newGameStart({ rules: { ...QUICK_RULES, teamCount: 3 }, step: 'players' })).toMatchObject({
      trail: ['players'],
      seats: [],
      teamNames: ['', '', ''],
      draftName: null,
    });
  });

  it('splits into two teams when the rules do not say', () => {
    expect(newGameStart({ rules: QUICK_RULES, step: 'players' }).teamNames).toEqual(['', '']);
  });
});

describe('newGameReducer', () => {
  it('seats a player, and unseats them on a second tap', () => {
    const once = seated(ana);

    expect(once.seats).toEqual([{ playerId: 'ana', color: 0 }]);
    expect(newGameReducer(once, { type: 'personToggled', person: ana }).seats).toEqual([]);
  });

  it('empties the team line-up when the table changes', () => {
    const lined = { ...seated(ana, ben), assignment: [1, 0] };

    expect(newGameReducer(lined, { type: 'seatAdded', seat: { guestName: 'Max', color: 2 } }).assignment).toEqual([]);
  });

  it('empties the team line-up when a guest leaves the table', () => {
    const max: Seat = { guestName: 'Max', color: 2 };
    const lined = { ...newGameReducer(seated(ana), { type: 'seatAdded', seat: max }), assignment: [1, 0] };

    expect(newGameReducer(lined, { type: 'guestRemoved', guest: max }).assignment).toEqual([]);
  });

  it('closes the add-person form once someone is seated', () => {
    const typing = newGameReducer(newGameReducer(seated(), { type: 'addOpened' }), { type: 'draftNameChanged', name: 'Max' });

    expect(typing.draftName).toBe('Max');
    expect(newGameReducer(typing, { type: 'seatAdded', seat: { guestName: 'Max', color: 2 } }).draftName).toBeNull();
  });

  it('opens the teams on alternating teams for a new table', () => {
    const teams = newGameReducer(seated(ana, ben), { type: 'stepOpened', step: 'teams' });

    expect(teams).toMatchObject({ trail: ['players', 'teams'], assignment: [0, 1] });
  });

  it('keeps the split when coming back to the teams with the same table', () => {
    const split = newGameReducer(newGameReducer(seated(ana, ben), { type: 'stepOpened', step: 'teams' }), {
      type: 'memberMoved',
      seat: 0,
    });
    const back = newGameReducer(split, { type: 'stepClosed' });

    expect(newGameReducer(back, { type: 'stepOpened', step: 'teams' }).assignment).toEqual([1, 1]);
  });

  it('goes back to a step already open rather than on to it, and never past the first', () => {
    const rules = newGameStart({ rules: QUICK_RULES, step: 'rules' });
    const players = newGameReducer(rules, { type: 'stepOpened', step: 'players' });

    expect(players.trail).toEqual(['rules', 'players']);
    expect(newGameReducer(players, { type: 'stepOpened', step: 'rules' }).trail).toEqual(['rules']);
    expect(newGameReducer(rules, { type: 'stepClosed' }).trail).toEqual(['rules']);
  });
});

describe('the step the main button opens', () => {
  const opened = (state: NewGameState, step: NewGameStep): NewGameState => newGameReducer(state, { type: 'stepOpened', step });

  it('is the teams of a team game, then the rules when they are due, then none', () => {
    const players = seated(ana, ben);
    const teams = opened(players, 'teams');

    expect([players, teams, opened(teams, 'rules')].map((state) => nextStepOf(state, true))).toEqual(['teams', 'rules', undefined]);
    expect(nextStepOf(teams, false)).toBeUndefined();
  });

  it('is not the rules a second time, back from them', () => {
    const start = newGameStart({ rules: QUICK_RULES, step: 'players' });
    const back = newGameReducer(opened(start, 'rules'), { type: 'stepClosed' });

    expect(nextStepOf(start, true)).toBe('rules');
    expect(nextStepOf(back, true)).toBeUndefined();
  });
});
