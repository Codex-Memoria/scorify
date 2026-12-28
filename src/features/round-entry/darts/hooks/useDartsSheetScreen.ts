import { usePreventRemove } from 'expo-router';
import type { ParticipantId } from '@/domain/game/ids';
import type { NameOf } from '@/domain/game/participants';
import { scoresForSeat, totalOf } from '@/domain/game/scoring';
import { seatOf } from '@/domain/game/seats';
import type { Dart, Game, Participant } from '@/domain/game/types';
import type { DartsGoal } from '@/domain/rulesets/darts/darts';
import { dartsGoal, dartsSheetSettings, isVisitOpen, playVisit } from '@/domain/rulesets/darts/darts';
import { dartsState, dartsVisits, isLastVisit, lastVisitPoints } from '@/domain/rulesets/darts/dartsState';
import type { DartInput } from '@/features/round-entry/darts/hooks/useDartInput';
import { useDartInput } from '@/features/round-entry/darts/hooks/useDartInput';
import type { DartsRow, StandingsInput } from '@/features/round-entry/darts/utils/dartsStandings';
import { rowOf } from '@/features/round-entry/darts/utils/dartsStandings';
import type { DartSlot, VisitInProgress, VisitStatus } from '@/features/round-entry/darts/utils/visitView';
import { announcementOf, slotsOf, statusOf } from '@/features/round-entry/darts/utils/visitView';
import type { UnavailableSheetView } from '@/features/round-entry/utils/unavailableSheet';
import type { CalculatorSheet } from '@/features/round-entry/hooks/useCalculatorSheet';
import { useCalculatorSheet } from '@/features/round-entry/hooks/useCalculatorSheet';
import { useAction } from '@/hooks/useAction';
import { useParticipantName } from '@/hooks/useParticipantName';
import { useUndoLastRound } from '@/hooks/useUndoLastRound';
import type { Dict } from '@/i18n';
import { useT } from '@/i18n';
import { useDialogs } from '@/ui/feedback/useDialogs';

/** What the darts sheet shows and what its controls do. */
export interface DartsSheet {
  /** Closes the sheet, through the guard while a visit taken back waits to be recorded again. */
  readonly cancel: () => void;
  /** « Volée · Julien ». */
  readonly title: string;
  /** « 501 · sortie double · volée 7/10 », with « entrée double » before the exit under double in, and how a screen reader says it. */
  readonly rulesLine: string;
  readonly rulesA11y: string;
  /** Whether validating this visit ends the game on its visit limit: the last thrower of the last turn. */
  readonly isLastTurn: boolean;
  readonly saving: boolean;
  readonly standings: readonly DartsRow[];
  readonly slots: readonly DartSlot[];
  readonly status: VisitStatus;
  /** What a screen reader says as the visit goes: the dart just in or taken out, or whose visit it is, then the status. */
  readonly announcement: string;
  readonly input: DartInput;
  /** Whether another dart can go in: the visit and the game go on, and no visit is being saved. */
  readonly canThrow: boolean;
  readonly canUndo: boolean;
  readonly canValidate: boolean;
  readonly recordVisit: () => void;
  /** « Corriger la volée · Bruno »: takes the last visit back into the darts entered; only between visits. */
  readonly correctLast: Correction | undefined;
}

/** Taking the last visit back to correct it. */
export interface Correction {
  readonly label: string;
  readonly run: () => void;
}

/** The darts visits one after another: each dart in as it lands, the visit's points off the thrower's score. */
export function useDartsSheetScreen(): DartsSheet | UnavailableSheetView {
  const tr = useT();
  const { game, submit, saving, exits, unavailableView } = useCalculatorSheet('darts', { stayOpen: true });
  const name = useParticipantName();
  const settings = dartsSheetSettings(game?.rulesSnapshot ?? {});
  const input = useDartInput(settings.input);
  const correctLast = useCorrection(game, input, name);
  useCorrectionGuard(input);
  if (!game) return unavailableView;

  const ids = game.participants.map((p) => p.id);
  const goal = dartsGoal(game.rulesSnapshot);
  const visits = dartsVisits(game.rounds);
  const state = dartsState(ids, visits, goal);
  const thrower = seatOf(game, state.turnId);
  const remaining = totalOf(state.remaining, thrower.id);
  const { darts } = input;
  const visit = playVisit(remaining, darts, goal);
  const isOver = state.winnerId !== undefined;
  const isOpenAfter = (thrown: readonly Dart[]): boolean => !isOver && isVisitOpen(playVisit(remaining, thrown, goal), thrown.length);
  const inProgress: VisitInProgress = { name: name(thrower), remaining, darts, visit, isOpen: isOpenAfter(darts) };
  const title = tr.darts.throwOf(name(thrower));
  const slots = slotsOf(tr, goal, inProgress);
  const status = statusOf(tr, { ...goal, hasHelp: settings.help }, inProgress);
  // The thrower's visit, out of the visits each player throws when the game limits them.
  const visitNumber = { nth: visits.filter((v) => v.by === thrower.id).length + 1, of: game.rulesSnapshot.darts?.visits };
  const isLastTurn = !isOver && isLastVisit(ids, visits, visitNumber.of);
  const throwing = isOver ? undefined : { thrower, points: visit.points };
  const standings: StandingsInput = { tr, state, nameOf: name, lastPoints: lastVisitPoints(game.rounds), throwing };
  return {
    cancel: exits.cancel,
    title,
    ...rulesLineOf(tr, goal, visitNumber),
    isLastTurn,
    saving,
    standings: game.participants.map((seat) => rowOf(seat, standings)),
    slots,
    status,
    announcement: announcementOf(tr, { title, slots, status, lastChange: input.lastChange, isLastTurn }),
    ...visitControlsOf({ ids, thrower, remaining, goal, isOpenAfter, input, submit }),
    canThrow: inProgress.isOpen && !saving,
    canUndo: darts.length > 0 && !saving,
    // The darts not entered missed: a visit goes in as soon as one dart does.
    canValidate: !isOver && darts.length > 0,
    correctLast,
  };
}

/** What a visit is entered and saved with. */
interface VisitControlsInput {
  readonly ids: readonly ParticipantId[];
  readonly thrower: Participant;
  /** What the thrower had left before the visit. */
  readonly remaining: number;
  readonly goal: DartsGoal;
  /** Whether the visit still takes a dart after `thrown`. */
  readonly isOpenAfter: (thrown: readonly Dart[]) => boolean;
  readonly input: DartInput;
  readonly submit: CalculatorSheet['submit'];
}

/** A dart in, and the visit saved, both from the darts at the press, which can come before the last one is drawn. */
function visitControlsOf({
  ids,
  thrower,
  remaining,
  goal,
  isOpenAfter,
  input,
  submit,
}: VisitControlsInput): Pick<DartsSheet, 'input' | 'recordVisit'> {
  return {
    input: {
      ...input,
      add: (dart) => {
        if (isOpenAfter(input.latest())) input.add(dart);
      },
    },
    recordVisit: () => {
      const thrown = input.latest();
      if (thrown.length === 0) return;
      // A first guess only: withRounds works every visit's points out again (replayDartsRounds).
      const { points } = playVisit(remaining, thrown, goal);
      submit(scoresForSeat(ids, thrower.id, points), { darts: { by: thrower.id, darts: [...thrown] } }, input.reset);
    },
  };
}

/** « 501 · sortie double · volée 7/10 », and as a screen reader says it. */
function rulesLineOf(
  tr: Dict,
  goal: DartsGoal,
  visit: Readonly<{ nth: number; of: number | undefined }>
): Pick<DartsSheet, 'rulesLine' | 'rulesA11y'> {
  return {
    rulesLine: tr.darts.rules(goal.start, entryAndExitOf(tr, goal), visit),
    rulesA11y: tr.darts.rulesA11y(goal.start, entryAndExitOf(tr, goal), visit),
  };
}

/** How the game opens and finishes, as the rules line names them: the exit, after a double in. */
function entryAndExitOf(tr: Dict, goal: DartsGoal): string[] {
  const exit = tr.darts.exits[goal.exit];
  return goal.entry === 'double' ? [tr.darts.doubleIn, exit] : [exit];
}

/** « Corriger la volée · Bruno »: the last visit taken back, its darts loaded to correct; none once darts of the next are in. */
function useCorrection(game: Game | undefined, input: DartInput, nameOf: NameOf): Correction | undefined {
  const tr = useT();
  const last = game?.rounds.at(-1)?.darts;
  const who = game && last ? nameOf(seatOf(game, last.by)) : '';
  const visitNumber = game && last ? game.rounds.filter((round) => round.darts?.by === last.by).length : 0;
  // The visit's darts come back into the entry: nothing is lost, so the button is filled, not red (decision 0013).
  const question = {
    title: tr.darts.correctTitle(who),
    body: tr.darts.correctBody(visitNumber),
    confirm: tr.darts.correctConfirm,
    look: { destructive: false },
  };
  const run = useUndoLastRound(game?.id, question, last ? () => input.load(last.darts) : undefined);
  // Taking a visit back over darts already entered would lose them.
  if (!last || input.darts.length > 0) return undefined;
  return {
    label: tr.darts.correctVisit(who),
    run: () => {
      if (input.latest().length === 0) run();
    },
  };
}

/** Asks before leaving the sheet while a visit taken back waits to be recorded again: its round is gone. */
function useCorrectionGuard(input: DartInput): void {
  const tr = useT();
  const dialogs = useDialogs();
  const [confirmLeave] = useAction(async (leave: () => void) => {
    if (!(await dialogs.confirm(tr.darts.leaveTitle, tr.darts.leaveBody, tr.darts.leaveConfirm))) return;
    input.reset();
    leave();
  });
  // Leaving goes on through `repeat`, which lifts the guard; the input drops the visit with it.
  usePreventRemove(input.isCorrecting, ({ repeat }) => confirmLeave(repeat));
}
