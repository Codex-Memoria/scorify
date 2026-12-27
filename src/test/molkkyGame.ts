import { toParticipantId } from '@/domain/game/ids';
import type { MolkkyThrow, RunningGame } from '@/domain/game/types';
import { molkkyGoal, replayMolkkyRounds } from '@/domain/rulesets/molkky/molkky';
import { aGame } from './aGame';
import { bySeat } from './seats';

/** A throw of seat `by` that fells `pins`, none being a miss. */
export function molkkyThrow(by: string, ...pins: number[]): MolkkyThrow {
  return { by: toParticipantId(by), pins };
}

/** A running Mölkky game of guests `a`, `b`, `c` (or `guests`), one round per throw, scored as the app scores them. */
export function aMolkkyGame(throws: readonly MolkkyThrow[], guests?: readonly string[]): RunningGame {
  const game = aGame({ rules: { calculator: 'molkky' }, ...(guests ? { guests } : {}) });
  const played = throws.map((molkky, i) => ({ index: i + 1, scores: {}, molkky }));

  return {
    ...game,
    rounds: replayMolkkyRounds(
      game.participants.map((p) => p.id),
      played,
      molkkyGoal(game.rulesSnapshot)
    ),
  };
}

/** A Mölkky game whose round `i` holds the throw `throws[i]` and the points `scored[i]` gives each seat (0 for the others), not worked out again by a replay. */
export function aSavedMolkkyGame(
  throws: readonly MolkkyThrow[],
  scored: readonly Readonly<Record<string, number>>[],
  guests?: readonly string[]
): RunningGame {
  const game = aMolkkyGame([], guests);
  const seats = game.participants.map((p) => p.id);

  return {
    ...game,
    rounds: throws.map((molkky, i) => ({ index: i + 1, scores: bySeat(Object.fromEntries(seats.map((id) => [id, scored[i]?.[id] ?? 0]))), molkky })),
  };
}
