import { tarot } from '@/catalog/games/tarot.game';
import type { ParticipantId } from '@/domain/game/ids';
import type { GameRound } from '@/domain/game/types';
import type { TarotContract, TarotDeal, TarotHandful, TarotSide, TarotSlam } from '@/domain/rulesets/tarot/tarot';
import { pointsNeeded, slamOf, tarotScores, TOTAL_POINTS } from '@/domain/rulesets/tarot/tarot';
import type { BotGame, BotSeat, Random } from './botKit';
import { around, whole } from './botKit';

/**
 * Tarot bots, simplified: no cards are played. Each deal draws a taker, a contract, the oudlers the
 * attack holds and the points it makes from the taker's skill; the deal is then scored with the app's
 * own `tarotScores`, which adds up to zero.
 */

/** How often each contract is bid: a plausible mix chosen for this analysis, not a measured one. */
const CONTRACT_WEIGHTS: readonly (readonly [TarotContract, number])[] = [
  ['petite', 0.3],
  ['garde', 0.52],
  ['gardeSans', 0.14],
  ['gardeContre', 0.04],
];
/** How often the attack holds 0, 1, 2 or 3 oudlers; chosen like every frequency below, not measured. */
const OUDLER_WEIGHTS = [0.12, 0.38, 0.38, 0.12] as const;
/** What a riskier contract costs the taker's chance to make it, in card points. */
const CONTRACT_RISK: Readonly<Record<TarotContract, number>> = { petite: 0, garde: 1, gardeSans: 4, gardeContre: 6 };
/** The usual surplus of a taker of average skill, and how much skill moves it, in card points. */
const SURPLUS_AT_AVERAGE = 3;
const SURPLUS_PER_SKILL = 10;
/** The widest the attack's points stray from the surplus, in card points. */
const SPREAD = 36;
const SLAM_CHANCE = 0.015;
const SLAM_ANNOUNCED_CHANCE = 0.35;
const PETIT_AU_BOUT_ATTACK = 0.07;
const PETIT_AU_BOUT_DEFENSE = 0.03;
const HANDFUL_CHANCE = 0.05;
/** With five players, how often the called king is in the taker's own hand. */
const SELF_CALL_CHANCE = 0.2;
/** Deals a table plays, as full turns of the table. */
const TURNS_OF_THE_TABLE = [2, 4] as const;

function weighted<T>(random: Random, items: readonly (readonly [T, number])[]): T {
  let roll = random() * items.reduce((total, [, weight]) => total + weight, 0);
  for (const [item, weight] of items) {
    roll -= weight;
    if (roll < 0) return item;
  }
  const last = items[items.length - 1];
  if (!last) throw new Error('Nothing to draw from');
  return last[0];
}

function handfulOf(random: Random): TarotHandful {
  if (random() >= HANDFUL_CHANCE) return 'none';
  return weighted<TarotHandful>(random, [
    ['simple', 0.6],
    ['double', 0.3],
    ['triple', 0.1],
  ]);
}

function petitAuBoutOf(random: Random): TarotSide {
  const roll = random();
  if (roll < PETIT_AU_BOUT_ATTACK) return 'attack';
  return roll < PETIT_AU_BOUT_ATTACK + PETIT_AU_BOUT_DEFENSE ? 'defense' : 'none';
}

/** The attack's card points: the contract's need plus a surplus that grows with the taker's skill. */
function pointsOf(random: Random, skill: number, contract: TarotContract, oudlers: number): { readonly points: number; readonly slam: TarotSlam } {
  if (random() < SLAM_CHANCE)
    return { points: TOTAL_POINTS, slam: slamOf({ contract, points: TOTAL_POINTS, announced: random() < SLAM_ANNOUNCED_CHANCE, allTricks: true }) };
  const surplus = SURPLUS_AT_AVERAGE + SURPLUS_PER_SKILL * (skill - 0.5) - CONTRACT_RISK[contract];
  const points = Math.round(pointsNeeded(oudlers) + around(random, surplus, SPREAD));
  return { points: Math.min(TOTAL_POINTS - 1, Math.max(1, points)), slam: 'none' };
}

/** One deal: who took it, with whom, and how it went. */
function dealOf(random: Random, seats: readonly BotSeat[]): TarotDeal {
  const taker = weighted(
    random,
    seats.map((seat) => [seat, 0.7 + seat.skill] as const)
  );
  const contract = weighted(random, CONTRACT_WEIGHTS);
  const oudlers = weighted(
    random,
    OUDLER_WEIGHTS.map((weight, count) => [count, weight] as const)
  );
  const others = seats.filter((seat) => seat.id !== taker.id);
  const calledPartner = seats.length === 5 ? others[whole(random, others.length - 1)]?.id : undefined;
  const partnerId: ParticipantId | undefined = calledPartner !== undefined && random() < SELF_CALL_CHANCE ? taker.id : calledPartner;
  return {
    takerId: taker.id,
    ...(partnerId === undefined ? {} : { partnerId }),
    contract,
    oudlers,
    ...pointsOf(random, taker.skill, contract, oudlers),
    petitAuBout: petitAuBoutOf(random),
    handful: handfulOf(random),
  };
}

function playRound(random: Random, seats: readonly BotSeat[], played: readonly GameRound[]): GameRound {
  const deal = dealOf(random, seats);
  return {
    index: played.length + 1,
    scores: tarotScores(
      seats.map((s) => s.id),
      deal
    ),
  };
}

/** The Tarot catalogue game: the rules end no game, so a table plays two to four turns of the table, 3 to 5 seats. */
export const tarotBot: BotGame = {
  id: 'tarot',
  rules: tarot.rules,
  sizes: [3, 5],
  playRound,
  fixedRounds: (random, seats) => seats.length * (TURNS_OF_THE_TABLE[0] + whole(random, TURNS_OF_THE_TABLE[1] - TURNS_OF_THE_TABLE[0])),
};
