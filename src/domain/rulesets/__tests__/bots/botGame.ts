import { checkEnd } from '@/domain/game/endConditions';
import type { EndReason, GameRound, Participant } from '@/domain/game/types';
import type { BotGame, BotSeat, Random } from './botKit';

/** Rounds a game plays at most: a bot game that never ends is a bug, so it throws. */
const MAX_ROUNDS = 500;

/** A game played to its end: its rounds, and why it ended. */
export interface PlayedRounds {
  readonly rounds: readonly GameRound[];
  readonly endReason: EndReason;
}

/** What a bot plays a game from: the bot, its random stream, the seats in playing order and each seat's skill, in the same order. */
export interface GameToPlay {
  readonly bot: BotGame;
  readonly random: Random;
  readonly participants: readonly Participant[];
  readonly skills: readonly number[];
}

/**
 * Plays `bot` round by round until the app's own end check says the game is over (target or round
 * limit), or for the rounds the game itself fixes when its rules end nothing.
 */
export function playGame({ bot, random, participants, skills }: GameToPlay): PlayedRounds {
  const seats: BotSeat[] = participants.map((p, i) => ({ id: p.id, skill: skills[i] ?? 0.5 }));
  const fixed = bot.fixedRounds?.(random, seats);
  const rounds: GameRound[] = [];
  while (rounds.length < MAX_ROUNDS) {
    rounds.push(bot.playRound(random, seats, rounds));
    if (fixed !== undefined && rounds.length >= fixed) return { rounds, endReason: 'manual' };
    const end = checkEnd({ participants, rounds, rulesSnapshot: bot.rules });
    if (fixed === undefined && end.ended) return { rounds, endReason: end.reason };
  }
  throw new Error(`${bot.id} played ${MAX_ROUNDS} rounds without ending`);
}
