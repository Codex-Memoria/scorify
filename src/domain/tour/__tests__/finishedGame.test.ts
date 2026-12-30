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
  it('is false when another game finished', () => {
    const other = aGame('other');

    expect(becameFinished([other, aGame('trial')], [finishGame(other, 'manual', 5), aGame('trial')], toGameId('trial'))).toBe(false);
  });
});
