/**
 * Klaverjas scoring for two teams, per the rules of the Kaart Bond Nederland, with the kraken of the Wilde Boom.
 * Pure function: a deal in, each team's score out.
 */

import type { KlaverjasVariants } from '@/domain/game/types';

/** Card points in a deal, the 10 of the last trick included. */
export const DEAL_POINTS = 162;
/** What a pit, every trick for the trump makers, adds to their points; the defence earns it only by variant. */
const PIT_BONUS = 100;

/** A team by its part in the deal: the one that made trumps, or the other. */
export type KlaverjasSide = 'maker' | 'defense';

/** How far the deal was doubled: by the defence (kraak), the trump makers in return (herkraak), then the defence again (superkraak). */
export type Kraak = (typeof KRAAKS)[number];

/** The doublings, in the order they are called. */
export const KRAAKS = ['none', 'kraak', 'herkraak', 'superkraak'] as const;

/** What each doubling multiplies the deal by. */
const KRAAK_FACTOR: Readonly<Record<Kraak, number>> = { none: 1, kraak: 2, herkraak: 4, superkraak: 8 };

/** One deal as entered. */
export interface KlaverjasDeal {
  /** Card points of the trump makers, 0 to 162; the defence made the rest. */
  readonly makerPoints: number;
  /** Each side's roem: runs, stuk and four of a kind. */
  readonly roem: Readonly<Record<KlaverjasSide, number>>;
  /** The side that took every trick. */
  readonly pit: KlaverjasSide | 'none';
  readonly kraak: Kraak;
}

/** Each side's score for the deal, and whether the trump makers beat the defence. */
export interface KlaverjasResult {
  readonly maker: number;
  readonly defense: number;
  readonly made: boolean;
}

/** Each side scores its own points when the trump makers beat the defence; else, and in any kraakt deal, the winner takes them all. */
export function klaverjasScore(deal: KlaverjasDeal, variants: Readonly<KlaverjasVariants> = {}): KlaverjasResult {
  const maker = sideTotal(deal, 'maker', variants);
  const defense = sideTotal(deal, 'defense', variants);
  const made = makersWin(maker, defense, deal.kraak);
  if (made && deal.kraak === 'none') return { maker, defense, made };
  const all = kraakTotal(maker + defense, deal.kraak, variants);

  return made ? { maker: all, defense: 0, made } : { maker: 0, defense: all, made };
}

/** Everything a deal is worth once kraakt: the pit bonus is roem too, so a variant leaves both out of the multiplication. */
function kraakTotal(total: number, kraak: Kraak, { kraakMultipliesRoem = true }: Readonly<KlaverjasVariants>): number {
  const factor = KRAAK_FACTOR[kraak];

  return kraakMultipliesRoem ? total * factor : DEAL_POINTS * factor + total - DEAL_POINTS;
}

/** On a tie the side that doubled last loses; without a kraak, the trump makers do. */
function makersWin(maker: number, defense: number, kraak: Kraak): boolean {
  if (maker !== defense) return maker > defense;

  return kraak === 'kraak' || kraak === 'superkraak';
}

/** A side's card points and roem; a pit leaves the other side nothing, since roem goes with the trick that holds it. */
function sideTotal({ makerPoints, roem, pit }: KlaverjasDeal, side: KlaverjasSide, { defensePit = false }: Readonly<KlaverjasVariants>): number {
  if (pit === 'none') return (side === 'maker' ? makerPoints : DEAL_POINTS - makerPoints) + roem[side];
  if (pit !== side) return 0;

  return DEAL_POINTS + (side === 'maker' || defensePit ? PIT_BONUS : 0) + roem[side];
}
