import { traitsOf } from '@/domain/game/calculators';
import type { ParticipantId } from '@/domain/game/ids';
import type { DealRecord, Game, GameRound, Participant } from '@/domain/game/types';
import { sameData } from '@/lib/equal';
import type { BeloteDeal, BeloteResult, Trump } from './belote';
import { announcementTotal, carriedFrom, DEAL_POINTS, scoreDeal } from './belote';

/** Scoring a recorded deal, and checking that a round holds what its deal scores. */

/** What a deal scores: each seat's points, and the points a litige holds for the next deal. */
export interface DealScore {
  readonly scores: Readonly<Record<ParticipantId, number>>;
  readonly held?: number;
}

/** What keeps a round from holding with its deal: the field at fault, from the round, and why. */
export interface DealProblem {
  readonly path: string;
  readonly reason: string;
}

/** The card points a capot gives the taker: all of them when it made the capot, none when the defence did. */
export const CAPOT_TAKER_POINTS = { taker: DEAL_POINTS, defense: 0 } as const;

/** A deal as a sheet holds it: a trump not chosen is undefined, a seat may hold 0 belotes or no announcements. */
export interface DealInput extends Omit<DealRecord, 'trump'> {
  readonly trump: Trump | undefined;
}

/**
 * The record a round keeps for a deal entered on a sheet, in the one form it is stored in: seats holding no belote
 * or announcement and a trump not chosen left out, a capot written as the card points it gives (decision 0040).
 */
export function recordedDealOf({ trump, belotes, announced, takerPoints, capot, ...rest }: Readonly<DealInput>): DealRecord {
  return {
    ...rest,
    takerPoints: capot === 'none' ? takerPoints : CAPOT_TAKER_POINTS[capot],
    capot,
    ...(trump === undefined ? {} : { trump }),
    belotes: Object.fromEntries(Object.entries(belotes).filter(([, count]) => count > 0)),
    announced: Object.fromEntries(Object.entries(announced).filter(([, list]) => list.length > 0)),
  };
}

const NOT_A_SEAT = 'names a seat not in the game';
/** Scoring a classic Belote deal reads no bid. */
const NO_BID = { contract: 0, coinche: 'none' } as const;

/**
 * What `deal` scores at `game`'s table when the round before held `carried` points.
 * @throws Error when the deal does not fit the game, which no sheet enters.
 */
export function scoreOfDeal(game: Pick<Game, 'id' | 'participants' | 'rulesSnapshot'>, deal: Readonly<DealRecord>, carried: number): DealScore {
  const result = resultOfDeal(game, deal, carried);

  return { scores: { [deal.taker]: result.taker, [defenseOf(game, deal).id]: result.defense }, ...(result.held ? { held: result.held } : {}) };
}

/**
 * What `deal` scores at `game`'s table, from the taker's side, with whether it was made: what a sheet shows of a
 * deal before it is saved, and what `scoreOfDeal` splits by seat.
 * @throws Error when the deal does not fit the game, which no sheet enters.
 */
export function resultOfDeal(game: Pick<Game, 'id' | 'participants' | 'rulesSnapshot'>, deal: Readonly<DealRecord>, carried: number): BeloteResult {
  const defense = defenseOf(game, deal);

  return scoreDeal(game.rulesSnapshot, { deal: beloteDealOf(deal, defense.id), bid: deal.bid ?? NO_BID, carried });
}

/** The seat that defends `deal`; the deal must fit the game. */
function defenseOf(game: Pick<Game, 'id' | 'participants' | 'rulesSnapshot'>, deal: Readonly<DealRecord>): Participant {
  const misfit = dealMisfitOf(game, deal);
  const defense = game.participants.find((seat) => seat.id !== deal.taker);
  if (misfit || !defense) throw new Error(`Deal does not fit game ${game.id}: ${misfit?.reason ?? 'no defence'}`);

  return defense;
}

/**
 * What is wrong between `round` and the deal it keeps, if anything: the deal does not fit the table or the
 * calculator, or the round's scores or held points are not those the deal gives today with what the round
 * before held. The second is no fault of the stored game: the round keeps what it was played with (decision 0040).
 */
export function dealProblemOf(
  game: Pick<Game, 'id' | 'participants' | 'rounds' | 'rulesSnapshot'>,
  round: Readonly<GameRound>
): DealProblem | undefined {
  const { deal } = round;
  if (!deal) return undefined;
  const misfit = dealMisfitOf(game, deal);
  if (misfit) return misfit;
  const { scores, held } = scoreOfDeal(game, deal, carriedFrom(game.rulesSnapshot, game.rounds[round.index - 2]));
  if (!sameData(round.scores, scores)) return { path: 'scores', reason: 'not the scores its deal gives' };
  if ((round.held ?? 0) !== (held ?? 0)) return { path: 'held', reason: 'not the points its deal holds' };

  return undefined;
}

/** What keeps `deal` from fitting the game's calculator and two seats; the field at fault is named from its round. */
export function dealMisfitOf(game: Pick<Game, 'participants' | 'rulesSnapshot'>, deal: Readonly<DealRecord>): DealProblem | undefined {
  const { calculator } = game.rulesSnapshot;
  if (!traitsOf(game.rulesSnapshot).keepsDeal) return { path: 'deal', reason: 'its calculator keeps no deal' };
  if (game.participants.length !== 2) return { path: 'deal', reason: 'not a table of two seats' };
  const isSeat = (id: string): boolean => game.participants.some((seat) => seat.id === id);
  if (!isSeat(deal.taker)) return { path: 'deal.taker', reason: NOT_A_SEAT };
  if (!Object.keys(deal.belotes).every(isSeat)) return { path: 'deal.belotes', reason: NOT_A_SEAT };
  if (!Object.keys(deal.announced).every(isSeat)) return { path: 'deal.announced', reason: NOT_A_SEAT };
  if ((calculator === 'coinche') !== (deal.bid !== undefined)) {
    return { path: 'deal.bid', reason: calculator === 'coinche' ? 'a Coinche deal has a bid' : 'a Belote deal has no bid' };
  }
  if (calculator === 'belote' && (deal.trump === 'noTrump' || deal.trump === 'allTrump')) {
    return { path: 'deal.trump', reason: 'not a suit, the only trumps of classic Belote' };
  }

  return undefined;
}

/** The deal as the scoring reads it: from the taker's side, announcements as their points. */
function beloteDealOf(deal: Readonly<DealRecord>, defense: ParticipantId): BeloteDeal {
  const belotes = (seat: ParticipantId): number => deal.belotes[seat] ?? 0;
  const announced = (seat: ParticipantId): number => announcementTotal(deal.announced[seat] ?? [], deal.trump);

  return {
    points: deal.takerPoints,
    capot: deal.capot,
    belotes: { taker: belotes(deal.taker), defense: belotes(defense) },
    announcements: { taker: announced(deal.taker), defense: announced(defense) },
  };
}
