import { clampPoints } from '@/domain/game/scoreField';
import type { TarotContract, TarotDeal, TarotHandful, TarotOudler, TarotSide, TarotSlam, TarotSlamSide } from '@/domain/rulesets/tarot/tarot';
import { POINTS_PRESET, slamOf, slamToConfirm, TOTAL_POINTS } from '@/domain/rulesets/tarot/tarot';
import { dealPartnerId, tarotStage } from '@/domain/rulesets/tarot/tarotLineup';
import type { LineupPick } from './lineupReducer';
import { NO_PICK } from './lineupReducer';

/** What the Tarot sheet holds while a deal is entered, in the terms of its controls. */
export interface TarotEntry {
  readonly pick: LineupPick;
  readonly contract: TarotContract;
  readonly oudlers: ReadonlySet<TarotOudler>;
  /** The attack's points as typed. */
  readonly pointsText: string;
  readonly petitAuBout: TarotSide;
  readonly handful: TarotHandful;
  readonly slamAnnounced: boolean;
  /** The side confirmed to have taken every trick, kept with its side so changing the points never moves it. */
  readonly allTricksBy: TarotSlamSide | undefined;
}

/** A deal nobody has taken yet, on a garde. */
export const NEW_TAROT_ENTRY: TarotEntry = {
  pick: NO_PICK,
  contract: 'garde',
  oudlers: new Set(),
  pointsText: String(POINTS_PRESET),
  petitAuBout: 'none',
  handful: 'none',
  slamAnnounced: false,
  allTricksBy: undefined,
};

/** The attack's points as typed, a half point allowed. */
export function attackPoints({ pointsText }: Pick<TarotEntry, 'pointsText'>): number {
  return clampPoints(pointsText, TOTAL_POINTS, { halves: true });
}

/** The side whose slam the points and the contract leave to confirm. */
export function slamSideToConfirm(entry: TarotEntry): TarotSlamSide | undefined {
  return slamToConfirm(entry.contract, attackPoints(entry));
}

/** Whether the slam left to confirm is confirmed, for the side it is asked about. */
export function hasAllTricks(entry: TarotEntry): boolean {
  const side = slamSideToConfirm(entry);

  return side !== undefined && entry.allTricksBy === side;
}

/** The entry's slam, from its points, the announcement and the confirmation. */
export function entrySlam(entry: TarotEntry): TarotSlam {
  return slamOf({ contract: entry.contract, points: attackPoints(entry), announced: entry.slamAnnounced, allTricks: hasAllTricks(entry) });
}

/** The deal to score at a table of `seats`, once the attack is known: the taker alone or with their partner. */
export function dealOf(entry: TarotEntry, seats: number): TarotDeal | undefined {
  const lineup = { seats, ...entry.pick };
  const stage = tarotStage(lineup);
  if (!lineup.takerId || (stage !== 'alone' && stage !== 'pair')) return undefined;
  const partnerId = dealPartnerId(lineup);

  return {
    takerId: lineup.takerId,
    ...(partnerId === undefined ? {} : { partnerId }),
    contract: entry.contract,
    oudlers: entry.oudlers.size,
    points: attackPoints(entry),
    petitAuBout: entry.petitAuBout,
    handful: entry.handful,
    slam: entrySlam(entry),
  };
}

/** `held` with `oudler` taken out if it was in, put in otherwise. */
export function toggled(held: ReadonlySet<TarotOudler>, oudler: TarotOudler): ReadonlySet<TarotOudler> {
  const next = new Set(held);
  if (!next.delete(oudler)) next.add(oudler);

  return next;
}
