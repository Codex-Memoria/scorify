import { isTeam } from './teams';
import type { Game, Member, Participant } from './types';

/** Who deals and cuts each round with a rotating dealer; in team games the deal alternates teams (decision 0003). */

/** Who deals a round: the seat, and in a team game the team member who deals. */
export interface DealerSeat {
  readonly participant: Participant;
  /** In a team game, the team member who deals. */
  readonly member?: Member;
}

type Dealing = Pick<Game, 'participants' | 'firstDealerId' | 'firstDealerSeat' | 'rulesSnapshot'>;

/** What a change of table reads and writes. */
type DealtTable = Dealing & Pick<Game, 'id' | 'rounds'>;

/**
 * Who deals round `round` (1-based) with a rotating dealer, or undefined without one. Worked out from the
 * round number and the current seating order: a change of table goes through `withTable`, which keeps the next dealer.
 */
export function dealerSeatFor(game: Dealing, round: number): DealerSeat | undefined {
  if (!game.rulesSnapshot.rotatingDealer) return undefined;
  const seats = dealingSeats(game.participants);
  return seats[wrapped(firstSeat(game, seats) + round - 1, seats.length)];
}

/** Who deals the next round and holds no card in it, at a table with more players than the `playing` the game seats; undefined otherwise. */
export function restingDealer(game: Dealing & Pick<Game, 'rounds'>, playing: number): Participant | undefined {
  return game.participants.length > playing ? dealerSeatFor(game, game.rounds.length + 1)?.participant : undefined;
}

/** `place` counted round a table of `size` seats. */
function wrapped(place: number, size: number): number {
  return ((place % size) + size) % size;
}

/**
 * Seating order for dealing: each participant, or in a team game the players alternating between
 * teams as they sit (first of team 1, first of team 2, second of team 1…).
 */
function dealingSeats(participants: readonly Participant[]): DealerSeat[] {
  if (!hasTeams(participants)) return participants.map((participant) => ({ participant }));
  const longest = Math.max(...participants.map((p) => p.members?.length ?? 0));
  const seats: DealerSeat[] = [];
  for (let k = 0; k < longest; k++) {
    for (const participant of participants) {
      const member = participant.members?.[k];
      if (member) seats.push({ participant, member });
    }
  }
  return seats;
}

function firstSeat(game: Dealing, seats: readonly DealerSeat[]) {
  if (hasTeams(game.participants)) return game.firstDealerSeat ?? 0;
  return Math.max(
    0,
    seats.findIndex((s) => s.participant.id === game.firstDealerId)
  );
}

function hasTeams(participants: readonly Participant[]): boolean {
  return participants.some(isTeam);
}

/** The seat (player or team) dealing round `round`. */
export function dealerFor(game: Dealing, round: number): Participant | undefined {
  return dealerSeatFor(game, round)?.participant;
}

/**
 * `game` with `participants` at its table, the next round still dealt by the same seat, or by the one
 * after it when it left: the first dealer moves, the rotation being counted from it.
 * @throws Error when no seat of the table stays, which no screen offers.
 */
export function withTable<G extends DealtTable>(game: G, participants: readonly Participant[]): G {
  const table = { ...game, participants };
  if (!game.rulesSnapshot.rotatingDealer && game.firstDealerId === undefined) return table;
  const before = dealingSeats(game.participants);
  const after = dealingSeats(participants);
  const played = game.rounds.length;
  const next = wrapped(firstSeat(game, before) + played, before.length);
  const places = [...before.slice(next), ...before.slice(0, next)].map((seat) => placeOf(seat, after));
  const place = places.find((found) => found !== -1);
  if (place === undefined) throw new Error(`Game ${game.id} keeps no seat of its table`);

  return { ...table, ...firstDealerAt(participants, after, wrapped(place - played, after.length)) };
}

/** Where `seat` deals among `seats`, -1 when it does not. */
function placeOf({ participant, member }: DealerSeat, seats: readonly DealerSeat[]): number {
  return seats.findIndex((other) => other.participant.id === participant.id && other.member === member);
}

/** The first dealer as a game stores it: the seat's id, or its place when teams deal player by player. */
function firstDealerAt(
  participants: readonly Participant[],
  seats: readonly DealerSeat[],
  place: number
): Pick<Game, 'firstDealerId' | 'firstDealerSeat'> {
  if (hasTeams(participants)) return { firstDealerSeat: place };
  const dealer = seats[place];

  return dealer ? { firstDealerId: dealer.participant.id } : {};
}

/** Moves the dealing rotation one seat along: the deal of every round, the current one included, goes to the next seat. */
export function passDeal(game: Dealing): Pick<Game, 'firstDealerId' | 'firstDealerSeat'> {
  const seats = dealingSeats(game.participants);
  const first = (firstSeat(game, seats) + 1) % Math.max(1, seats.length);

  return firstDealerAt(game.participants, seats, first);
}

/** The seat that cuts round `round`: the one before the dealer in playing order, which runs counter-clockwise. */
export function cutterFor(game: Dealing, round: number): Participant | undefined {
  return dealerFor(game, round - 1);
}
