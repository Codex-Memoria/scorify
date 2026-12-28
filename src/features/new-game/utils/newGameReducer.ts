import { avatarPlace } from '@/domain/avatars/avatars';
import { defaultTeams, teamCountOf } from '@/domain/game/teams';
import type { LineUp } from '@/domain/game/participants';
import type { Rules } from '@/domain/game/types';
import type { Person, Seat } from '@/features/new-game/utils/lineUp';

/** The steps of a new game: who plays, their teams in a team game, and the rules. */
export type NewGameStep = 'players' | 'teams' | 'rules';

/** The new game being set up: its rules, its seats, the add-person form and the team line-up. */
export interface NewGameState {
  readonly rules: Rules;
  readonly seats: readonly Seat[];
  /** The steps opened, the one on screen last: going back closes it. */
  readonly trail: readonly NewGameStep[];
  /** Whether the rules step was opened: a game launched for the first time goes through it once. */
  readonly areRulesSeen: boolean;
  /** Team index of each seat, in seat order; emptied whenever the seats change. */
  readonly assignment: readonly number[];
  readonly teamNames: readonly string[];
  /** The name typed in the add-person form, or null while the form is closed. */
  readonly draftName: string | null;
  readonly asGuest: boolean;
}

/** What the player does while setting up the game. */
export type NewGameEvent =
  | { readonly type: 'rulesChanged'; readonly change: (rules: Rules) => Rules }
  | { readonly type: 'personToggled'; readonly person: Person }
  | { readonly type: 'guestRemoved'; readonly guest: Seat }
  | { readonly type: 'addOpened' }
  | { readonly type: 'draftNameChanged'; readonly name: string }
  | { readonly type: 'asGuestChosen'; readonly asGuest: boolean }
  | { readonly type: 'addClosed' }
  | { readonly type: 'seatAdded'; readonly seat: Seat }
  | { readonly type: 'stepOpened'; readonly step: NewGameStep }
  | { readonly type: 'stepClosed' }
  /** The person of this seat goes to the next team. */
  | { readonly type: 'memberMoved'; readonly seat: number }
  | { readonly type: 'teamRenamed'; readonly team: number; readonly name: string };

/** What a new game starts from: its rules and first step, and the table of the game it plays again. */
export interface NewGameSetup {
  readonly rules: Rules;
  readonly step: NewGameStep;
  readonly lineUp?: LineUp | undefined;
}

/** The new game on its first step, at the table given or an empty one, one unnamed team per team of the rules. */
export function newGameStart({ rules, step, lineUp }: Readonly<NewGameSetup>): NewGameState {
  return {
    rules,
    seats: lineUp?.seats ?? [],
    trail: [step],
    areRulesSeen: step === 'rules',
    assignment: lineUp?.assignment ?? [],
    teamNames: lineUp?.teamNames ?? Array.from({ length: teamCountOf(rules) }, () => ''),
    draftName: null,
    asGuest: false,
  };
}

/** The step on screen. */
export function stepOf({ trail }: Pick<NewGameState, 'trail'>): NewGameStep {
  return trail.at(-1) ?? 'players';
}

/** The step the main button opens, none when it starts the game: the teams of a team game, then the rules when `rulesDue` and not seen yet. */
export function nextStepOf(state: Pick<NewGameState, 'rules' | 'trail' | 'areRulesSeen'>, rulesDue: boolean): NewGameStep | undefined {
  if (stepOf(state) === 'players' && state.rules.teamPlay) return 'teams';

  return rulesDue && !state.areRulesSeen ? 'rules' : undefined;
}

/** The state after `event`; seating or unseating a player empties the team line-up. */
export function newGameReducer(state: Readonly<NewGameState>, event: Readonly<NewGameEvent>): NewGameState {
  switch (event.type) {
    case 'rulesChanged':
      return { ...state, rules: event.change(state.rules) };
    case 'personToggled':
      return { ...state, assignment: [], seats: toggleSeat(state.seats, event.person) };
    case 'guestRemoved':
      return { ...state, assignment: [], seats: state.seats.filter((s) => s !== event.guest) };
    case 'addOpened':
      return { ...state, draftName: '' };
    case 'draftNameChanged':
      return { ...state, draftName: event.name };
    case 'asGuestChosen':
      return { ...state, asGuest: event.asGuest };
    case 'addClosed':
      return { ...state, draftName: null };
    case 'seatAdded':
      return { ...state, assignment: [], seats: [...state.seats, event.seat], draftName: null };
    case 'stepOpened':
      return withStep(state, event.step);
    case 'stepClosed':
      return state.trail.length > 1 ? { ...state, trail: state.trail.slice(0, -1) } : state;
    case 'memberMoved':
      return { ...state, assignment: state.assignment.map((team, seat) => (seat === event.seat ? (team + 1) % state.teamNames.length : team)) };
    case 'teamRenamed':
      return { ...state, teamNames: state.teamNames.map((name, team) => (team === event.team ? event.name : name)) };
  }
}

/** `state` on `step`: back on it when it is already open, so the trail never loops. */
function withStep(state: Readonly<NewGameState>, step: NewGameStep): NewGameState {
  const opened = state.trail.indexOf(step);
  const trail = opened === -1 ? [...state.trail, step] : state.trail.slice(0, opened + 1);
  const areRulesSeen = state.areRulesSeen || step === 'rules';

  return { ...state, trail, areRulesSeen, assignment: step === 'teams' ? lineUpFor(state) : state.assignment };
}

function toggleSeat(seats: readonly Seat[], person: Readonly<Person>): readonly Seat[] {
  if (seats.some((s) => s.playerId === person.id)) return seats.filter((s) => s.playerId !== person.id);
  return [...seats, { playerId: person.id, color: avatarPlace(person.avatar) }];
}

/** The split survives going back to the players; a changed table starts from alternating teams. */
function lineUpFor(state: Readonly<NewGameState>): readonly number[] {
  if (state.assignment.length === state.seats.length) return state.assignment;
  return defaultTeams(state.seats.length, teamCountOf(state.rules));
}
