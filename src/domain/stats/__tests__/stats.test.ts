import { describe, expect, it } from '@jest/globals';
import { QUICK_RULES } from '@/domain/game/scoring';
import { aGame } from '@/test/aGame';
import { aMolkkyGame, molkkyThrow } from '@/test/molkkyGame';
import { playerStats, templatesByPlays } from '@/domain/stats/stats';
import { finishGame } from '@/domain/game/lifecycle';
import type { GameTemplate, Rules, RunningGame } from '@/domain/game/types';
import { toGameId, toParticipantId, toPlayerId, toTemplateId } from '@/domain/game/ids';
import { playedGameKey } from '@/domain/game/playedGameKey';

describe('playerStats', () => {
  it('counts no win for a game finished before its first round, where every seat ranks first', () => {
    const empty = finishGame(aGame(), 'manual', 1);

    expect(playerStats([empty], toPlayerId('pa'))).toMatchObject({ played: 0, wins: 0 });
  });

  it('counts the win of the last Mölkky player in alone, the others playing a game without a win', () => {
    const miss = molkkyThrow;
    const game = finishGame(aMolkkyGame([miss('c'), miss('a'), miss('b'), miss('c'), miss('a'), miss('b'), miss('c'), miss('a')]), 'lastStanding', 1);

    expect(playerStats([game], toPlayerId('pb'))).toMatchObject({ played: 1, wins: 1 });
    expect(playerStats([game], toPlayerId('pa'))).toMatchObject({ played: 1, wins: 0 });
  });

  /** Finished games of seat a, one per outcome, the first ended at 1: a win has a first, a loss does not. */
  const resultsOf = (outcomes: readonly ('win' | 'loss')[]) =>
    outcomes.map((outcome, i) =>
      finishGame(
        aGame({ rounds: [outcome === 'win' ? { a: 10, b: 5, c: 0 } : { a: 1, b: 5, c: 0 }], id: toGameId(`g${i + 1}`), startedAt: i + 1 }),
        'manual',
        i + 1
      )
    );

  it('leaves running games out', () => {
    const games = [...resultsOf(['win']), aGame({ rounds: [{ a: 100, b: 0, c: 0 }] })];

    expect(playerStats(games, toPlayerId('pa')).played).toBe(1);
  });

  it('counts the games played and the wins', () => {
    const s = playerStats(resultsOf(['win', 'win', 'loss']), toPlayerId('pa'));

    expect([s.played, s.wins]).toEqual([3, 2]);
  });

  it.each([
    [['win', 'win', 'loss'], 2],
    [['win', 'loss', 'win', 'win', 'win'], 3],
    [['win', 'win', 'loss', 'win'], 2],
    [['loss', 'loss'], 0],
  ] as const)('restarts the streak after a loss: %j has a longest streak of %i', (outcomes, longest) => {
    expect(playerStats(resultsOf(outcomes), toPlayerId('pa')).longestStreak).toBe(longest);
  });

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

  it('lists the results newest first, each marked won when the player took first place, the lowest total winning where the game says so', () => {
    const finished = (rounds: Record<string, number>[], over: Partial<Rules>, t: number) =>
      finishGame(aGame({ rounds, rules: over, id: toGameId(`g${t}`), startedAt: t }), 'manual', t);
    const mille = finished([{ a: 900, b: 1000, c: 0 }], {}, 1);
    const skyjo = finished([{ a: 12, b: 40, c: 60 }], { winCondition: 'lowest' }, 2);

    const { history } = playerStats([mille, skyjo], toPlayerId('pa'));

    expect(history.map((r) => [r.game.id, r.hasWon])).toEqual([
      ['g2', true],
      ['g1', false],
    ]);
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

    it('keeps a game without a catalogue entry named like the id of an entry apart from that entry', () => {
      const games = [won(1, { catalogId: 'belote', name: 'belote' }), won(2, { name: 'belote' })];

      const { topGames } = playerStats(games, toPlayerId('pa'));

      expect(topGames.map((g) => [g.name, g.played])).toEqual([
        ['belote', 1],
        ['belote', 1],
      ]);
    });

    it('lists only the three most played games', () => {
      const games = [
        won(1, { name: 'Tarot' }),
        won(2, { name: 'Tarot' }),
        won(3, { name: 'Uno' }),
        won(4, { name: 'Skyjo' }),
        won(5, { name: 'Belote' }),
      ];

      const { topGames } = playerStats(games, toPlayerId('pa'));

      expect(topGames.map((g) => g.name)).toEqual(['Tarot', 'Belote', 'Skyjo']);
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

    it('tells games without a catalogue entry by their names', () => {
      const games = [won(1, { name: 'Tarot' }), won(2, { name: 'Tarot' }), won(3, { name: 'Uno' })];

      const { topGames } = playerStats(games, toPlayerId('pa'));

      expect(topGames.map((g) => [g.name, g.played])).toEqual([
        ['Tarot', 2],
        ['Uno', 1],
      ]);
    });

    it('counts quick games named in two languages as one game, shown under the newest name', () => {
      const games = [won(1, { templateId: null, name: 'Partie rapide' }), won(2, { templateId: null, name: 'Quick game' })];

      const { topGames } = playerStats(games, toPlayerId('pa'));

      expect(topGames.map((g) => [g.name, g.played])).toEqual([['Quick game', 2]]);
    });
  });

  it('keeps no score record: raw scores do not compare from one game to another', () => {
    const game = finishGame(aGame({ rounds: [{ a: 900, b: 1000, c: 0 }] }), 'manual', 1);

    expect(playerStats([game], toPlayerId('pa'))).not.toHaveProperty('best');
    expect(playerStats([game], toPlayerId('pa'))).not.toHaveProperty('worst');
  });
});

describe('playerStats of a team game', () => {
  const teams = finishGame(
    aGame({
      rounds: [{ t1: 162, t2: 0 }],
      participants: [
        { id: toParticipantId('t1'), color: 0, members: [{ playerId: toPlayerId('pa') }, { guestName: 'Max' }] },
        { id: toParticipantId('t2'), color: 1, members: [{ playerId: toPlayerId('pb') }, { guestName: 'Léa' }] },
      ],
    }),
    'manual',
    0
  );

  it('counts a team win for each registered member', () => {
    expect(playerStats([teams], toPlayerId('pa'))).toMatchObject({ played: 1, wins: 1 });
  });

  it('counts a team loss as played without a win for its members', () => {
    expect(playerStats([teams], toPlayerId('pb'))).toMatchObject({ played: 1, wins: 0 });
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
