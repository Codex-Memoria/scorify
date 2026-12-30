import { describe, expect, it } from '@jest/globals';
import { QUICK_RULES } from '@/domain/game/scoring';
import { aGame } from '@/test/aGame';
import { playerStats, templatesByPlays } from '@/domain/stats/stats';
import { finishGame } from '@/domain/game/lifecycle';
import type { GameTemplate, RunningGame } from '@/domain/game/types';
import { toGameId, toParticipantId, toPlayerId, toTemplateId } from '@/domain/game/ids';
import { playedGameKey } from '@/domain/game/playedGameKey';

describe('playerStats', () => {
  /** Finished games of seat a, one per outcome, the first ended at 1: a win has a first, a loss does not. */
  const resultsOf = (outcomes: readonly ('win' | 'loss')[]) =>
    outcomes.map((outcome, i) =>
      finishGame(
        aGame({ rounds: [outcome === 'win' ? { a: 10, b: 5, c: 0 } : { a: 1, b: 5, c: 0 }], id: toGameId(`g${i + 1}`), startedAt: i + 1 }),
        'manual',
        i + 1
      )
    );

  it('rates the wins over the games played, 0 without a game', () => {
    expect(playerStats([], toPlayerId('pa')).winRate).toBe(0);
    expect(playerStats(resultsOf(['win', 'loss', 'win']), toPlayerId('pa')).winRate).toBeCloseTo(2 / 3);
  });

  it('counts the podium places, the third and not the fourth', () => {
    const seats = [
      { id: toParticipantId('a'), playerId: toPlayerId('pa'), color: 0 },
      { id: toParticipantId('b'), guestName: 'Bea', color: 1 },
      { id: toParticipantId('c'), guestName: 'Max', color: 2 },
      { id: toParticipantId('d'), guestName: 'Dan', color: 3 },
    ];
    const four = (scores: Record<string, number>, t: number) =>
      finishGame(aGame({ rounds: [scores], id: toGameId(`g${t}`), startedAt: t, participants: seats }), 'manual', t);
    const games = [four({ a: 1, b: 3, c: 2, d: 0 }, 1), four({ a: 0, b: 3, c: 2, d: 1 }, 2)];

    expect(playerStats(games, toPlayerId('pa')).podiums).toBe(1);
  });

  describe('the favourite games', () => {
    /** A finished game of a saved game, ended at `t`, that seat a wins. */
    const won = (t: number, extra: Partial<Pick<RunningGame, 'name' | 'catalogId' | 'templateId'>>) =>
      finishGame(
        aGame({ rounds: [{ a: 10, b: 5, c: 0 }], id: toGameId(`g${t}`), startedAt: t, templateId: toTemplateId('saved'), ...extra }),
        'manual',
        t
      );

    it('counts two games of the same catalogue entry under two names as one game, shown under the newest name', () => {
      const games = [won(1, { catalogId: 'belote', name: 'Belote' }), won(2, { catalogId: 'belote', name: 'Belote du jeudi' })];

      const { topGames } = playerStats(games, toPlayerId('pa'));

      expect(topGames).toEqual([
        {
          gameKey: playedGameKey({ templateId: toTemplateId('saved'), catalogId: 'belote', name: 'Belote' }),
          name: 'Belote du jeudi',
          played: 2,
          winRate: 1,
        },
      ]);
    });

    it('puts the game won more often first among games played as often', () => {
      const lost = finishGame(
        aGame({ rounds: [{ a: 1, b: 5, c: 0 }], id: toGameId('g2'), startedAt: 2, templateId: toTemplateId('saved'), name: 'Tarot' }),
        'manual',
        2
      );

      const { topGames } = playerStats([won(1, { name: 'Uno' }), lost], toPlayerId('pa'));

      expect(topGames.map((g) => [g.name, g.winRate])).toEqual([
        ['Uno', 1],
        ['Tarot', 0],
      ]);
    });
  });
});

describe('templatesByPlays', () => {
  const template = (id: string, name: string): GameTemplate => ({ ...QUICK_RULES, id: toTemplateId(id), name, createdAt: 0 });

  it('counts the games each saved game was played in, running ones included, the most played first, then by name', () => {
    const [skyjo, belote, uno] = [template('s', 'Skyjo'), template('b', 'Belote'), template('u', 'Uno')];
    const games = [
      aGame({ id: toGameId('g1'), templateId: skyjo.id }),
      finishGame(aGame({ rounds: [{ a: 1 }], id: toGameId('g2'), templateId: skyjo.id }), 'manual', 1),
      aGame({ id: toGameId('g3'), templateId: null }),
    ];

    expect(templatesByPlays([uno, skyjo, belote], games).map((t) => [t.template.name, t.plays])).toEqual([
      ['Skyjo', 2],
      ['Belote', 0],
      ['Uno', 0],
    ]);
  });
});
