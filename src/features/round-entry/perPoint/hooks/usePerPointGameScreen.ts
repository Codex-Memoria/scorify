import type { ParticipantId } from '@/domain/game/ids';
import { scoreStepOf, totalOf, totals } from '@/domain/game/scoring';
import type { Game, Participant, Rules } from '@/domain/game/types';
import type { WaitingPresses } from '@/domain/rulesets/match/perPoint';
import { pressesOn } from '@/domain/rulesets/match/perPoint';
import type { UnavailableSheetView } from '@/features/round-entry/utils/unavailableSheet';
import { useCalculatorSheet } from '@/features/round-entry/hooks/useCalculatorSheet';
import { usePressSeries } from '@/features/round-entry/perPoint/hooks/usePressSeries';
import { useAction } from '@/hooks/useAction';
import { useConfirmedFinish } from '@/hooks/useConfirmedFinish';
import { useKeepScreenOn } from '@/hooks/useKeepScreenOn';
import { useParticipantName } from '@/hooks/useParticipantName';
import type { RemovedRoundModel } from '@/hooks/useRemovedRound';
import { useRemovedRound } from '@/hooks/useRemovedRound';
import type { ReopenedNoticeText } from '@/hooks/useReopenedNotice';
import { useReopenedNotice } from '@/hooks/useReopenedNotice';
import { useRouteGame } from '@/hooks/useRouteGame';
import { useT } from '@/i18n';
import type { EpochMs } from '@/lib/epoch';
import { runAfter } from '@/utils/runAfter';

/** What the point counter shows and what its controls do. */
export interface PerPointCounter {
  readonly title: string;
  /** When the game began, for its chrono. */
  readonly startedAt: EpochMs;
  /** What the game says of its goal, above the lanes. */
  readonly goalText: string;
  /** The points that win. */
  readonly target: number;
  /** The points a press is worth, one segment of the target each. */
  readonly step: number;
  readonly lanes: readonly PerPointLane[];
  /** A round is in, so the game can be closed ahead of its target. */
  readonly canFinish: boolean;
  readonly add: (seat: ParticipantId) => void;
  readonly remove: (seat: ParticipantId) => void;
  /** Saves the points waiting as one round. */
  readonly check: () => void;
  /** Drops the points waiting. */
  readonly cancel: () => void;
  /** Ends the game with the points it has saved, after asking. */
  readonly finish: () => void;
  readonly notices: CounterNotices;
}

/** What the counter tells above its lanes, and taking it down. */
export interface CounterNotices {
  readonly rules: Readonly<Rules>;
  /** The point deleted from the end screen, to put back. */
  readonly removedRound: RemovedRoundModel;
  /** Why a game sent back by the end screen plays on. */
  readonly reopened: ReopenedNoticeText | undefined;
  /** Takes both down: the player moved on. */
  readonly dismiss: () => void;
}

/** A seat's lane: its name, colour and points. */
export interface PerPointLane {
  readonly participant: Participant;
  readonly name: string;
  /** Its score, the points waiting for its check included. */
  readonly points: number;
  /** Its score without them. */
  readonly savedPoints: number;
  /** Points wait for its check. */
  readonly isWaiting: boolean;
  /** The seat holds the points of a press to take back. */
  readonly canRemove: boolean;
}

/**
 * The game counted point by point: the presses on a seat wait for its check, which saves them as one round, and hold the
 * other seats until then. The check that reaches the target ends the game after asking. The unavailable view when the game
 * is gone, over or has no target. The counter is the game's own screen, so a save leaves it where it is.
 */
export function usePerPointGameScreen(): PerPointCounter | UnavailableSheetView {
  const tr = useT();
  const { id, game, submit, unavailableView } = useCalculatorSheet('perPoint', { closeOnSave: false, backLabel: tr.perPoint.backToCounter });
  const name = useParticipantName();
  const notices = useCounterNotices();
  const { waiting, latest, pressOn, check, clear } = usePressSeries({ game, submit });
  const confirmFinish = useConfirmedFinish(id);
  const [finish] = useAction(async () => {
    if (await confirmFinish(latest() && tr.perPoint.waitingIgnored)) clear();
  });
  useKeepScreenOn(game?.status === 'running');
  const target = game?.rulesSnapshot.targetScore;
  if (!game || target === undefined || !notices) return unavailableView;

  // Read at the press: one more point off can come before the last one is drawn, and find none left.
  const takeOff = (seat: ParticipantId): void => {
    const lane = lanesOf(game, latest(), name).find(({ participant }) => participant.id === seat);
    if (lane?.canRemove) pressOn(seat, -1);
  };

  return {
    title: game.name,
    startedAt: game.startedAt,
    goalText: tr.perPoint.firstTo(target),
    target,
    step: scoreStepOf(game.rulesSnapshot),
    lanes: lanesOf(game, waiting, name),
    canFinish: game.rounds.length > 0,
    add: runAfter(notices.dismiss, (seat: ParticipantId) => pressOn(seat, 1)),
    remove: runAfter(notices.dismiss, takeOff),
    check,
    cancel: clear,
    finish: runAfter(notices.dismiss, finish),
    notices,
  };
}

/** A lane for each seat of `game`, the presses `waiting` counted in the score of theirs. */
function lanesOf(game: Readonly<Game>, waiting: WaitingPresses | undefined, name: (seat: Participant) => string): PerPointLane[] {
  const step = scoreStepOf(game.rulesSnapshot);
  const sums = totals(game);

  return game.participants.map((participant) => {
    const savedPoints = totalOf(sums, participant.id);
    const waitingPoints = pressesOn(waiting, participant.id) * step;
    const points = savedPoints + waitingPoints;

    return { participant, name: name(participant), points, savedPoints, isWaiting: waitingPoints !== 0, canRemove: points >= step };
  });
}

/**
 * The notices of the route's game, none when it is gone. They follow the route's game, not the one the counter
 * can score: the deleted point is handed to the end screen when the game ends, as between the board and it.
 */
function useCounterNotices(): CounterNotices | undefined {
  const { game } = useRouteGame();
  const removedRound = useRemovedRound(game);
  const reopened = useReopenedNotice(game);
  if (!game) return undefined;
  const dismiss = (): void => {
    removedRound.dismiss();
    reopened.dismiss();
  };

  return { rules: game.rulesSnapshot, removedRound, reopened: reopened.shown, dismiss };
}
