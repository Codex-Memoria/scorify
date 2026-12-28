import type { ParticipantId } from '@/domain/game/ids';
import type { WaitingPresses } from '@/domain/rulesets/match/perPoint';
import { withPresses } from '@/domain/rulesets/match/perPoint';
import { useLatestState } from '@/hooks/useLatestState';
import { useRouteGame } from '@/hooks/useRouteGame';
import { useServices } from '@/hooks/useServices';

/** The presses waiting for a check at the counter, with how to change them and forget them. */
interface WaitingPressesState {
  readonly waiting: WaitingPresses | undefined;
  /** What waits at the moment of a press, which can come before the last one is drawn. */
  readonly latest: () => WaitingPresses | undefined;
  readonly press: (seat: ParticipantId, presses: number) => void;
  /** Takes `saved` off, and leaves what was pressed while it was being saved. */
  readonly settle: (saved: WaitingPresses) => void;
  readonly clear: () => void;
}

/** Keeps the presses waiting in the route's game: loaded from storage on first render, stored at every press. */
export function useWaitingPresses(): WaitingPressesState {
  const { pointDrafts } = useServices();
  const { id, game } = useRouteGame();
  const { drawn, latest, set } = useLatestState(() => pointDrafts.load(id, game?.participants.map((seat) => seat.id) ?? []));
  const change = (next: WaitingPresses | undefined): void => {
    set(next);
    if (next === undefined) pointDrafts.clear(id);
    else pointDrafts.save(id, next);
  };

  return {
    waiting: drawn,
    latest,
    press: (seat, presses) => change(withPresses(latest(), seat, presses)),
    settle: ({ seat, presses }) => {
      if (latest()?.seat === seat) change(withPresses(latest(), seat, -presses));
    },
    clear: () => change(undefined),
  };
}
