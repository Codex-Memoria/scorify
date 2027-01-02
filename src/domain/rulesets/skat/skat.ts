/**
 * Skat scoring for the lone player, per the international rules: only the declarer scores, the
 * value of the game won, or twice that value lost. Pure functions: a deal in, a score out.
 */

/** The games a declarer can play, in the order of their value. */
export const SKAT_GAMES = ['diamonds', 'hearts', 'spades', 'clubs', 'grand', 'null'] as const;

/** What the declarer plays: a trump suit, the jacks alone, or no trick at all. */
export type SkatGame = (typeof SKAT_GAMES)[number];

/** How short of tricks the losing side ended. */
export type SkatTricks = (typeof SKAT_TRICKS)[number];

/** Nothing special, 30 card points or fewer for the losing side, or no trick for it. */
export const SKAT_TRICKS = ['none', 'schneider', 'schwarz'] as const;

/** What the declarer announced before playing. */
export type SkatAnnounced = (typeof SKAT_ANNOUNCED)[number];

/** Each announcement holds those before it: an open game is a Schwarz announced, played face up. */
export const SKAT_ANNOUNCED = [...SKAT_TRICKS, 'open'] as const;

/** What a game is worth before it is multiplied. */
export const SKAT_BASE: Readonly<Record<Exclude<SkatGame, 'null'>, number>> = { diamonds: 9, hearts: 10, spades: 11, clubs: 12, grand: 24 };

const NULL_VALUE = 23;
const NULL_HAND_VALUE = 35;
const NULL_OPEN_VALUE = 46;
const NULL_OPEN_HAND_VALUE = 59;
/** The highest multiple of each suit: 11 matadors, 1 for the game and 6 for hand, tricks and announcements. */
const MOST_SUIT_TIMES = 18;
/** The same for a grand, which has 4 matadors. */
const MOST_GRAND_TIMES = 11;

/** Every bid a Skat player can make, lowest first: the values a game can have. */
export const SKAT_BIDS: readonly number[] = bids();

/** One deal as entered. */
export interface SkatDeal {
  readonly game: SkatGame;
  /** Top trumps in a row from the jack of clubs, held or missing; a null game has none. */
  readonly matadors: number;
  /** Played without picking up the skat. */
  readonly hand: boolean;
  readonly tricks: SkatTricks;
  /** Counts only in a hand game, except for an open null. */
  readonly announced: SkatAnnounced;
  readonly bid: number;
  readonly won: boolean;
}

/** The declarer's score and the numbers it multiplies, or why the game could not be played. */
export type SkatResult =
  | { readonly ok: true; readonly score: number; readonly factors: readonly number[]; readonly overbid: boolean }
  | { readonly ok: false; readonly error: 'nullBelowBid' };

/** The most matadors a game can have: every trump, or the four jacks of a grand. */
export function mostMatadors(game: SkatGame): number {
  return game === 'grand' ? 4 : 11;
}

/** The declarer's score: a game worth less than its bid is lost, at the first multiple of its base that covers the bid. */
export function skatScore(deal: SkatDeal): SkatResult {
  const { game, bid, won } = deal;
  if (game === 'null') {
    const value = nullValue(deal);
    return value < bid ? { ok: false, error: 'nullBelowBid' } : scored([value], won);
  }
  const base = SKAT_BASE[game];
  const times = gameTimes(deal);
  if (base * times < bid) return { ...scored([base, Math.ceil(bid / base)], false), overbid: true };

  return scored([base, times], won);
}

function scored(value: readonly number[], won: boolean): Extract<SkatResult, { ok: true }> {
  const factors = won ? value : [...value, 2];
  const points = factors.reduce((product, factor) => product * factor, 1);

  return { ok: true, score: won ? points : -points, factors, overbid: false };
}

function nullValue({ hand, announced }: SkatDeal): number {
  if (announced === 'open') return hand ? NULL_OPEN_HAND_VALUE : NULL_OPEN_VALUE;

  return hand ? NULL_HAND_VALUE : NULL_VALUE;
}

/** What multiplies the base: matadors, the game, hand, the tricks reached and each announcement, which counts as reached even when it failed. */
function gameTimes({ matadors, hand, tricks, announced }: SkatDeal): number {
  const reached = SKAT_TRICKS.indexOf(tricks);
  if (!hand) return matadors + 1 + reached;
  const promised = SKAT_ANNOUNCED.indexOf(announced);

  return matadors + 2 + Math.max(reached, Math.min(promised, SKAT_TRICKS.length - 1)) + promised;
}

function bids(): number[] {
  const multiples = Object.entries(SKAT_BASE).flatMap(([game, base]) => {
    const most = game === 'grand' ? MOST_GRAND_TIMES : MOST_SUIT_TIMES;
    return Array.from({ length: most - 1 }, (_, i) => base * (i + 2));
  });

  return [...new Set([...multiples, NULL_VALUE, NULL_HAND_VALUE, NULL_OPEN_VALUE, NULL_OPEN_HAND_VALUE])].sort((a, b) => a - b);
}
