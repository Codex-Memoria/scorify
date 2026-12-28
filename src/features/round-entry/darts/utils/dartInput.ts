import type { Dart, DartsInput } from '@/domain/game/types';

/** Where a tap on the board aims: the bull, or a numbered sector whose ring the zoom then gives. */
export type Aim = { readonly kind: 'bull' } | { readonly kind: 'sector'; readonly sector: number };

/** The last change to the darts: one in, one out, or a visit taken back; none since the visit began. */
export type DartsChange = 'added' | 'removed' | 'loaded' | undefined;

/** The visit being entered, and the state of the board and the keypad entering it. */
export interface DartInputState {
  readonly darts: readonly Dart[];
  /** The ring the keypad puts the next number or bull in. */
  readonly keypadRing: Dart['ring'];
  /** Where the board was tapped, which opens its zoom; none on the whole board. */
  readonly aim: Aim | undefined;
  /** The mode the player switched to; none until they do, the sheet then picking one. */
  readonly chosenMode: DartsInput | undefined;
  /** What a screen reader says first: the dart in, « Fléchette retirée », or whose visit came back. */
  readonly lastChange: DartsChange;
  /** Whether the darts are a visit taken back, whose round is gone until they are recorded again. */
  readonly isCorrecting: boolean;
}

/** What changes the darts being entered. */
export type DartInputAction =
  | { readonly type: 'add'; readonly dart: Dart }
  | { readonly type: 'undo' }
  | { readonly type: 'reset' }
  | { readonly type: 'load'; readonly darts: readonly Dart[] }
  | { readonly type: 'aim'; readonly aim: Aim | undefined }
  | { readonly type: 'ring'; readonly ring: Dart['ring'] }
  | { readonly type: 'mode'; readonly mode: DartsInput };

/** A visit with no dart in, on the whole board, the keypad on single. */
export const NO_DARTS: DartInputState = {
  darts: [],
  keypadRing: 'single',
  aim: undefined,
  chosenMode: undefined,
  lastChange: undefined,
  isCorrecting: false,
};

/** The darts being entered after `action`: a dart in or out puts the board back whole, a dart in the keypad back on single. */
export function dartInputReducer(state: DartInputState, action: DartInputAction): DartInputState {
  switch (action.type) {
    case 'add':
      return { ...state, darts: [...state.darts, action.dart], keypadRing: 'single', aim: undefined, lastChange: 'added' };
    case 'undo':
      return { ...state, darts: state.darts.slice(0, -1), aim: undefined, lastChange: 'removed' };
    case 'reset':
      return { ...NO_DARTS, chosenMode: state.chosenMode };
    case 'load':
      return { ...NO_DARTS, darts: action.darts, chosenMode: state.chosenMode, lastChange: 'loaded', isCorrecting: true };
    case 'aim':
      return { ...state, aim: action.aim };
    case 'ring':
      return { ...state, keypadRing: action.ring };
    case 'mode':
      return { ...state, chosenMode: action.mode, aim: undefined };
  }
}
