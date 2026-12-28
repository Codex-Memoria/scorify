import type { CoinSide } from '@/domain/game/whoStarts';
import type { Dict } from '@/i18n';
import type { WhoStartsState } from './whoStartsReducer';

/** How a coin's verdict reads: a won or lost call, or no call to judge. */
export type VerdictTone = 'won' | 'lost' | 'neutral';

/** What the coin's verdict says, and in which tone. */
export interface CoinVerdict {
  readonly text: string;
  readonly tone: VerdictTone;
}

/** The name of a coin's side. */
export function sideName(tr: Dict, side: CoinSide): string {
  return side === 'heads' ? tr.whoStarts.heads : tr.whoStarts.tails;
}

/** Before the toss, an invitation; after it, the side, and whether the call won when there was one. */
export function coinVerdict(tr: Dict, coin: CoinSide | undefined, call: CoinSide | undefined): CoinVerdict {
  if (!coin) return { text: tr.whoStarts.callFirst, tone: 'neutral' };
  if (!call) return { text: tr.whoStarts.fell(sideName(tr, coin)), tone: 'neutral' };
  if (coin === call) return { text: tr.whoStarts.won(sideName(tr, coin)), tone: 'won' };
  return { text: tr.whoStarts.lost(sideName(tr, coin)), tone: 'lost' };
}

/** The main button's label: toss or draw, and again once there is a result. */
export function whoStartsAction(tr: Dict, state: Readonly<Pick<WhoStartsState, 'mode' | 'coin' | 'drawn'>>): string {
  if (state.mode === 'coin') return state.coin ? tr.whoStarts.retoss : tr.whoStarts.toss;
  return state.drawn === undefined ? tr.whoStarts.draw : tr.whoStarts.redraw;
}
