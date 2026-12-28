import type { ParticipantId } from '@/domain/game/ids';
import type { NameOf } from '@/domain/game/participants';
import { totalOf } from '@/domain/game/scoring';
import type { Participant } from '@/domain/game/types';
import type { Announcement, BeloteResult, TeamSide } from '@/domain/rulesets/belote/belote';
import { addBelote, announcementTotal, announcementValues, BELOTE_BONUS, maxBelotes } from '@/domain/rulesets/belote/belote';
import type { DealVerdictView } from '@/features/round-entry/utils/dealVerdict';
import type { Dict } from '@/i18n';
import type { BeloteBonuses, BonusAction } from './bonusReducer';
import { canAnnounce } from './bonusReducer';

/** What the Belote and Coinche deal sheet shows, worked out from the deal's facts (decision 0009). */

/** A team's name, colour and part in the deal, the announcements it can add and holds, and its score. */
export interface TeamColumnModel {
  readonly team: Participant;
  readonly name: string;
  /** Undefined until a team takes. */
  readonly role: TeamSide | undefined;
  readonly onTake: () => void;
  readonly offers: readonly AnnouncementOffer[];
  readonly held: readonly AnnouncementAction[];
  /** Whether the team holds the most announcements a deal keeps, so every announcement offer is disabled. */
  readonly announcementsFull: boolean;
  readonly bonus: number;
  readonly score: number | undefined;
  /** The team's total once this deal is added. */
  readonly total: number;
}

/** An announcement, or the belote the players call aloud. */
export type HeldKey = Announcement | 'belote';

/** A button that adds an announcement, or a held one that a press takes back. */
export interface AnnouncementAction {
  readonly key: HeldKey;
  readonly onPress: () => void;
}

/** An announcement a team can add, its points, and whether its button is disabled. */
export interface AnnouncementOffer extends AnnouncementAction {
  readonly points: number;
  readonly disabled: boolean;
}

/** A team's column, keyed by its seat. */
export type TeamColumnView = TeamColumnModel & { readonly teamId: ParticipantId };

/** What a team's column is built from. */
export interface ColumnInput {
  readonly team: Participant;
  readonly name: NameOf;
  readonly takerId: ParticipantId | undefined;
  readonly bonuses: BeloteBonuses;
  readonly scores: Readonly<Record<ParticipantId, number>> | undefined;
  readonly before: Readonly<Record<ParticipantId, number>>;
  readonly dispatch: (action: BonusAction) => void;
  readonly onTake: () => void;
}

function belotesOf(bonuses: BeloteBonuses, teamId: ParticipantId | undefined): number {
  return teamId ? (bonuses.belotes[teamId] ?? 0) : 0;
}

function announcedPoints(bonuses: BeloteBonuses, teamId: ParticipantId | undefined): number {
  return teamId ? announcementTotal(bonuses.announced[teamId] ?? [], bonuses.trump) : 0;
}

/** A team's column: what it can announce, what it holds, and its score. */
export function columnOf({ team, name, takerId, bonuses, scores, before, dispatch, onTake }: Readonly<ColumnInput>): TeamColumnView {
  const teamId = team.id;
  const { trump } = bonuses;
  const announcementsFull = !canAnnounce(bonuses, teamId);
  const offers: AnnouncementOffer[] = announcementValues(trump).map((v) => ({
    key: v.key,
    points: v.points,
    disabled: announcementsFull,
    onPress: () => dispatch({ type: 'announce', teamId, announcement: v.key }),
  }));
  if (maxBelotes(trump) > 0) {
    const full = addBelote(bonuses.belotes, teamId, trump) === bonuses.belotes;
    offers.unshift({ key: 'belote', points: BELOTE_BONUS, disabled: full, onPress: () => dispatch({ type: 'addBelote', teamId }) });
  }
  const held: AnnouncementAction[] = [
    ...Array.from({ length: belotesOf(bonuses, teamId) }, () => ({
      key: 'belote' as const,
      onPress: () => dispatch({ type: 'removeBelote', teamId }),
    })),
    ...(bonuses.announced[teamId] ?? []).map((key, index) => ({ key, onPress: () => dispatch({ type: 'withdraw', teamId, index }) })),
  ];
  return {
    teamId,
    name: name(team),
    team,
    role: roleOf(takerId, teamId),
    onTake,
    offers,
    held,
    announcementsFull,
    bonus: belotesOf(bonuses, teamId) * BELOTE_BONUS + announcedPoints(bonuses, teamId),
    score: scores?.[teamId],
    total: totalOf(before, teamId) + (scores?.[teamId] ?? 0),
  };
}

/** Undefined until a team takes. */
function roleOf(takerId: ParticipantId | undefined, teamId: ParticipantId): TeamSide | undefined {
  if (!takerId) return undefined;
  return teamId === takerId ? 'taker' : 'defense';
}

/** The bid card's title: the taker's contract, or the bare word before anyone takes. */
export function bidTitleOf(tr: Dict, takerName: string | undefined, bidText: string): string {
  return takerName ? tr.belote.contractOf(takerName, bidText) : tr.belote.contract;
}

/** The deal's verdict: no taker chosen, made, a litige holding the points, or failed. */
export function verdictOf(tr: Dict, isCoinche: boolean, result: BeloteResult | undefined): DealVerdictView {
  if (!result) return { text: tr.belote.pickTaker, tone: 'muted' };
  if (result.made) return { text: isCoinche ? tr.belote.made : tr.belote.madeBelote, tone: 'success' };
  if (result.held) return { text: tr.belote.litige(result.held), tone: 'plain' };
  return { text: (isCoinche ? tr.belote.failedCoinche : tr.belote.failed)(result.defense), tone: 'danger' };
}
