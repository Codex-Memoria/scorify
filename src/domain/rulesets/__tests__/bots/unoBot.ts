import { uno } from '@/catalog/games/uno.game';
import type { ParticipantId } from '@/domain/game/ids';
import type { GameRound } from '@/domain/game/types';
import type { UnoCard } from '@/domain/rulesets/uno/uno';
import { handPoints, UNO_DECK, unoScores, unoScoringOf } from '@/domain/rulesets/uno/uno';
import type { BotGame, BotSeat, Random } from './botKit';
import { pick, shuffled } from './botKit';

/**
 * Uno bots on the real 108-card deck. A bot plays the first legal card, or at higher skill the
 * costliest legal one, keeping wilds back; +2 and +4 hit the next player. No stacking, no challenge,
 * no "Uno" penalty. The hand's points and the winner's pot are the app's own `unoScores`.
 */

type Color = 0 | 1 | 2 | 3;
const COLORS: readonly [Color, Color, Color, Color] = [0, 1, 2, 3];

/** A card of the deck: what it is, and its colour (none for a wild). */
interface Card {
  readonly card: UnoCard;
  readonly color: Color | null;
}

/** Turns a hand lasts at most before the count is forced, so a pathological draw cannot loop for ever. */
const MAX_TURNS_PER_HAND = 1_000;
const HAND_SIZE = 7;
/** A skilled bot dumps its attack cards when it holds this many cards. */
const MANY_CARDS = 6;
/** A skilled bot dumps its attack cards on a next player with this many cards or fewer. */
const NEXT_NEARLY_OUT = 3;

/** The 108 cards: per colour one 0, two of each 1 to 9, two Skip, two Reverse, two Draw Two; four Wild, four Wild Draw Four. */
export function unoDeck(): Card[] {
  const deck: Card[] = [];
  for (const color of COLORS) {
    deck.push({ card: 0, color });
    for (let n = 1; n <= 9; n++) deck.push({ card: n, color }, { card: n, color });
    for (const card of ['skip', 'reverse', 'drawTwo'] as const) deck.push({ card, color }, { card, color });
  }
  for (let i = 0; i < 4; i++) deck.push({ card: 'wild', color: null }, { card: 'wildDrawFour', color: null });
  return deck;
}

const value = (card: Card): number => handPoints([card.card], UNO_DECK);
const isWild = (card: Card): boolean => card.color === null;
const isAttack = (card: Card): boolean => card.card === 'drawTwo' || card.card === 'wildDrawFour';

/** One hand in progress: cards, direction and whose turn it is. */
class Hand {
  readonly hands: Card[][];
  draw: Card[];
  discard: Card[] = [];
  color: Color = 0;
  direction: 1 | -1 = 1;
  turn: number;

  constructor(
    private readonly random: Random,
    seats: number,
    first: number
  ) {
    this.draw = shuffled(random, unoDeck());
    this.hands = Array.from({ length: seats }, () => this.draw.splice(0, HAND_SIZE));
    this.turn = first;
    this.flipStart();
  }

  /** The first up card is a number card, so no action applies before anyone plays. */
  private flipStart(): void {
    const skipped: Card[] = [];
    let top = this.draw.shift();
    while (top && typeof top.card !== 'number') {
      skipped.push(top);
      top = this.draw.shift();
    }
    if (!top) throw new Error('A deck holds number cards');
    this.draw.push(...skipped);
    this.discard.push(top);
    this.color = top.color ?? 0;
  }

  get top(): Card {
    return this.discard[this.discard.length - 1] as Card;
  }

  next(from: number, steps = 1): number {
    const seats = this.hands.length;
    return (((from + this.direction * steps) % seats) + seats) % seats;
  }

  playable(card: Card): boolean {
    return isWild(card) || card.color === this.color || (!isWild(this.top) && card.card === this.top.card);
  }

  /** One card from the pile, the discard pile shuffled back under it when it runs out; none when both are empty. */
  take(): Card | undefined {
    if (this.draw.length === 0) {
      const covered = this.discard.splice(0, this.discard.length - 1);
      this.draw = shuffled(this.random, covered);
    }
    return this.draw.shift();
  }

  giveCards(seat: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const card = this.take();
      if (card) this.hands[seat]?.push(card);
    }
  }
}

/** The colour a bot calls: the one it holds most when it plays carefully, a random one otherwise or when it holds none. */
function calledColor(random: Random, skill: number, left: readonly Card[]): Color {
  const held = COLORS.map((color) => left.filter((c) => c.color === color).length);
  const best = Math.max(...held);
  if (random() >= skill || best === 0) return pick(random, COLORS);
  return COLORS[held.indexOf(best)] ?? 0;
}

/** The card a bot plays among its legal ones; undefined to draw instead. */
function chooseCard(random: Random, skill: number, legal: readonly Card[], hand: readonly Card[], nextSize: number): Card | undefined {
  if (random() >= skill) return legal[0];
  const coloured = legal.filter((c) => !isWild(c));
  const attack = legal.filter(isAttack).sort((a, b) => value(a) - value(b));
  if (attack.length > 0 && (hand.length >= MANY_CARDS || nextSize <= NEXT_NEARLY_OUT)) return attack[0];
  const costliest = [...coloured].sort((a, b) => value(b) - value(a))[0];
  if (costliest) return costliest;
  // Only wilds can be played: a bot with cards to spare keeps them for later and draws.
  return hand.length > 2 ? undefined : legal[0];
}

/** The seat that went out, its hand's cards counted for the others, and how the hand went. */
export interface UnoHand {
  readonly scores: Record<ParticipantId, number>;
  readonly turns: number;
  /** True when the turn limit forced the count. */
  readonly capped: boolean;
}

/** Plays one hand to the end: the first seat to empty its hand, after the next player drew for a last +2 or +4. */
export function playUnoHand(random: Random, seats: readonly BotSeat[], first: number): UnoHand {
  const hand = new Hand(random, seats.length, first);
  let turns = 0;
  let winner = -1;
  while (winner === -1 && turns < MAX_TURNS_PER_HAND) {
    turns++;
    const seat = hand.turn;
    const skill = seats[seat]?.skill ?? 0;
    const mine = hand.hands[seat] ?? [];
    const nextSize = hand.hands[hand.next(seat)]?.length ?? 0;
    let card = chooseCard(
      random,
      skill,
      mine.filter((c) => hand.playable(c)),
      mine,
      nextSize
    );
    if (!card) {
      const drawn = hand.take();
      if (drawn) mine.push(drawn);
      card = drawn && hand.playable(drawn) ? drawn : undefined;
    }
    let following = hand.next(seat);
    if (card) {
      mine.splice(mine.indexOf(card), 1);
      hand.discard.push(card);
      hand.color = card.color ?? calledColor(random, skill, mine);
      if (card.card === 'reverse') {
        hand.direction = hand.direction === 1 ? -1 : 1;
        following = hand.next(seat);
        // With two players a Reverse is a Skip.
        if (seats.length === 2) following = seat;
      } else if (card.card === 'skip') following = hand.next(seat, 2);
      else if (card.card === 'drawTwo' || card.card === 'wildDrawFour') {
        hand.giveCards(following, card.card === 'drawTwo' ? 2 : 4);
        following = hand.next(seat, 2);
      }
      if (mine.length === 0) winner = seat;
    }
    hand.turn = following;
  }
  const capped = winner === -1;
  const left = hand.hands.map((cards) =>
    handPoints(
      cards.map((c) => c.card),
      UNO_DECK
    )
  );
  if (capped) winner = left.indexOf(Math.min(...left));
  const ids = seats.map((s) => s.id);
  const pointsOf: Record<ParticipantId, number> = {};
  for (const [i, seat] of seats.entries()) pointsOf[seat.id] = left[i] ?? 0;
  const winnerId = seats[winner]?.id;
  if (winnerId === undefined) throw new Error('A hand has a winner');
  return { scores: unoScores(ids, { winnerId, handPoints: pointsOf }, unoScoringOf(uno.rules)), turns, capped };
}

/** The dealer moves one seat each hand, and the seat after it starts. */
function playRound(random: Random, seats: readonly BotSeat[], played: readonly GameRound[]): GameRound {
  return { index: played.length + 1, scores: playUnoHand(random, seats, played.length % seats.length).scores };
}

/** The Uno catalogue game: hands until someone reaches the catalogue's target, tables of 2 to 8 (the catalogue allows 10). */
export const unoBot: BotGame = { id: 'uno', rules: uno.rules, sizes: [2, 8], playRound };
