import { dealerSeatFor } from '@/domain/game/dealer';
import type { ParticipantId } from '@/domain/game/ids';
import type { NameOf } from '@/domain/game/participants';
import type { RoundDraft, RoundSetup } from '@/domain/game/roundDraft';
import type { ScoreFieldTone } from '@/domain/game/scoreField';
import { isFlexibleScore, scoreFieldTone } from '@/domain/game/scoreField';
import { scoreStepOf, totalOf } from '@/domain/game/scoring';
import type { Game, Participant, Rules } from '@/domain/game/types';
import { dealNoticesOf } from '@/features/round-entry/utils/dealNotices';
import { noteSuffixOf } from '@/features/round-entry/utils/noteSuffix';
import type { RoundEnd } from '@/features/round-entry/utils/roundEnd';
import { finalRoundNoticeOf } from '@/features/round-entry/utils/roundEnd';
import type { Dict } from '@/i18n';
import type { NoticeContent } from '@/ui/feedback/NoticeBanner';
import type { FinalRoundNotice } from '@/utils/finalRoundNotice';
import { roundWordingOf } from '@/utils/roundWording';
import { winDirection } from '@/utils/ruleLabels';

/** What the free round sheet shows of the round being typed. */
export interface RoundSheetDisplay {
  readonly game: Game;
  readonly catalogId: string | undefined;
  /** Who wins a game counted in points (winDirection). */
  readonly winText: string | undefined;
  readonly isEditing: boolean;
  readonly roundNumber: number;
  readonly step: number;
  readonly quickButtons: boolean;
  readonly allowNegative: boolean;
  /** What follows the note's guidance, built by `noteSuffixOf`: the dealer, what is left of the round total, the deduced-score notice, the gap. */
  readonly noteSuffix: string;
  readonly seats: readonly RoundSeat[];
  /** Why validating ends the game; it makes the main button confirm. */
  readonly end: RoundEnd | undefined;
  /** The last turn validating gives while the game goes on; no confirmation, it ends nothing. */
  readonly finalRound: FinalRoundNotice | undefined;
  /** What the correction of a Belote or Coinche deal needs to say: why the deal sheet does not take it, what it takes off the next deal. */
  readonly notices: readonly NoticeContent[];
  readonly saving: boolean;
  readonly validateLabel: string;
  /** Why the main button waits, while a score is unreadable; a press then says which and scrolls to it. */
  readonly validateReason: string | undefined;
}

/** One seat of the round: its typed score, how its field reads, and its total before and after. */
export interface RoundSeat {
  readonly participant: Participant;
  readonly name: string;
  /** The field's text: the typed one, the score deduced from the round total, or none while that total waits for it. */
  readonly text: string;
  readonly isDeduced: boolean;
  readonly tone: ScoreFieldTone;
  /** What is wrong with the typed score, written under its field. */
  readonly problem: string | undefined;
  /** The score is large enough for its field to take the room between the buttons. */
  readonly isFlexible: boolean;
  readonly isZero: boolean;
  readonly before: number;
  readonly after: number;
  /** Reaches the target with this round. */
  readonly reachesTarget: boolean;
  readonly isLeader: boolean;
  readonly isDealer: boolean;
}

/** The round being typed, and what the sheet adds to it: the texts as typed, the field that has the focus, a save running. */
export interface RoundSheetInput {
  readonly tr: Dict;
  readonly game: Game;
  readonly catalogId: string | undefined;
  readonly setup: RoundSetup;
  readonly draft: RoundDraft;
  readonly end: RoundEnd | undefined;
  readonly texts: Readonly<Record<ParticipantId, string>>;
  /** The seats typed or stepped by hand. */
  readonly entered: ReadonlySet<ParticipantId>;
  readonly focused: ParticipantId | null;
  readonly saving: boolean;
  readonly name: NameOf;
}

interface SeatsInput {
  readonly tr: Dict;
  readonly game: Game;
  readonly setup: RoundSetup;
  readonly draft: RoundDraft;
  readonly texts: Readonly<Record<ParticipantId, string>>;
  readonly entered: ReadonlySet<ParticipantId>;
  readonly focused: ParticipantId | null;
  readonly dealerId: ParticipantId | undefined;
  readonly name: NameOf;
}

/** What the sheet shows of the round being typed: its note, seats, banners and the main button's label. */
export function roundSheetDisplay({
  tr,
  game,
  catalogId,
  setup,
  draft,
  end,
  texts,
  entered,
  focused,
  saving,
  name,
}: Readonly<RoundSheetInput>): RoundSheetDisplay {
  const rules = game.rulesSnapshot;
  const dealer = dealerOf(game, setup.roundNumber, name);

  return {
    game,
    catalogId,
    winText: winDirection(tr, rules),
    isEditing: setup.isEditing,
    roundNumber: setup.roundNumber,
    step: scoreStepOf(rules),
    quickButtons: rules.quickButtons,
    allowNegative: rules.allowNegative,
    noteSuffix: noteSuffixOf(tr, { rules, draft, dealerMember: dealer.member }),
    seats: seatsOf({ tr, game, setup, draft, texts, entered, focused, dealerId: dealer.seatId, name }),
    end,
    finalRound: finalRoundNoticeOf(game, draft, name),
    notices: dealNoticesOf(tr, game, setup.isEditing ? setup.roundNumber : undefined),
    saving,
    validateLabel: validateLabelOf(tr, rules, { saving, isEditing: setup.isEditing, isEnding: end !== undefined }),
    validateReason: draft.problems.length > 0 ? tr.round.fixScore(draft.problems.length) : undefined,
  };
}

/** The seat that deals round `roundNumber` and, in a team game, the player of it who does: the badge sits on the team. */
function dealerOf(game: Game, roundNumber: number, name: NameOf): { seatId: ParticipantId | undefined; member: string | undefined } {
  const seat = dealerSeatFor(game, roundNumber);
  return { seatId: seat?.participant.id, member: seat?.member ? name(seat.member) : undefined };
}

function seatsOf({ tr, game, setup, draft, texts, entered, focused, dealerId, name }: Readonly<SeatsInput>): RoundSeat[] {
  const { parsed, end, auto, lead, problems } = draft;
  return game.participants.map((p) => {
    // The draft reads every seat; one it missed shows as unreadable rather than as a score.
    const value = parsed[p.id] ?? null;
    const before = setup.before[p.id] ?? 0;
    const reachesTarget = end.ended ? end.reason === 'target' && end.reachedBy.includes(p.id) : end.finalRound?.by === p.id;
    const isDeduced = p.id === auto?.participantId;
    return {
      participant: p,
      name: name(p),
      text: fieldTextOf(p.id, { draft, texts, entered }),
      isDeduced,
      tone: scoreFieldTone(value, focused === p.id || reachesTarget),
      problem: problemOf(tr, problems, p.id),
      isFlexible: isFlexibleScore(value),
      isZero: value === 0,
      before,
      after: totalOf(draft.after, p.id),
      reachesTarget,
      isLeader: lead?.ids.includes(p.id) ?? false,
      isDealer: p.id === dealerId,
    };
  });
}

/** The text of seat `id`'s field: a 0 shown while the round total waits for its score would pass for a typed one, and the last score never be deduced. */
function fieldTextOf(id: ParticipantId, { draft, texts, entered }: Readonly<Pick<SeatsInput, 'draft' | 'texts' | 'entered'>>): string {
  if (id === draft.auto?.participantId) return String(draft.auto.value);
  if (draft.remaining !== undefined && !entered.has(id)) return '';

  return texts[id] ?? '';
}

/** What is wrong with seat `id`'s score, if anything. */
function problemOf(tr: Dict, problems: RoundDraft['problems'], id: ParticipantId): string | undefined {
  const problem = problems.find((pb) => pb.participantId === id);
  return problem && tr.errors[problem.error];
}

/** What the main button says: that it ends the game wins over saving a correction or validating the round. */
function validateLabelOf(
  tr: Dict,
  rules: Rules,
  { saving, isEditing, isEnding }: Readonly<{ saving: boolean; isEditing: boolean; isEnding: boolean }>
): string {
  const words = roundWordingOf(tr, rules);
  if (saving) return tr.round.saving;
  if (isEnding) return tr.round.validateAndEnd;
  return isEditing ? words.saveEdit : words.validate;
}
