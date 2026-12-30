import { describe, expect, it } from '@jest/globals';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { NewGameState, NewGameStep } from '@/features/new-game/utils/newGameReducer';
import { newGameReducer, newGameStart, nextStepOf } from '@/features/new-game/utils/newGameReducer';
import { toPlayerId } from '@/domain/game/ids';
import type { Person } from '@/features/new-game/utils/lineUp';

const ana: Person = { id: toPlayerId('ana'), name: 'Ana', avatar: 'superhero' };
const ben: Person = { id: toPlayerId('ben'), name: 'Ben', avatar: 'alien' };
const teamRules = { ...QUICK_RULES, teamPlay: true, teamCount: 2 };

function seated(...people: Person[]): NewGameState {
  return people.reduce(
    (state, person) => newGameReducer(state, { type: 'personToggled', person }),
    newGameStart({ rules: teamRules, step: 'players' })
  );
}

describe('newGameReducer', () => {
  it('seats a player, and unseats them on a second tap', () => {
    const once = seated(ana);

    expect(once.seats).toEqual([{ playerId: 'ana', color: 0 }]);
    expect(newGameReducer(once, { type: 'personToggled', person: ana }).seats).toEqual([]);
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
});
