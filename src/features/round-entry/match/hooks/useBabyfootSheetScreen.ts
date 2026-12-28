import type { ParticipantId } from '@/domain/game/ids';
import type { BabyfootEvent } from '@/domain/rulesets/match/babyfoot';
import { babyfootMatch, babyfootRulesOf, withEvent, withoutLastEvent } from '@/domain/rulesets/match/babyfoot';
import { seatOf } from '@/domain/game/seats';
import { BABYFOOT_LENGTHS } from '@/domain/rulesets/match/match';
import { useParticipantName } from '@/hooks/useParticipantName';
import { useCloseMatch } from '@/features/round-entry/match/hooks/useCloseMatch';
import { useBabyfootDraft } from '@/features/round-entry/match/hooks/useMatchDraft';
import type { BabyfootSide, MatchLogEntry } from '@/features/round-entry/match/utils/babyfootView';
import { logEntryOf, sidesOf, undoLabelOf, verdictOf } from '@/features/round-entry/match/utils/babyfootView';
import type { SheetExits } from '@/features/round-entry/hooks/useCalculatorSheet';
import type { UnavailableSheetView } from '@/features/round-entry/utils/unavailableSheet';
import { useCalculatorSheet } from '@/features/round-entry/hooks/useCalculatorSheet';
import { babyfootClosing } from '@/features/round-entry/match/utils/matchClosing';
import { matchControlsOf } from '@/features/round-entry/match/utils/matchControls';
import type { DealVerdictView } from '@/features/round-entry/utils/dealVerdict';
import { useT } from '@/i18n';
import { useServices } from '@/hooks/useServices';

/** What the baby-foot sheet shows and what its controls do. */
export interface BabyfootSheet {
  /** Where the sheet's cancel and free-entry links go. */
  readonly exits: SheetExits;
  readonly title: string;
  readonly saving: boolean;
  /** The match lengths on offer, in goals to win. */
  readonly lengths: readonly number[];
  readonly length: number;
  /** Whether a goal is in, which locks the length. */
  readonly isStarted: boolean;
  /** The footer button: the match saved at its end, or closed ahead of it once an event is in. */
  readonly validateLabel: string;
  readonly canValidate: boolean;
  readonly sides: readonly BabyfootSide[];
  /** The events in the order they went in. */
  readonly log: readonly MatchLogEntry[];
  /** Points in suspense, which the next goal takes; none when the game does not play the demi that way. */
  readonly pendingText: string | undefined;
  /** Demis in play, which the next goal takes. */
  readonly pendingDemis: number;
  /** What the next goal is worth: 1, and one more for each demi in play. */
  readonly goalValue: number;
  /** The game's rules give the demi a value of its own, so it has its button. */
  readonly hasDemi: boolean;
  /** The game's rules count the gamelle, so it has its button. */
  readonly hasGamelle: boolean;
  readonly logText: string;
  readonly verdict: DealVerdictView;
  readonly isOver: boolean;
  readonly setLength: (length: number) => void;
  readonly scoreGoal: (sideId: ParticipantId) => void;
  readonly scoreDemi: (sideId: ParticipantId) => void;
  /** The gamelle `sideId` suffers. */
  readonly scoreGamelle: (sideId: ParticipantId) => void;
  /** Names the event a press takes back; absent before the first one. */
  readonly undoLabel: string | undefined;
  /** Takes back the last event of the match, whatever it was and whichever side's. */
  readonly undoLast: () => void;
  readonly validate: () => void;
}

/**
 * The baby-foot match counted event by event and kept as a draft, then saved as a win with its score;
 * the unavailable view when the game is gone, over or not seated for two sides.
 */
export function useBabyfootSheetScreen(): BabyfootSheet | UnavailableSheetView {
  const tr = useT();
  const { device } = useServices();
  const { id, game, submit, saving, exits, unavailableView } = useCalculatorSheet('babyfoot');
  const name = useParticipantName();
  const ids = game?.participants.map((p) => p.id) ?? [];
  const { draft, latest, change, clear } = useBabyfootDraft(id, ids, BABYFOOT_LENGTHS.preset);
  const closeMatch = useCloseMatch(submit, clear);
  if (!game) return unavailableView;

  const rules = babyfootRulesOf(game.rulesSnapshot.babyfoot);
  const { score, pending, winnerId } = babyfootMatch(draft.events, ids, draft.length, rules);
  const sides = sidesOf(game.participants, score, name);
  const isOver = !!winnerId;
  const record = (event: BabyfootEvent): void => {
    device.haptics.selection();
    change((match) => withEvent(match, event, { ids, rules }));
  };
  return {
    exits,
    ...matchControlsOf(tr, { played: game.rounds.length, entries: draft.events.length, isOver }),
    saving,
    lengths: BABYFOOT_LENGTHS.choices,
    length: draft.length,
    sides,
    log: draft.events.flatMap((event) => logEntryOf(sides, event)),
    logText: draft.events.length ? tr.match.logCount(draft.events.length) : tr.match.noGoal,
    pendingText: pending > 0 ? tr.match.pending(pending) : undefined,
    pendingDemis: pending,
    goalValue: pending + 1,
    hasDemi: rules.demi !== 'goal',
    hasGamelle: rules.gamelle,
    verdict: { text: verdictOf(tr, { sides, winnerId, length: draft.length }), tone: isOver ? 'success' : 'muted' },
    isOver,
    setLength: (length) => change((match) => ({ ...match, length })),
    scoreGoal: (side) => record({ kind: 'goal', side }),
    scoreDemi: (side) => record({ kind: 'demi', side }),
    scoreGamelle: (side) => record({ kind: 'gamelle', side }),
    undoLabel: undoLabelOf(tr, sides, draft.events.at(-1)),
    undoLast: () => {
      device.haptics.selection();
      change((match) => ({ ...match, events: withoutLastEvent(match.events) }));
    },
    // The match as it stands at the press, which can come before the last goal is drawn.
    validate: () => closeMatch(babyfootClosing(latest(), { ids, rules }), (sideId) => name(seatOf(game, sideId))),
  };
}
