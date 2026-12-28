import { distinctColors, PALETTE_SIZE, withLiveColors } from './colors';
import { playerIdsOf, teamCountOf } from './teams';
import type { Game, Member, NewSoloSeat, Participant, Player, SeatWithout } from './types';

/** What names a seat, or one member of a team such as the dealer. */
export type Named = SeatWithout<'id' | 'color'>;

/** Names a seat for display. */
export type NameOf = (p: Named) => string;

/**
 * Names seats: the team name or its players joined with « & », the guest's name, or the registered
 * player's current name. `deleted` is shown for a player removed since the game. The players are
 * indexed once, for every seat named with the result.
 */
export function participantNamer(players: readonly Player[], deleted: string): NameOf {
  const names = new Map(players.map((x) => [x.id, x.name]));
  const memberName = (m: Member): string => {
    if (m.guestName) return m.guestName;
    return (m.playerId === undefined ? undefined : names.get(m.playerId)) ?? deleted;
  };
  return (p) => (p.members ? (p.teamName ?? p.members.map(memberName).join(' & ')) : memberName(p));
}

/** A table before its game starts: who sits, and in a team game the team of each seat and the name of each team, blank without one. */
export interface LineUp {
  readonly seats: readonly NewSoloSeat[];
  readonly assignment: readonly number[];
  readonly teamNames: readonly string[];
}

/**
 * The line-up of a rematch: the people of `game`, guests included, in the same teams, each registered player in
 * their current colour. A player deleted since is left out, since nobody can be picked in their place.
 */
export function rematchLineUp(game: Readonly<Game>, players: readonly Pick<Player, 'id' | 'avatar'>[]): LineUp {
  const registered = new Set(players.map((p) => p.id));
  const people = withLiveColors(game, players, PALETTE_SIZE)
    .participants.flatMap(peopleOf)
    .filter(({ seat }) => seat.playerId === undefined || registered.has(seat.playerId));
  const names = game.participants.map((p) => p.teamName ?? '');
  const teamCount = teamCountOf(game.rulesSnapshot);

  return {
    seats: distinctColors(
      people.map(({ seat }) => seat),
      PALETTE_SIZE
    ),
    assignment: game.rulesSnapshot.teamPlay ? people.map(({ team }) => team) : [],
    teamNames: Array.from({ length: teamCount }, (_, team) => (game.rulesSnapshot.teamPlay ? (names[team] ?? '') : '')),
  };
}

/** Who sits at the seat of rank `team`, one by one; a team's members take its colour until the line-up tells them apart. */
function peopleOf({ id: _id, ...seat }: Participant, team: number): { readonly seat: NewSoloSeat; readonly team: number }[] {
  if (!seat.members) return [{ seat, team }];

  return seat.members.map((member) => ({ seat: { ...member, color: seat.color }, team }));
}

/** Whether every registered player of the game is still registered, so a rematch seats nobody deleted since. */
export function isEveryPlayerRegistered(game: Pick<Game, 'participants'>, players: readonly Pick<Player, 'id'>[]): boolean {
  const registered = new Set(players.map((p) => p.id));
  return game.participants.flatMap(playerIdsOf).every((id) => registered.has(id));
}
