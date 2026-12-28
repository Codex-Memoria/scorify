import { toGameId, toParticipantId, toPlayerId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Participant, Rules, RunningGame } from '@/domain/game/types';
import { bySeat } from './seats';

/** What a test sets on the game: its rounds, its rules over QUICK_RULES, its table of guests, and any other field. */
export type AGameOptions = Partial<Omit<RunningGame, 'rounds' | 'rulesSnapshot'>> & {
  /** The scores of each round by seat id, numbered from 1. */
  readonly rounds?: readonly Readonly<Record<string, number>>[];
  readonly rules?: Readonly<Partial<Rules>>;
  /** The ids of a table of guests only, in seating order, in place of the default table. */
  readonly guests?: readonly string[];
};

const DEFAULT_TABLE: readonly Participant[] = [
  { id: toParticipantId('a'), playerId: toPlayerId('pa'), color: 0 },
  { id: toParticipantId('b'), playerId: toPlayerId('pb'), color: 1 },
  { id: toParticipantId('c'), guestName: 'Max', color: 2 },
];

/** A running game: by default three seats, a and b registered players (pa, pb) and c a guest named Max. */
export function aGame({ rounds = [], rules = {}, guests, ...rest }: Readonly<AGameOptions> = {}): RunningGame {
  return {
    id: toGameId('g'),
    templateId: null,
    name: 'Test',
    rulesSnapshot: { ...QUICK_RULES, ...rules },
    participants: guests === undefined ? DEFAULT_TABLE : guests.map((id, color): Participant => ({ id: toParticipantId(id), guestName: id, color })),
    rounds: rounds.map((scores, i) => ({ index: i + 1, scores: bySeat(scores) })),
    status: 'running',
    startedAt: 0,
    ...rest,
  };
}
