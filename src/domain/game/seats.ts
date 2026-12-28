import { isPermutation } from '@/lib/list';
import { entriesOf } from '@/lib/records';
import { DomainError } from '@/domain/errors';
import { traitsOf } from './calculators';
import { distinctColors, PALETTE_SIZE } from './colors';
import { withTable } from './dealer';
import type { ParticipantId, PlayerId } from './ids';
import { checkGuestName } from './newGame';
import { hasPlayer, isTeam } from './teams';
import type { ColorChoice, Game, Member, Participant } from './types';

/** The two sides of a two-sided game, first seat first. */
export type SeatPair = readonly [Participant, Participant];

/** The first side of a `SeatPair`, 0, or the second, 1. */
export type TeamIndex = 0 | 1;

/** Both sides of a `SeatPair`, in order. */
export const TEAM_INDEXES: readonly TeamIndex[] = [0, 1];

/**
 * The seat `seatId` of `game`. Ids handed back by the game's own calculators (problems, the leader
 * close to the target) always name one of its seats; anything else is a bug, so it throws.
 */
export function seatOf(game: Pick<Game, 'id' | 'participants'>, seatId: ParticipantId): Participant {
  const seat = game.participants.find((p) => p.id === seatId);
  if (!seat) throw new Error(`Seat ${seatId} is not in game ${game.id}`);
  return seat;
}

/** The two sides of a match or a two-team game; undefined unless the game has exactly two seats. */
export function seatPair(game: Pick<Game, 'participants'>): SeatPair | undefined {
  const [first, second, ...more] = game.participants;
  if (first === undefined || second === undefined || more.length > 0) return undefined;
  return [first, second];
}

/**
 * `game` with its seats in the order `seatIds` gives, the next round dealt by the same seat. Screens move one
 * seat at a time: any other list is a bug, and saving it would drop a seat, so it throws.
 */
export function withSeatOrder(game: Game, seatIds: readonly ParticipantId[]): Game {
  const byId = new Map(game.participants.map((p) => [p.id, p]));
  if (!isPermutation(seatIds, [...byId.keys()])) throw new Error(`Seat order ${seatIds.join(', ')} does not match game ${game.id}`);

  return withTable(
    game,
    seatIds.flatMap((id) => byId.get(id) ?? [])
  );
}

/**
 * The guest at seat `seatId`, with their name. Screens offer only guests: any other seat is a bug,
 * and linking it would lose who sat there, so it throws.
 */
export function guestSeat(
  game: Pick<Game, 'id' | 'participants'>,
  seatId: ParticipantId
): { readonly seat: Participant; readonly guestName: string } {
  const seat = game.participants.find((p) => p.id === seatId);
  if (!seat?.guestName) throw new Error(`Seat ${seatId} of game ${game.id} is not a guest`);
  return { seat, guestName: seat.guestName };
}

/** Whether the player already has a seat at the table, alone or in a team. */
export function isSeated(game: Pick<Game, 'participants'>, playerId: PlayerId): boolean {
  return game.participants.some((seat) => hasPlayer(seat, playerId));
}

/**
 * Refuses to link a guest to a player already at the table, who would then sit twice.
 * @throws DomainError `nameTaken`
 */
export function assertNotSeated(game: Pick<Game, 'participants'>, playerId: PlayerId): void {
  if (isSeated(game, playerId)) throw new DomainError('nameTaken');
}

/** The seats once the guest at `seatId` is the registered player `playerId`, keeping the seat's colour. */
export function linkGuest(seats: readonly Participant[], seatId: ParticipantId, playerId: PlayerId): Participant[] {
  return seats.map((p) => (p.id === seatId ? { id: p.id, playerId, color: p.color } : p));
}

/** The part of a game that says whether its table can change. */
type Table = Pick<Game, 'status' | 'participants' | 'rulesSnapshot'>;

/** Whether players can join or leave: the game is running, every seat is one person, and its sheet takes any number of them. */
export function isTableOpen(game: Table): boolean {
  if (game.status !== 'running' || game.participants.some(isTeam)) return false;
  return traitsOf(game.rulesSnapshot).openTable;
}

/** Whether a seat can be added: the table is open and below the game's most players. */
export function canAddSeat(game: Table): boolean {
  return isTableOpen(game) && game.participants.length < game.rulesSnapshot.maxPlayers;
}

/** Whether a seat can be removed: the table is open and keeps the game's fewest players, one at least. */
export function canRemoveSeat(game: Table): boolean {
  return isTableOpen(game) && game.participants.length > Math.max(1, game.rulesSnapshot.minPlayers);
}

/**
 * The game with `member` seated last, on `color` or the first colour nobody wears. Screens offer
 * the choice only where `canAddSeat`: another call is a bug, so it throws.
 * @throws DomainError `nameRequired` for a blank guest name, `nameTaken` for a guest named like one at the table or a player seated already.
 */
export function withAddedSeat(
  game: Game,
  { member, id, color }: { readonly member: Member; readonly id: ParticipantId; readonly color: ColorChoice }
): Game {
  if (!canAddSeat(game)) throw new Error(`Game ${game.id} cannot take another seat`);
  if (member.guestName !== undefined) assertFreeGuestName(game, member.guestName);
  else assertNotSeated(game, member.playerId);

  return withTable(game, distinctColors([...game.participants, { id, color, ...member }], PALETTE_SIZE));
}

/** @throws DomainError `nameRequired` for a blank name, `nameTaken` for a guest of the table with the same name. */
function assertFreeGuestName(game: Pick<Game, 'participants'>, name: string): void {
  if (name.trim() === '') throw new DomainError('nameRequired');
  checkGuestName(game.participants, name);
}

/**
 * The game without seat `seatId`, whose points leave its rounds with it; a dealer who leaves
 * hands the deal to the seat after. Screens offer it only where `canRemoveSeat`: another call is a bug, so it throws.
 */
export function withoutSeat(game: Game, seatId: ParticipantId): Game {
  if (!canRemoveSeat(game)) throw new Error(`Game ${game.id} cannot lose a seat`);
  const leaving = seatOf(game, seatId);
  const rounds = game.rounds.map((r) => ({ ...r, scores: Object.fromEntries(entriesOf(r.scores).filter(([id]) => id !== seatId)) }));
  const participants = game.participants.filter((p) => p !== leaving);

  return withTable({ ...game, rounds }, participants);
}
