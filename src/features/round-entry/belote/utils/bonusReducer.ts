import type { ParticipantId } from '@/domain/game/ids';
import type { Announcement, Trump } from '@/domain/rulesets/belote/belote';
import { addBelote, announcementsFor, fitBelotes, MOST_ANNOUNCEMENTS } from '@/domain/rulesets/belote/belote';
import { entriesOf } from '@/lib/records';

/** The trump and what each team holds with it, by team id so it stays with the team when the taker changes. */
export interface BeloteBonuses {
  readonly trump: Trump | undefined;
  readonly belotes: Readonly<Record<ParticipantId, number>>;
  readonly announced: Readonly<Record<ParticipantId, readonly Announcement[]>>;
}

/** A trump picked, or a belote or an announcement added to a team or taken back. */
export type BonusAction =
  | { readonly type: 'pickTrump'; readonly trump: Trump }
  | { readonly type: 'addBelote'; readonly teamId: ParticipantId }
  | { readonly type: 'removeBelote'; readonly teamId: ParticipantId }
  | { readonly type: 'announce'; readonly teamId: ParticipantId; readonly announcement: Announcement }
  | { readonly type: 'withdraw'; readonly teamId: ParticipantId; readonly index: number };

/** The starting bonuses: no trump chosen, nothing held. */
export const NO_BONUSES: BeloteBonuses = { trump: undefined, belotes: {}, announced: {} };

/** Whether team `teamId` can hold one more announcement: a deal keeps at most `MOST_ANNOUNCEMENTS` for a seat. */
export function canAnnounce({ announced }: Readonly<BeloteBonuses>, teamId: ParticipantId): boolean {
  return (announced[teamId]?.length ?? 0) < MOST_ANNOUNCEMENTS;
}

/** The bonuses after `action`; a new trump refits the belotes and announcements it changes the worth of. */
export function bonusReducer(bonuses: BeloteBonuses, action: BonusAction): BeloteBonuses {
  const { trump, belotes, announced } = bonuses;
  switch (action.type) {
    case 'pickTrump':
      return {
        trump: action.trump,
        belotes: fitBelotes(belotes, action.trump),
        announced: Object.fromEntries(entriesOf(announced).map(([teamId, keys]) => [teamId, announcementsFor(keys, action.trump)])),
      };
    case 'addBelote':
      return { ...bonuses, belotes: addBelote(belotes, action.teamId, trump) };
    case 'removeBelote':
      return { ...bonuses, belotes: { ...belotes, [action.teamId]: Math.max(0, (belotes[action.teamId] ?? 0) - 1) } };
    case 'announce':
      return canAnnounce(bonuses, action.teamId)
        ? { ...bonuses, announced: { ...announced, [action.teamId]: [...(announced[action.teamId] ?? []), action.announcement] } }
        : bonuses;
    case 'withdraw':
      return { ...bonuses, announced: { ...announced, [action.teamId]: (announced[action.teamId] ?? []).filter((_, i) => i !== action.index) } };
  }
}
