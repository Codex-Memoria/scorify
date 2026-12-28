import { describe, expect, it } from '@jest/globals';
import { toGameId } from '@/domain/game/ids';
import { finishGame, isPlayed, playedNewestFirst } from '@/domain/game/lifecycle';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Game } from '@/domain/game/types';

const aGame = (id: string, rounds = 1): Game => ({
  id: toGameId(id),
  templateId: null,
  name: id,
  rulesSnapshot: QUICK_RULES,
  participants: [],
  rounds: Array.from({ length: rounds }, (_, i) => ({ index: i + 1, scores: {} })),
  status: 'running',
  startedAt: 0,
});

describe('playedNewestFirst', () => {
  it('keeps the games finished after a round, the latest finish first', () => {
    const games = [
      finishGame(aGame('old'), 'manual', 100),
      aGame('running'),
      finishGame(aGame('empty', 0), 'manual', 200),
      finishGame(aGame('new'), 'target', 300),
    ];

    expect(playedNewestFirst(games).map((g) => g.name)).toEqual(['new', 'old']);
  });
});

describe('isPlayed', () => {
  it('leaves out a game finished before its first round, where every seat ranks first', () => {
    expect([finishGame(aGame('played'), 'manual', 1), finishGame(aGame('empty', 0), 'manual', 1), aGame('running')].map(isPlayed)).toEqual([
      true,
      false,
      false,
    ]);
  });
});
