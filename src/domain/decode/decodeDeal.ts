import { at, decoded, field, keyOf, oneOf, optional, readList, readObject, readString, readWhole, recordOf, Refused } from './reader';
import type { Decoded } from './reader';
import { toParticipantId } from '@/domain/game/ids';
import type { ParticipantId } from '@/domain/game/ids';
import type { DealRecord } from '@/domain/game/types';
import {
  announcementValues,
  COINCHE_BIDS,
  COINCHE_MULTIPLIER,
  COINCHE_TRUMPS,
  DEAL_POINTS,
  maxBelotes,
  MOST_ANNOUNCEMENTS,
} from '@/domain/rulesets/belote/belote';
import type { Announcement, Trump } from '@/domain/rulesets/belote/belote';
import { CAPOT_TAKER_POINTS } from '@/domain/rulesets/belote/recordedDeal';

const MOST_BELOTES = maxBelotes('allTrump');

/** `v` as a deal of a round, or the refusal that a stored game holding it would meet: what a service checks before it writes one. */
export const decodeDeal = (v: unknown): Decoded<DealRecord> => decoded(dealRecordOf, v);

/** The deal of a Belote or Coinche round, which only holds together with its game (checkConsistency). */
export function dealRecordOf(v: unknown): DealRecord {
  return recordOf(v, (d) => {
    const { trump } = optional(d, 'trump', oneOf(...COINCHE_TRUMPS));
    const takerPoints = field(d, 'takerPoints', readWhole(0, DEAL_POINTS));
    const capot = field(d, 'capot', oneOf('taker', 'defense', 'none'));
    if (capot !== 'none' && takerPoints !== CAPOT_TAKER_POINTS[capot]) throw new Refused('not the card points a capot gives', 'takerPoints');
    const belotes = field(d, 'belotes', beloteCountsOf);
    if (Object.values(belotes).reduce((sum, n) => sum + n, 0) > maxBelotes(trump)) throw new Refused('more belotes than the trump has', 'belotes');
    return {
      taker: field(d, 'taker', (id) => toParticipantId(readString(id))),
      takerPoints,
      capot,
      ...(trump === undefined ? {} : { trump }),
      belotes,
      announced: field(d, 'announced', (announced) => announcementsOf(announced, trump)),
      ...optional(d, 'bid', bidOf),
    };
  });
}

/** The belotes each seat holds: a seat holding none is left out, as a sheet may have written it with a 0 (decision 0039). */
function beloteCountsOf(v: unknown): Record<ParticipantId, number> {
  const counts = Object.entries(readObject(v)).map(([id, n]): [string, number] => at(id, () => [id, readWhole(0, MOST_BELOTES)(n)]));
  return Object.fromEntries(counts.filter(([, n]) => n > 0));
}

/** The announcements each seat made, which the trump allows: a seat with none is left out, as a sheet may have written it with an empty list. */
function announcementsOf(v: unknown, trump: Trump | undefined): Record<ParticipantId, Announcement[]> {
  const readAnnouncement = oneOf(...announcementValues(trump).map((a) => a.key));
  const lists = Object.entries(readObject(v)).map(([id, keys]): [string, Announcement[]] =>
    at(id, () => {
      const list = readList(keys);
      if (list.length > MOST_ANNOUNCEMENTS) throw new Refused(`more than ${MOST_ANNOUNCEMENTS} announcements`);
      return [id, list.map((key, i) => at(i, () => readAnnouncement(key)))];
    })
  );
  return Object.fromEntries(lists.filter(([, list]) => list.length > 0));
}

const bidOf = (v: unknown): NonNullable<DealRecord['bid']> =>
  recordOf(v, (b) => ({ contract: field(b, 'contract', oneOf(...COINCHE_BIDS)), coinche: field(b, 'coinche', keyOf(COINCHE_MULTIPLIER)) }));
