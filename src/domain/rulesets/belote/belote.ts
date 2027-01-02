import type { ParticipantId } from '@/domain/game/ids';
import type { BeloteVariants, CoincheVariants, Game, GameRound, Rules } from '@/domain/game/types';

/**
 * Belote and Coinche scoring for two teams. Pure functions: a deal in, each team's score out.
 * Announcements count towards the contract and are not multiplied by default. Belote-rebelote goes to the
 * team that holds it, unless a variant gives a failed taker's belote to the defence. Sans atout and
 * tout atout follow the FFB rules of the Belote coinchée, variant 11.
 */

/** A team by its part in the deal: the one that took the contract, or the defence. */
export type TeamSide = 'taker' | 'defense';

/** One deal as entered: the taker's card points, any capot, and each side's belotes and announcements. */
export interface BeloteDeal {
  /** Card points made by the taking team, dix de der included (0 to 162). */
  readonly points: number;
  /** Belote-rebelote held by each side: see maxBelotes. */
  readonly belotes: Readonly<Record<TeamSide, number>>;
  /** A team that took every trick. */
  readonly capot: TeamSide | 'none';
  /** Each side's valid announcements (tierce, cinquante, cent, carrés), belote apart. */
  readonly announcements: Readonly<Record<TeamSide, number>>;
}

/** Each team's score for the deal, and whether the taker made its contract. */
export interface BeloteResult {
  readonly taker: number;
  readonly defense: number;
  readonly made: boolean;
  /** Points put back into play by a litige, for the next deal's winner. */
  readonly held?: number;
}

/** Whether the bid was left alone, coinched (doubled) or surcoinched (quadrupled). */
export type Coinche = 'none' | 'coinche' | 'surcoinche';

/** A Coinche deal: a Belote deal with the bid and its coinche. */
export interface CoincheDeal extends BeloteDeal {
  /** Bid: 80 to 180 in steps of 10 (above 162 with announcements), or 250 for capot. */
  readonly contract: number;
  readonly coinche: Coinche;
}

/** The trump of a deal; sans atout and tout atout are Coinche bids. */
export type Trump = Suit | 'noTrump' | 'allTrump';

/** A suit of the deck. */
export type Suit = (typeof SUITS)[number];

/** An announcement a side can declare: a run (tierce, fifty, hundred) or a carré, the dearest carrés set by the trump. */
export type Announcement = 'tierce' | 'fifty' | 'hundred' | 'carre' | 'carreNines' | 'carreJacks' | 'carreTens' | 'carreAces';

/** An announcement and the points it is worth. */
export interface AnnouncementValue {
  readonly key: Announcement;
  readonly points: number;
}

/** A deal with its bid, and the points the last deal held, as the sheet enters them. */
export interface DealEntry {
  readonly deal: BeloteDeal;
  readonly bid: Readonly<Pick<CoincheDeal, 'contract' | 'coinche'>>;
  readonly carried: number;
}

/** Card points in a Belote deal, dix de der included. */
export const DEAL_POINTS = 162;
const CAPOT_POINTS = 252;
/** Points belote-rebelote (king and queen of trumps) brings the team that holds it. */
export const BELOTE_BONUS = 20;

/** The most common way of each Belote and Coinche variant, for those a game leaves unset. */
const VARIANT_DEFAULTS: Readonly<Required<CoincheVariants>> = {
  failedAnnouncements: 'defense',
  failedBelote: 'holder',
  roundToTen: false,
  winnerTakesAnnouncements: false,
  madeScore: 'bidPlusPoints',
  capotScore: 'bidOnly',
  coinchedScore: 'made',
  mustBeatDefense: true,
  failedBase: 160,
  multiplies: 'all',
  beloteHelpsBid: true,
  multipliesAnnouncements: false,
  defenseKeepsPoints: false,
};

/** What a coinche multiplies the winning side's score by, or its bid alone under the `multiplies: 'bid'` variant. */
export const COINCHE_MULTIPLIER: Readonly<Record<Coinche, number>> = { none: 1, coinche: 2, surcoinche: 4 };
/** Contract value for a capot bid. */
export const CAPOT_CONTRACT = 250;

/** The bids, lowest first: 80 to 180 in steps of 10, then capot. */
export const COINCHE_BIDS: readonly number[] = [80, 90, 100, 110, 120, 130, 140, 150, 160, 170, 180, CAPOT_CONTRACT];

/** The most announcements one side can have in a deal: the deck allows fewer, so a bound that no deal reaches yet that keeps a stored list short. */
export const MOST_ANNOUNCEMENTS = 8;

/** The four suits, the only trumps of classic Belote. */
export const SUITS = ['hearts', 'diamonds', 'spades', 'clubs'] as const;
/** The trumps a Coinche bid can name: a suit, sans atout or tout atout. */
export const COINCHE_TRUMPS = [...SUITS, 'noTrump', 'allTrump'] as const;

const RUNS = [
  { key: 'tierce', points: 20 },
  { key: 'fifty', points: 50 },
  { key: 'hundred', points: 100 },
] as const;
/** Carrés with a trump or at tout atout: jacks 200, nines 150, aces, tens, kings and queens 100. */
const TRUMP_ANNOUNCEMENTS: readonly AnnouncementValue[] = [
  ...RUNS,
  { key: 'carre', points: 100 },
  { key: 'carreNines', points: 150 },
  { key: 'carreJacks', points: 200 },
];
/** Carrés at sans atout: aces 200, tens 150, kings, queens, jacks and nines 100 (FFB 11.2). */
const NO_TRUMP_ANNOUNCEMENTS: readonly AnnouncementValue[] = [
  ...RUNS,
  { key: 'carre', points: 100 },
  { key: 'carreTens', points: 150 },
  { key: 'carreAces', points: 200 },
];

const DEAREST_CARRES: readonly Announcement[] = ['carreNines', 'carreJacks', 'carreTens', 'carreAces'];

/** Every variant of a Belote or Coinche game, its default where the game leaves it unset. */
export function resolveVariants(variants: Readonly<CoincheVariants>): Required<CoincheVariants> {
  return { ...VARIANT_DEFAULTS, ...variants };
}

/** Points the last deal held in dispute (litige), which go to this deal's winner; Coinche carries none. */
export function carriedPoints(game: Pick<Game, 'rounds' | 'rulesSnapshot'>): number {
  return carriedFrom(game.rulesSnapshot, game.rounds.at(-1));
}

/** Points the `previous` round held in dispute, which go to the winner of the round after it; none without one, and at Coinche. */
export function carriedFrom(rules: Pick<Rules, 'calculator'>, previous: Pick<GameRound, 'held'> | undefined): number {
  return rules.calculator === 'coinche' ? 0 : (previous?.held ?? 0);
}

/** Classic Belote: the taker must score more than the defence, belote and announcements included; `carried` goes to the deal's winner. */
export function beloteScore(deal: BeloteDeal, variants: BeloteVariants = {}, carried = 0): BeloteResult {
  // `roundToTen` rounds the scores and leaves the held points as they are.
  return rounded(beloteResult(deal, variants, carried), resolveVariants(variants).roundToTen);
}

/** Nearest ten, halves up: 152 → 150, 155 → 160. */
const roundTen = (v: number) => Math.round(v / 10) * 10;
const rounded = (r: BeloteResult, on: boolean): BeloteResult => (on ? { ...r, taker: roundTen(r.taker), defense: roundTen(r.defense) } : r);

function beloteResult(entered: BeloteDeal, variants: BeloteVariants, carried: number): BeloteResult {
  const deal = resolveVariants(variants).winnerTakesAnnouncements && entered.capot !== 'none' ? withAnnouncementsTo(entered, entered.capot) : entered;
  const points = takerCards(deal);
  const taker = points + announced(deal, 'taker') + bonus(deal, 'taker');
  const defense = DEAL_POINTS - points + announced(deal, 'defense') + bonus(deal, 'defense');
  // The defence's capot is worth 252.
  if (deal.capot === 'defense') return failedScore(deal, CAPOT_POINTS + carried + extras(deal, 'defense'), variants);
  if (deal.capot === 'taker') {
    return { taker: CAPOT_POINTS + announced(deal, 'taker') + bonus(deal, 'taker') + carried, defense, made: true };
  }
  if (taker > defense) return { taker: taker + carried, defense, made: true };
  // Litige: the defence scores its points, the taker keeps its belote and its other points, with `carried`, are held for the next deal.
  if (taker === defense) return { taker: bonus(deal, 'taker'), defense, made: false, held: carried + taker - bonus(deal, 'taker') };
  // Dedans: the defence takes 162.
  return failedScore(deal, DEAL_POINTS + carried + extras(deal, 'defense'), variants);
}

/** The deal with both sides' announcements given to `side`. */
function withAnnouncementsTo<D extends BeloteDeal>(deal: D, side: TeamSide): D {
  const all = announced(deal, 'taker') + announced(deal, 'defense');

  return { ...deal, announcements: { taker: 0, defense: 0, [side]: all } };
}

/** The taker's card points: all of them on its capot, none on the defence's. */
function takerCards(deal: BeloteDeal): number {
  if (deal.capot === 'taker') return DEAL_POINTS;
  if (deal.capot === 'defense') return 0;
  return Math.max(0, Math.min(DEAL_POINTS, deal.points));
}

const bonus = (deal: BeloteDeal, side: TeamSide) => BELOTE_BONUS * Math.max(0, deal.belotes[side]);
const announced = (deal: BeloteDeal, side: TeamSide) => Math.max(0, deal.announcements[side]);
/** A side's belote and announcements. */
const extras = (deal: BeloteDeal, side: TeamSide) => announced(deal, side) + bonus(deal, side);

/**
 * A failed contract: the defence scores `defense`, its penalty and its own belote and announcements,
 * and the taker's belote and announcements go where the variants say.
 */
function failedScore(deal: BeloteDeal, defense: number, variants: BeloteVariants): BeloteResult {
  const { failedAnnouncements, failedBelote } = resolveVariants(variants);
  const belote = bonus(deal, 'taker');
  const takerAnnounced = announced(deal, 'taker');
  return {
    taker: (failedBelote === 'holder' ? belote : 0) + (failedAnnouncements === 'kept' ? takerAnnounced : 0),
    defense: defense + (failedBelote === 'defense' ? belote : 0) + (failedAnnouncements === 'defense' ? takerAnnounced : 0),
    made: false,
  };
}

/**
 * Coinche: the contract is made when the taker reaches its bid and beats the defence, announcements
 * included; `variants` pick the regional scoring.
 */
export function coincheScore(entered: CoincheDeal, variants: CoincheVariants = {}): BeloteResult {
  const resolved = resolveVariants(variants);
  const { failedBase, multiplies, multipliesAnnouncements, defenseKeepsPoints, winnerTakesAnnouncements, roundToTen } = resolved;
  const points = takerCards(entered);
  const made = isContractMade(entered, resolved);
  const isShared = winnerTakesAnnouncements && (entered.coinche !== 'none' || entered.capot !== 'none');
  const deal = isShared ? withAnnouncementsTo(entered, made ? 'taker' : 'defense') : entered;
  // Coinched, the winner's score is doubled (quadrupled when surcoinched); the loser scores only its belote and announcements, not multiplied.
  const multiplier = COINCHE_MULTIPLIER[deal.coinche];
  const scale = (bid: number, rest: number) => (multiplies === 'all' ? (bid + rest) * multiplier : bid * multiplier + rest);
  // The winner's belote and announcements, inside the multiplied score or added after it.
  const won = (bid: number, rest: number, side: TeamSide) =>
    multipliesAnnouncements ? scale(bid, rest + extras(deal, side)) : scale(bid, rest) + extras(deal, side);
  // A made contract scores its bid plus the points made, or what its variants say (`madeParts`), and the defence its points; a failed one, the defence 160 + bid and the taker's announcements.
  if (!made) return rounded(failedScore(deal, won(deal.contract, failedBase, 'defense'), variants), roundToTen);
  const defenseCards = deal.coinche !== 'none' && !defenseKeepsPoints ? 0 : DEAL_POINTS - points;
  const { bid, rest } = madeParts(deal, points, resolved);
  return rounded({ taker: won(bid, rest, 'taker'), defense: defenseCards + extras(deal, 'defense'), made }, roundToTen);
}

/** Whether the taker makes its contract: a capot, bid or played, by its own capot alone; else by its bid, and more than the defence unless a variant says otherwise. */
function isContractMade(deal: CoincheDeal, { beloteHelpsBid, mustBeatDefense }: Readonly<Required<CoincheVariants>>): boolean {
  if (deal.contract === CAPOT_CONTRACT || deal.capot !== 'none') return deal.capot === 'taker';
  const points = takerCards(deal);
  const counted = (side: TeamSide, cards: number) => cards + announced(deal, side) + (beloteHelpsBid ? bonus(deal, side) : 0);
  const taker = counted('taker', points);

  return taker >= deal.contract && (!mustBeatDefense || taker > counted('defense', DEAL_POINTS - points));
}

/** What a made contract scores before its belote and announcements: the bid a coinche multiplies, and the rest. */
function madeParts(
  deal: CoincheDeal,
  points: number,
  variants: Readonly<Required<CoincheVariants>>
): { readonly bid: number; readonly rest: number } {
  const { madeScore, capotScore, coinchedScore, failedBase } = variants;
  if (deal.capot === 'taker') {
    // By default a capot is worth a capot bid, announced or not: the bid it was over adds nothing.
    return capotScore === 'capotPlusBid'
      ? { bid: deal.contract, rest: CAPOT_CONTRACT }
      : { bid: CAPOT_CONTRACT, rest: capotScore === 'bidOnly' ? 0 : points };
  }
  if (deal.coinche !== 'none' && coinchedScore === 'failedBase') return { bid: deal.contract, rest: failedBase };

  return { bid: deal.contract, rest: madeScore === 'bidOnly' ? 0 : points };
}

/** A team's card points kept between none and the 162 of a deal. */
export function clampedCardPoints(points: number): number {
  return Math.min(DEAL_POINTS, Math.max(0, points));
}

/** The bid next to `contract`, below or above; past the lowest or the highest bid, the contract stays. */
export function nextBid(contract: number, direction: -1 | 1): number {
  return COINCHE_BIDS[COINCHE_BIDS.indexOf(contract) + direction] ?? contract;
}

/** The king and queen of trumps: none at sans atout, one in each suit at tout atout (FFB 11.2, 11.3). */
export function maxBelotes(trump: Trump | undefined): number {
  if (trump === 'noTrump') return 0;
  return trump === 'allTrump' ? 4 : 1;
}

/** Gives `team` one more belote, or returns `held` when none can be added. */
export function addBelote(
  held: Readonly<Record<ParticipantId, number>>,
  team: ParticipantId,
  trump: Trump | undefined
): Readonly<Record<ParticipantId, number>> {
  const max = maxBelotes(trump);
  // While a single belote is possible it moves from the other team.
  if (max === 1) return held[team] === 1 ? held : { [team]: 1 };
  // At tout atout the teams hold up to four between them.
  return beloteCount(held) < max ? { ...held, [team]: (held[team] ?? 0) + 1 } : held;
}

/** The belotes the teams hold between them. */
function beloteCount(held: Readonly<Record<ParticipantId, number>>): number {
  return Object.values(held).reduce((sum, n) => sum + n, 0);
}

/** The belotes kept when the trump changes: all of them while they still fit, none otherwise. */
export function fitBelotes(held: Readonly<Record<ParticipantId, number>>, trump: Trump | undefined): Readonly<Record<ParticipantId, number>> {
  return beloteCount(held) <= maxBelotes(trump) ? held : {};
}

/** The announcements a deal can have, with their points, belote apart. */
export function announcementValues(trump: Trump | undefined): readonly AnnouncementValue[] {
  return trump === 'noTrump' ? NO_TRUMP_ANNOUNCEMENTS : TRUMP_ANNOUNCEMENTS;
}

/** Points of a side's announcements; one that the trump does not allow counts nothing. */
export function announcementTotal(keys: readonly Announcement[], trump: Trump | undefined): number {
  const values = announcementValues(trump);
  return keys.reduce((sum, key) => sum + (values.find((v) => v.key === key)?.points ?? 0), 0);
}

/**
 * A side's announcements once the trump changes: a dearest carré the new trump does not value apart
 * becomes a plain one (four jacks are worth 100 at sans atout, four aces 100 with a trump).
 */
export function announcementsFor(keys: readonly Announcement[], trump: Trump | undefined): Announcement[] {
  const allowed = announcementValues(trump).map((v) => v.key);
  return keys.map((k) => (!allowed.includes(k) && DEAREST_CARRES.includes(k) ? 'carre' : k)).filter((k) => allowed.includes(k));
}

/** The taker's card points, from the first team's: the taker is that team or the other. */
export function takerCardPoints(firstTeamPoints: number, takerIsFirst: boolean): number {
  return takerIsFirst ? firstTeamPoints : DEAL_POINTS - firstTeamPoints;
}

/** The deal's scores under the game's rules: Coinche against its bid, Belote with the points the last deal held. */
export function scoreDeal(rules: Pick<Rules, 'calculator' | 'belote' | 'coinche'>, { deal, bid, carried }: Readonly<DealEntry>): BeloteResult {
  if (rules.calculator === 'coinche') return coincheScore({ ...deal, ...bid }, rules.coinche);
  return beloteScore(deal, rules.belote, carried);
}
