import type { ParticipantId } from '@/domain/game/ids';
import type { SeatPair, TeamIndex } from '@/domain/game/seats';
import { seatPair } from '@/domain/game/seats';
import type { DealRecord, Game } from '@/domain/game/types';
import type { Coinche } from '@/domain/rulesets/belote/belote';
import { DEAL_POINTS, takerCardPoints } from '@/domain/rulesets/belote/belote';
import { recordedDealOf } from '@/domain/rulesets/belote/recordedDeal';
import type { BeloteBonuses } from './bonusReducer';
import { NO_BONUSES } from './bonusReducer';

/** What the Belote and Coinche sheet holds while a deal is entered, in the terms of its controls. */
export interface DealDraft {
  /** The team that takes, none until one is chosen. */
  readonly takerId: ParticipantId | undefined;
  /** The left team's card points; the right team has the rest of the 162, whoever takes. */
  readonly left: number;
  /** The team that took every trick. */
  readonly capot: TeamIndex | undefined;
  /** Coinche only: the contract and its coinche. */
  readonly contract: number;
  readonly coinche: Coinche;
  readonly bonuses: BeloteBonuses;
}

/** The draft of a deal not entered yet: an even split, a contract of 100, nothing held. */
export const NEW_DEAL_DRAFT: DealDraft = {
  takerId: undefined,
  left: DEAL_POINTS / 2,
  capot: undefined,
  contract: 100,
  coinche: 'none',
  bonuses: NO_BONUSES,
};

/**
 * The draft a sheet starts from: the deal round `editIndex` (1-based) keeps, or a new deal when no round is
 * corrected or the round keeps none.
 */
export function initialDraftOf(game: Pick<Game, 'participants' | 'rounds'> | undefined, editIndex: number | undefined): DealDraft {
  const deal = editIndex === undefined ? undefined : game?.rounds[editIndex - 1]?.deal;
  const teams = game && seatPair(game);

  return deal && teams ? draftOfDeal(deal, teams) : NEW_DEAL_DRAFT;
}

/** The game as the deal being entered sees it: all its rounds for a new deal, those before round `editIndex` for a correction. */
export function gameBeforeDeal(game: Readonly<Game>, editIndex: number | undefined): Game {
  return editIndex === undefined ? game : { ...game, rounds: game.rounds.slice(0, editIndex - 1) };
}

/** The record of the deal `draft` holds, in the form a round keeps it; none until a team takes. */
export function recordOfDraft(
  { takerId, left, capot, contract, coinche, bonuses }: Readonly<DealDraft>,
  teams: SeatPair,
  isCoinche: boolean
): DealRecord | undefined {
  if (!takerId) return undefined;

  return recordedDealOf({
    taker: takerId,
    takerPoints: takerCardPoints(left, takerId === teams[0].id),
    capot: capotSideOf(capot, takerId, teams),
    ...bonuses,
    ...(isCoinche ? { bid: { contract, coinche } } : {}),
  });
}

/** Which side made the capot, from the taker's. */
function capotSideOf(capot: TeamIndex | undefined, takerId: ParticipantId, teams: SeatPair): DealRecord['capot'] {
  if (capot === undefined) return 'none';

  return teams[capot].id === takerId ? 'taker' : 'defense';
}

/** The team that made the capot of `deal`, none without one. */
function capotTeamOf(deal: Readonly<DealRecord>, teams: SeatPair): TeamIndex | undefined {
  if (deal.capot === 'none') return undefined;
  const capotId = deal.capot === 'taker' ? deal.taker : teams.find((team) => team.id !== deal.taker)?.id;

  return capotId === teams[0].id ? 0 : 1;
}

/**
 * The draft that gives back `deal` through `recordOfDraft`. A capot is stored as the card points it gives, so the
 * split starts even for it, which is where a draft that sets a capot and takes it back would stand.
 */
export function draftOfDeal(deal: Readonly<DealRecord>, teams: SeatPair): DealDraft {
  return {
    takerId: deal.taker,
    left: deal.capot === 'none' ? takerCardPoints(deal.takerPoints, deal.taker === teams[0].id) : NEW_DEAL_DRAFT.left,
    capot: capotTeamOf(deal, teams),
    contract: deal.bid?.contract ?? NEW_DEAL_DRAFT.contract,
    coinche: deal.bid?.coinche ?? NEW_DEAL_DRAFT.coinche,
    bonuses: { trump: deal.trump, belotes: deal.belotes, announced: deal.announced },
  };
}
