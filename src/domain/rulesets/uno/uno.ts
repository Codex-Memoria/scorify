import type { ParticipantId } from '@/domain/game/ids';
import type { Rules } from '@/domain/game/types';

/**
 * Uno scoring for one round, per the Mattel rules. Pure functions: the points left in each hand in,
 * each player's score out.
 */

/** The side of the Uno Flip deck the round ended on, which sets the card values. */
export type FlipSide = 'light' | 'dark';

/** The action and wild cards, by what they do; number cards are their digit, 1 to 9 (a 0 is worth nothing). */
export type UnoAction =
  | 'drawTwo'
  | 'reverse'
  | 'skip'
  | 'wild'
  | 'wildDrawFour'
  | 'bonus'
  | 'drawOne'
  | 'flip'
  | 'wildDrawTwo'
  | 'drawFive'
  | 'skipEveryone'
  | 'wildDrawColor';
/** A card left in a hand: a number card's digit, or an action or wild card. */
export type UnoCard = number | UnoAction;

/** A card of a deck with its points and its kind, which sets how the sheet draws it. */
export interface UnoCardValue {
  readonly card: UnoCard;
  readonly points: number;
  readonly kind: 'number' | 'action' | 'wild';
}

const NUMBERS: readonly UnoCardValue[] = Array.from({ length: 9 }, (_, i) => ({ card: i + 1, points: i + 1, kind: 'number' }));

/** Uno: +2, Reverse and Skip 20; the bonus cards (Wild Shuffle Hands, customizable) 40; Wild and Wild Draw Four 50. */
export const UNO_DECK: readonly UnoCardValue[] = [
  ...NUMBERS,
  { card: 'drawTwo', points: 20, kind: 'action' },
  { card: 'reverse', points: 20, kind: 'action' },
  { card: 'skip', points: 20, kind: 'action' },
  { card: 'bonus', points: 40, kind: 'wild' },
  { card: 'wild', points: 50, kind: 'wild' },
  { card: 'wildDrawFour', points: 50, kind: 'wild' },
];

/** Uno Flip counts the side the round ended on (Mattel GDR44). */
export const UNO_FLIP_DECKS: Readonly<Record<FlipSide, readonly UnoCardValue[]>> = {
  light: [
    ...NUMBERS,
    { card: 'drawOne', points: 10, kind: 'action' },
    { card: 'reverse', points: 20, kind: 'action' },
    { card: 'skip', points: 20, kind: 'action' },
    { card: 'flip', points: 20, kind: 'action' },
    { card: 'wild', points: 40, kind: 'wild' },
    { card: 'wildDrawTwo', points: 50, kind: 'wild' },
  ],
  dark: [
    ...NUMBERS,
    { card: 'drawFive', points: 20, kind: 'action' },
    { card: 'reverse', points: 20, kind: 'action' },
    { card: 'skipEveryone', points: 30, kind: 'action' },
    { card: 'flip', points: 20, kind: 'action' },
    { card: 'wild', points: 40, kind: 'wild' },
    { card: 'wildDrawColor', points: 60, kind: 'wild' },
  ],
};

/** What the cards left in a hand are worth in `deck`; a card the deck does not have counts nothing. */
export function handPoints(hand: readonly UnoCard[], deck: readonly UnoCardValue[]): number {
  return hand.reduce<number>((sum, card) => sum + (deck.find((d) => d.card === card)?.points ?? 0), 0);
}

/**
 * `winnerTakesAll` (official): the player who went out scores every card left in the others' hands.
 * `ownHand` (a common variant, lowest total wins): everyone scores the cards left in their own hand.
 */
export type UnoScoring = 'winnerTakesAll' | 'ownHand';

/** How a game scores its rounds: the lowest-wins variant has each player keep their own hand. */
export function unoScoringOf(rules: Pick<Rules, 'winCondition'>): UnoScoring {
  return rules.winCondition === 'lowest' ? 'ownHand' : 'winnerTakesAll';
}

/** One round as entered: who went out and the points left in the other hands. */
export interface UnoRound {
  /** Who went out first. */
  readonly winnerId: ParticipantId;
  /** Points left in each other player's hand; missing means none. */
  readonly handPoints: Readonly<Record<ParticipantId, number>>;
}

/** Each player's score for the round under `scoring`; the hand of the player who went out counts nothing. */
export function unoScores(playerIds: readonly ParticipantId[], round: UnoRound, scoring: UnoScoring): Record<ParticipantId, number> {
  const left = (id: ParticipantId) => (id === round.winnerId ? 0 : Math.max(0, round.handPoints[id] ?? 0));
  if (scoring === 'ownHand') return Object.fromEntries(playerIds.map((id) => [id, left(id)]));
  const pot = playerIds.reduce((sum, id) => sum + left(id), 0);
  return Object.fromEntries(playerIds.map((id) => [id, id === round.winnerId ? pot : 0]));
}
