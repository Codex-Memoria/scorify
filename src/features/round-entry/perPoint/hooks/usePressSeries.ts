import type { ParticipantId } from '@/domain/game/ids';
import { scoresForSeat, scoreStepOf } from '@/domain/game/scoring';
import type { WaitingPresses } from '@/domain/rulesets/match/perPoint';
import type { CalculatorSheet } from '@/features/round-entry/hooks/useCalculatorSheet';
import { useWaitingPresses } from '@/features/round-entry/perPoint/hooks/useWaitingPresses';
import { useAction } from '@/hooks/useAction';
import { useParticipantName } from '@/hooks/useParticipantName';
import { useServices } from '@/hooks/useServices';
import { useT } from '@/i18n';
import { useDialogs } from '@/ui/feedback/useDialogs';

/** The series of presses under way at the counter, on one seat at a time, and its two ends. */
interface PressSeries {
  readonly waiting: WaitingPresses | undefined;
  /** What waits at the moment of a press, which can come before the last one is drawn. */
  readonly latest: () => WaitingPresses | undefined;
  /** Adds presses to the series; on another seat than its own, counts nothing and says whose points to settle first. */
  readonly pressOn: (seat: ParticipantId, presses: number) => void;
  /** Saves the series as one round. */
  readonly check: () => void;
  readonly clear: () => void;
}

/** The series of the sheet's game, which `submit` saves; pressing does nothing without a game. */
export function usePressSeries({ game, submit }: Pick<CalculatorSheet, 'game' | 'submit'>): PressSeries {
  const { device } = useServices();
  const name = useParticipantName();
  const askToCheck = useCheckFirst();
  const { waiting, latest, press, settle, clear } = useWaitingPresses();
  const seats = game?.participants ?? [];
  const check = (): void => {
    const series = latest();
    if (!game || !series) return;
    const points = series.presses * scoreStepOf(game.rulesSnapshot);
    submit(
      scoresForSeat(
        seats.map((p) => p.id),
        series.seat,
        points
      ),
      {},
      () => settle(series)
    );
  };
  const pressOn = (seat: ParticipantId, presses: number): void => {
    const holder = seats.find((p) => p.id === latest()?.seat);
    if (holder && holder.id !== seat) {
      askToCheck(name(holder), check);
      return;
    }
    press(seat, presses);
    device.haptics.selection();
  };

  return { waiting, latest, pressOn, check, clear };
}

/** Says points wait on the seat `who`, and offers to check them, when a press comes on another seat. */
function useCheckFirst(): (who: string, check: () => void) => void {
  const tr = useT();
  const dialogs = useDialogs();
  const [ask] = useAction(async (who: string, check: () => void) => {
    const { waitingTitle, waitingFirst, validate } = tr.perPoint;
    if (await dialogs.confirm(waitingTitle, waitingFirst(who), validate, { cancelText: tr.common.back, destructive: false })) check();
  });

  return ask;
}
