import { isFlexibleScore } from '@/domain/game/scoreField';
import { clampScore, scoreStepOf } from '@/domain/game/scoring';
import type { ParticipantId } from '@/domain/game/ids';
import type { NameOf } from '@/domain/game/participants';
import { seatOf } from '@/domain/game/seats';
import type { Participant } from '@/domain/game/types';
import type { DealVerdictView } from '@/features/round-entry/utils/dealVerdict';
import type { TypedState } from '@/features/round-entry/hooks/useTypedScores';
import { useTypedScores } from '@/features/round-entry/hooks/useTypedScores';
import { useParticipantName } from '@/hooks/useParticipantName';
import { useServices } from '@/hooks/useServices';
import type { SheetExits } from '@/features/round-entry/hooks/useCalculatorSheet';
import type { UnavailableSheetView } from '@/features/round-entry/utils/unavailableSheet';
import { useCalculatorSheet } from '@/features/round-entry/hooks/useCalculatorSheet';
import { announce } from '@/ui/feedback/useAnnounce';
import type { FinalTotals } from '@/features/round-entry/utils/finalScore';
import { finalTotalsOf, finalVerdict, isAccepted, typedScores } from '@/features/round-entry/utils/finalScore';
import type { Dict } from '@/i18n';
import { useT } from '@/i18n';
import { parseScore } from '@/lib/parseNumber';
import { isPresent } from '@/lib/list';

/** What the end-of-game sheet shows, and what its fields and buttons do. */
export interface FinalScoreSheetView {
  /** Where the sheet's cancel and free-entry links go. */
  readonly exits: SheetExits;
  readonly step: number;
  readonly quickButtons: boolean;
  readonly allowNegative: boolean;
  readonly seats: readonly FinalSeat[];
  readonly verdict: DealVerdictView;
  readonly ready: boolean;
  readonly saving: boolean;
  readonly type: (participantId: ParticipantId, text: string) => void;
  /** Adds `delta` to a total, kept at zero or above when the game counts no negatives. */
  readonly add: (participantId: ParticipantId, delta: number) => void;
  readonly validate: () => void;
}

/** A seat's typed total and its place once typed. */
export interface FinalSeat {
  readonly participant: Participant;
  readonly name: string;
  readonly text: string;
  /** The typed total, 0 while empty or unreadable. */
  readonly total: number;
  /** The total is large enough for its field to take the room between the buttons. */
  readonly isFlexible: boolean;
  readonly hasTotal: boolean;
  /** « 1er », or « à saisir » until the total is typed. */
  readonly rankLabel: string;
  readonly isFirst: boolean;
}

interface SeatInput {
  readonly participant: Participant;
  readonly text: string;
  readonly totals: FinalTotals;
}

/** The end-of-game sheet of the route's game: everyone's typed total, the ranking they make and its save. */
export function useFinalScoreSheetScreen(): FinalScoreSheetView | UnavailableSheetView {
  const tr = useT();
  const { game, submit, saving, exits, unavailableView } = useCalculatorSheet('final');
  const name = useParticipantName();
  const { roundDrafts } = useServices();
  const typed = useTypedScores(game, undefined, roundDrafts);
  if (!game) return unavailableView;

  const rules = game.rulesSnapshot;
  const participants = game.participants;
  const valuesOf = (state: TypedState): FinalTotals['values'] =>
    Object.fromEntries(participants.map((p) => [p.id, parseScore(totalText(state, p.id))]));
  const isReady = (values: FinalTotals['values']): boolean => participants.every((p) => isAccepted(values[p.id], rules));
  const values = valuesOf(typed);
  const totals = finalTotalsOf(rules, participants, values);

  return {
    exits,
    step: scoreStepOf(rules),
    quickButtons: rules.quickButtons,
    allowNegative: rules.allowNegative,
    seats: participants.map((p) => finalSeatOf(tr, name, { participant: p, text: totalText(typed, p.id), totals })),
    verdict: finalVerdict(tr, name, totals),
    ready: isReady(values),
    saving,
    type: typed.setScore,
    // Only the buttons add to a total, so it is said; one typed is echoed by the field.
    add: (participantId, delta) => {
      const kept = clampScore((valuesOf(typed.latest())[participantId] ?? 0) + delta, rules);
      typed.setScore(participantId, String(kept));
      announce(tr.common.labelled(name(seatOf(game, participantId)), tr.format.score(kept)));
    },
    validate: () => {
      // The totals as they stand at the press, which can come before the last point is drawn.
      const pressed = valuesOf(typed.latest());
      if (isReady(pressed)) submit(typedScores(participants, pressed), {}, () => roundDrafts.clear(game.id));
    },
  };
}

/** The text of a seat's total, empty until it is typed or stepped. */
function totalText({ texts, entered }: TypedState, id: ParticipantId): string {
  return entered.has(id) ? (texts[id] ?? '') : '';
}

function finalSeatOf(tr: Dict, name: NameOf, { participant: p, text, totals }: Readonly<SeatInput>): FinalSeat {
  const { values, ranked } = totals;
  const value = values[p.id];
  const hasTotal = isPresent(value);
  const rank = ranked.find((r) => r.participant.id === p.id)?.rank ?? 0;
  return {
    participant: p,
    name: name(p),
    text,
    total: value ?? 0,
    isFlexible: isFlexibleScore(value ?? null),
    hasTotal,
    rankLabel: hasTotal ? tr.format.ordinal(rank) : tr.finalScore.toEnter,
    isFirst: hasTotal && rank === 1,
  };
}
