import type { PlayerId } from './ids';
import type { Member, NewSeat, Participant, Rules } from './types';

/** Who sits in a seat, and the starting split of players into teams; a team is a seat (decision 0003). */

/** Whether this seat is a team: its name is then the players' to choose, singular or plural. */
export function isTeam(participant: Pick<Participant, 'members'>): boolean {
  return participant.members !== undefined;
}

/** Whether this seat is the player, or a team the player belongs to. */
export function hasPlayer(participant: Participant, playerId: PlayerId): boolean {
  return participant.playerId === playerId || !!participant.members?.some((m) => m.playerId === playerId);
}

/** The registered players behind a seat: the player, or a team's registered members. */
export function playerIdsOf(participant: Participant): PlayerId[] {
  if (participant.members) return participant.members.flatMap((m) => (m.playerId ? [m.playerId] : []));
  return participant.playerId ? [participant.playerId] : [];
}

/** Whether a guest sits at this seat (alone or in a team), before the game gives it an id or after. */
export function hasGuest(participant: Participant | NewSeat): boolean {
  return participant.members ? participant.members.some((m) => !m.playerId) : !participant.playerId;
}

/** Teams a team game splits into when its rules name no number. */
const DEFAULT_TEAM_COUNT = 2;

/** How many teams a team game splits into. */
export function teamCountOf(rules: Pick<Rules, 'teamCount'>): number {
  return rules.teamCount ?? DEFAULT_TEAM_COUNT;
}

/** Whether each of the `teamCount` teams has at least one player, `assignment[i]` being player i's team. */
export function isEveryTeamFilled(assignment: readonly number[], teamCount: number): boolean {
  return Array.from({ length: teamCount }, (_, team) => assignment.includes(team)).every(Boolean);
}

/** Starting split of `players` seats into `teams` teams: alternating, as people usually sit. */
export function defaultTeams(players: number, teams: number): number[] {
  return Array.from({ length: players }, (_, i) => i % teams);
}

/**
 * Team seats from the chosen players: `assignment[i]` is the team of `members[i]`. Empty teams are
 * dropped; a blank name falls back to the players' names when displayed.
 */
export function buildTeams(members: readonly Member[], assignment: readonly number[], names: readonly string[]): NewSeat[] {
  return names
    .map((name, team) => ({
      color: team,
      members: members.filter((_, i) => assignment[i] === team).map(identityOf),
      ...(name.trim() ? { teamName: name.trim() } : {}),
    }))
    .filter((t) => t.members.length > 0);
}

/** Who `member` is and nothing more: a seat passed as a member would carry its colour into the stored team. */
function identityOf(member: Member): Member {
  return member.playerId === undefined ? { guestName: member.guestName } : { playerId: member.playerId };
}
