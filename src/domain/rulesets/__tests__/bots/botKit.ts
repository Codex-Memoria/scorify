import type { ParticipantId } from '@/domain/game/ids';
import type { GameRound, Rules } from '@/domain/game/types';

/**
 * What a bot game shares: the random source, a seat with its skill, and the shape of a game the
 * runner plays round by round. Whole games played by the rules, to test them.
 */

/** A random source in [0, 1). */
export type Random = () => number;

/** A seat at a bot table; the skill runs from 0 (careless) to 1 (careful). */
export interface BotSeat {
  readonly id: ParticipantId;
  readonly skill: number;
}

/** A catalogue game played by bots. */
export interface BotGame {
  readonly id: 'yams' | 'uno' | 'skyjo' | 'tarot';
  /** The catalogue's own rules, used as the game's rules snapshot. */
  readonly rules: Rules;
  /** The fewest and the most seats a simulated table has. */
  readonly sizes: readonly [number, number];
  /** One round for `seats`, given the rounds already played. */
  playRound(random: Random, seats: readonly BotSeat[], played: readonly GameRound[]): GameRound;
  /** Rounds to play when the rules do not end the game (Tarot); absent when they do. */
  fixedRounds?(random: Random, seats: readonly BotSeat[]): number;
}

/** A whole number from 0 to `max`, both included. */
export const whole = (random: Random, max: number): number => Math.floor(random() * (max + 1));

/** An item of a non-empty list, each as likely as the others. */
export function pick<T>(random: Random, items: readonly [T, ...T[]]): T {
  return items[Math.floor(random() * items.length)] ?? items[0];
}

/** A shuffled copy of `items` (Fisher-Yates). */
export function shuffled<T>(random: Random, items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const held = copy[i];
    copy[i] = copy[j] as T;
    copy[j] = held as T;
  }
  return copy;
}

/** A number within `spread` of `mean`, bell-shaped (sum of three uniform draws, centred). */
export function around(random: Random, mean: number, spread: number): number {
  return mean + ((random() + random() + random()) / 1.5 - 1) * spread;
}
