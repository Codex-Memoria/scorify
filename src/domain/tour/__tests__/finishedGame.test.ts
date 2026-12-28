import { describe, expect, it } from '@jest/globals';
import { toGameId } from '@/domain/game/ids';
import { finishGame } from '@/domain/game/lifecycle';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { RunningGame } from '@/domain/game/types';
import { becameFinished } from '@/domain/tour/finishedGame';

const aGame = (id: string): RunningGame => ({
  id: toGameId(id),
  templateId: null,
  name: id,
  rulesSnapshot: QUICK_RULES,
  participants: [],
  rounds: [{ index: 1, scores: {} }],
  status: 'running',
  startedAt: 0,
});

describe('becameFinished', () => {
  it('is true for the game that was running and is finished', () => {
    const running = aGame('trial');

    expect(becameFinished([running], [finishGame(running, 'maxRounds', 5)], toGameId('trial'))).toBe(true);
  });

  it('is false while the game runs', () => {
    expect(becameFinished([aGame('trial')], [aGame('trial')], toGameId('trial'))).toBe(false);
  });

  it('is false for a game that was already finished', () => {
    const finished = finishGame(aGame('trial'), 'manual', 5);

    expect(becameFinished([finished], [finished], toGameId('trial'))).toBe(false);
  });

  it('is false when another game finished', () => {
    const other = aGame('other');

    expect(becameFinished([other, aGame('trial')], [finishGame(other, 'manual', 5), aGame('trial')], toGameId('trial'))).toBe(false);
  });

  it('is false for a game that is gone', () => {
    expect(becameFinished([aGame('trial')], [], toGameId('trial'))).toBe(false);
  });
});
