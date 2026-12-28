import type { Calculator, GameRound, Rules, RunningGame } from '@/domain/game/types';
import { aGame } from './aGame';

/** What a test sets on a two-seat Belote or Coinche game: its calculator, its variants and rules, and the rounds played. */
export interface ABeloteGameOptions {
  readonly calculator?: Extract<Calculator, 'belote' | 'coinche'>;
  readonly rules?: Readonly<Partial<Rules>>;
  readonly rounds?: readonly GameRound[];
}

/** A running game of two guests, a and b, counted by Belote unless the options say Coinche. */
export function aBeloteGame({ calculator = 'belote', rules = {}, rounds = [] }: Readonly<ABeloteGameOptions> = {}): RunningGame {
  return { ...aGame({ guests: ['a', 'b'], rules: { calculator, ...rules } }), rounds };
}
