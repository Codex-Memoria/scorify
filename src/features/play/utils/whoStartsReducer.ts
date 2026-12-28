import type { CoinSide } from '@/domain/game/whoStarts';

/** Whether the screen tosses a coin or draws a seat. */
export type WhoStartsMode = 'coin' | 'draw';

/** The who-starts screen's state: the mode, the coin and its call, the draw, and whether one is under way. */
export interface WhoStartsState {
  readonly mode: WhoStartsMode;
  /** The side called before the toss, if any. */
  readonly call: CoinSide | undefined;
  /** The side the coin landed on, until the next toss. */
  readonly coin: CoinSide | undefined;
  /** The seat the draw's highlight is on. */
  readonly highlight: number | undefined;
  readonly drawn: number | undefined;
  /** A toss or a draw is under way, and taps wait for it. */
  readonly busy: boolean;
}

/** What happens on the screen, from a tap or from the animation's timers. */
export type WhoStartsEvent =
  | { readonly type: 'modeChosen'; readonly mode: WhoStartsMode }
  | { readonly type: 'callToggled'; readonly side: CoinSide }
  | { readonly type: 'tossStarted' }
  | { readonly type: 'coinLanded'; readonly side: CoinSide }
  | { readonly type: 'drawStarted' }
  | { readonly type: 'seatLit'; readonly index: number }
  | { readonly type: 'seatDrawn'; readonly index: number };

/** The screen as it opens: coin mode, no side called, nothing tossed or drawn, nothing under way. */
export const WHO_STARTS_INITIAL: WhoStartsState = {
  mode: 'coin',
  call: undefined,
  coin: undefined,
  highlight: undefined,
  drawn: undefined,
  busy: false,
};

/** The state after `event`; a toss or a draw under way keeps the mode, so it is never cut short. */
export function whoStartsReducer(state: Readonly<WhoStartsState>, event: Readonly<WhoStartsEvent>): WhoStartsState {
  switch (event.type) {
    case 'modeChosen':
      return state.busy ? state : { ...state, mode: event.mode };
    case 'callToggled':
      return { ...state, call: state.call === event.side ? undefined : event.side };
    case 'tossStarted':
      return { ...state, coin: undefined, busy: true };
    case 'coinLanded':
      return { ...state, coin: event.side, busy: false };
    case 'drawStarted':
      return { ...state, drawn: undefined, busy: true };
    case 'seatLit':
      return { ...state, highlight: event.index };
    case 'seatDrawn':
      return { ...state, drawn: event.index, busy: false };
  }
}
