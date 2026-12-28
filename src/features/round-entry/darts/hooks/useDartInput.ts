import type { Dart, DartsInput } from '@/domain/game/types';
import type { Aim, DartsChange } from '@/features/round-entry/darts/utils/dartInput';
import { dartInputReducer, NO_DARTS } from '@/features/round-entry/darts/utils/dartInput';
import { useLatestReducer } from '@/hooks/useLatestReducer';
import { useScreenReaderEnabled } from '@/ui/feedback/useScreenReaderEnabled';

/** The darts of the visit being entered, and the board and keypad entering them. */
export interface DartInput {
  readonly darts: readonly Dart[];
  /** The darts after the last change, for a press that comes before it is drawn. */
  readonly latest: () => readonly Dart[];
  /** The game's input until the player switches, the keypad while a screen reader runs, the board being touch only. */
  readonly mode: DartsInput;
  readonly setMode: (mode: DartsInput) => void;
  /** Whether the board can be offered: not while a screen reader runs, the board being hidden from it. */
  readonly isBoardAvailable: boolean;
  /** The last change to the darts, which a screen reader hears first. */
  readonly lastChange: DartsChange;
  /** Whether the darts are a visit taken back, lost if the sheet closes before they are recorded again. */
  readonly isCorrecting: boolean;
  readonly keypadRing: Dart['ring'];
  readonly setKeypadRing: (ring: Dart['ring']) => void;
  readonly aim: Aim | undefined;
  readonly aimAt: (aim: Aim) => void;
  readonly backToBoard: () => void;
  readonly add: (dart: Dart) => void;
  readonly undo: () => void;
  /** Clears the visit once it is recorded, keeping the mode. */
  readonly reset: () => void;
  /** Puts back the darts of a visit taken back, to correct them. */
  readonly load: (darts: readonly Dart[]) => void;
}

/** A visit's darts as they go in (decision 0007), on the `preferred` mode until the player switches, on the keypad while a screen reader runs. */
export function useDartInput(preferred: DartsInput): DartInput {
  const { drawn: state, latest, dispatch } = useLatestReducer(dartInputReducer, NO_DARTS);
  const isScreenReaderOn = useScreenReaderEnabled();
  return {
    darts: state.darts,
    latest: () => latest().darts,
    mode: state.chosenMode ?? (isScreenReaderOn ? 'keypad' : preferred),
    setMode: (mode) => dispatch({ type: 'mode', mode }),
    isBoardAvailable: !isScreenReaderOn,
    lastChange: state.lastChange,
    isCorrecting: state.isCorrecting,
    keypadRing: state.keypadRing,
    setKeypadRing: (ring) => dispatch({ type: 'ring', ring }),
    aim: state.aim,
    aimAt: (aim) => dispatch({ type: 'aim', aim }),
    backToBoard: () => dispatch({ type: 'aim', aim: undefined }),
    add: (dart) => dispatch({ type: 'add', dart }),
    undo: () => dispatch({ type: 'undo' }),
    reset: () => dispatch({ type: 'reset' }),
    load: (darts) => dispatch({ type: 'load', darts }),
  };
}
